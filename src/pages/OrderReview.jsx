import { ArrowLeft, ShieldCheck, Truck, Wallet } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../components/common/Button";
import { useApp } from "../context/AppContext";
import { formatCurrency } from "../utils/formatCurrency";

function OrderReview() {
  const navigate = useNavigate();
  const { createOrder, getCheckoutReview, initiatePayment } = useApp();
  const [review, setReview] = useState(null);
  const [error, setError] = useState("");
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    getCheckoutReview().then(setReview).catch((apiError) => setError(apiError.message));
  }, [getCheckoutReview]);

  async function handlePlaceOrder() {
    if (placing) return;
    setError("");
    setPlacing(true);
    try {
      const methodId = review?.checkout?.paymentMethod?.id;
      if (methodId === "khalti" || methodId === "esewa") {
        const payment = await initiatePayment(methodId);
        if (payment.demo && payment.order?.id) {
          navigate(`/order-success?orderId=${encodeURIComponent(payment.order.id)}&payment=${methodId}&status=paid&demo=true`);
          return;
        }
        if (methodId === "khalti" && payment.paymentUrl) {
          window.location.href = payment.paymentUrl;
          return;
        }
        if (methodId === "esewa" && payment.paymentUrl && payment.form) {
          const form = document.createElement("form");
          form.method = "POST";
          form.action = payment.paymentUrl;
          Object.entries(payment.form).forEach(([name, value]) => {
            const input = document.createElement("input");
            input.type = "hidden";
            input.name = name;
            input.value = String(value);
            form.appendChild(input);
          });
          document.body.appendChild(form);
          form.submit();
          return;
        }
        throw new Error("Payment provider did not return a redirect URL.");
      }

      const order = await createOrder(methodId === "card" ? { cardDemoResult: "success" } : {});
      navigate(`/order-success?orderId=${encodeURIComponent(order.id)}`);
    } catch (apiError) {
      setError(apiError.message);
    } finally {
      setPlacing(false);
    }
  }

  const items = review?.cart.items ?? [];
  const totals = review?.totals ?? { subtotal: 0, shipping: 0, vat: 0, total: 0 };
  const shippingAddress = review?.checkout.shippingAddress;
  const paymentMethod = review?.checkout.paymentMethod;
  const isOnlinePayment = ["khalti", "esewa"].includes(paymentMethod?.id);

  return (
    <main className="page-shell section-space">
      <div className="mb-14 flex items-center justify-center gap-6 text-sm font-black uppercase tracking-wide">
        <span className="text-muted">01 Shipping</span><span>›</span><span className="text-muted">02 Payment</span><span>›</span><span className="border-b-2 border-brand pb-2 text-brand">03 Review</span>
      </div>
      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <section className="grid gap-6">
          {!review && !error ? (
            <div className="rounded-xl border border-stone-200 bg-white p-8">
              <p className="text-lg font-bold text-muted">Preparing your order review...</p>
            </div>
          ) : null}
          <div className="rounded-xl border border-stone-200 bg-white p-8">
            <div className="mb-7 flex justify-between"><h1 className="text-3xl font-black">Review Your Order</h1><span className="text-lg text-muted">{items.length} Items</span></div>
            {items.map((item) => (
              <div className="flex gap-6 border-t border-stone-200 py-7 first:border-t-0" key={item.id}>
                <img className="h-28 w-28 rounded bg-[#eeeeee] object-cover p-3" src={item.image} alt={item.name} />
                <div><h2 className="text-2xl">{item.name}</h2><p className="text-muted">{item.subtitle || item.finish}</p><p className="mt-3 font-black text-brand">{formatCurrency(item.price)}</p></div>
              </div>
            ))}
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <article className="rounded-xl border border-stone-200 bg-white p-8">
              <div className="flex justify-between"><h2 className="font-black uppercase text-brand"><Truck className="mr-2 inline h-5 w-5" /> Shipping Address</h2><button className="text-brand" onClick={() => navigate("/checkout")} type="button">Edit</button></div>
              <p className="mt-6 leading-7 text-muted"><strong className="text-ink">{shippingAddress?.fullName || "Guest Customer"}</strong><br />{shippingAddress?.addressLine}<br />{shippingAddress?.city}<br />{shippingAddress?.postalCode}<br />{shippingAddress?.phone}</p>
            </article>
            <article className="rounded-xl border border-stone-200 bg-white p-8">
              <div className="flex justify-between"><h2 className="font-black uppercase text-brand"><Wallet className="mr-2 inline h-5 w-5" /> Payment Method</h2><button className="text-brand" onClick={() => navigate("/checkout/payment")} type="button">Edit</button></div>
              <p className="mt-6 leading-7 text-muted">
                <strong className="text-ink">{paymentMethod?.name || "Payment not selected"}</strong><br />
                {paymentMethod?.id === "cod" ? "Payment due on delivery" : paymentMethod?.id === "card" ? "Card Demo - academic simulation" : "Payment will be verified by provider before being marked paid"}
              </p>
              <span className={`mt-4 inline-block rounded-full px-3 py-1 text-xs font-black ${isOnlinePayment ? "bg-blue-100 text-blue-700" : "bg-green-100 text-green-700"}`}>
                {isOnlinePayment ? "Verification Required" : "Ready"}
              </span>
            </article>
          </div>
        </section>
        <aside className="rounded-xl border border-red-200 bg-[#eeeeee] p-8 shadow-xl">
          <h2 className="text-3xl font-black">Summary</h2>
          <div className="mt-8 grid gap-5 text-lg">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(totals.subtotal)}</span></div>
            <div className="flex justify-between"><span>Shipping</span><span>{formatCurrency(totals.shipping)}</span></div>
            {totals.discount ? <div className="flex justify-between text-green-700"><span>Promo</span><span>-{formatCurrency(totals.discount)}</span></div> : null}
            <div className="flex justify-between"><span>Tax (VAT 13%)</span><span>{formatCurrency(totals.vat)}</span></div>
          </div>
          <div className="mt-8 flex justify-between border-t border-red-200 pt-8 text-xl"><span>Total</span><strong className="text-2xl text-brand">{formatCurrency(totals.total)}</strong></div>
          {error ? <p className="mt-5 font-bold text-brand">{error}</p> : null}
          <div className="mt-8 grid gap-3">
            <Button to="/checkout/payment" variant="light"><ArrowLeft className="h-5 w-5" /> Back to Payment</Button>
            <Button className="w-full text-lg uppercase tracking-wide" disabled={placing || !review} onClick={handlePlaceOrder}>{placing ? "Processing..." : isOnlinePayment ? "Proceed to Payment" : "Place Order"}</Button>
          </div>
          <p className="mt-8 text-sm leading-6 text-muted"><ShieldCheck className="mr-2 inline h-5 w-5 text-brand" /> Secure Checkout. Your payment information is encrypted.</p>
        </aside>
      </div>
    </main>
  );
}

export default OrderReview;
