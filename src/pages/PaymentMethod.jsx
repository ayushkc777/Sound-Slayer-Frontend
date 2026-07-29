import { ArrowLeft, Circle, CreditCard, Handshake, Wallet } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../components/common/Button";
import { useApp } from "../context/AppContext";
import { formatCurrency } from "../utils/formatCurrency";

function PaymentMethod() {
  const navigate = useNavigate();
  const { cart, fetchPaymentMethods, paymentMethods, savePayment } = useApp();
  const [selectedMethod, setSelectedMethod] = useState(() => localStorage.getItem("soundslayer_payment_method") || "cod");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const subtotal = cart.subtotal;
  const vat = Math.round(subtotal * 0.13);
  const methods = useMemo(() => {
    const iconMap = {
      khalti: <Wallet className="h-8 w-8" />,
      esewa: <Wallet className="h-8 w-8" />,
      card: <CreditCard className="h-8 w-8" />,
      cod: <Handshake className="h-8 w-8" />,
    };
    const fallback = [
      { id: "khalti", name: "Khalti Wallet", stateText: "Checking sandbox state...", configured: false },
      { id: "esewa", name: "eSewa Mobile Wallet", stateText: "Checking sandbox state...", configured: false },
      { id: "card", name: "Card Demo", stateText: "Card payment is simulated for academic demonstration.", configured: true },
      { id: "cod", name: "Cash on Delivery", stateText: "Payment due on delivery", configured: true },
    ];
    return (paymentMethods.length ? paymentMethods : fallback).map((method) => ({
      ...method,
      icon: iconMap[method.id],
      title: method.id === "khalti" ? "Khalti Wallet" : method.name,
    }));
  }, [paymentMethods]);
  const selectedDetails = methods.find((method) => method.id === selectedMethod);

  useEffect(() => {
    fetchPaymentMethods().catch(() => {});
  }, [fetchPaymentMethods]);

  useEffect(() => {
    localStorage.setItem("soundslayer_payment_method", selectedMethod);
  }, [selectedMethod]);

  async function handleReviewOrder() {
    if (saving) return;
    if (!selectedDetails?.configured && ["khalti", "esewa"].includes(selectedMethod)) {
      setError(selectedDetails?.stateText || "This payment method is not configured.");
      return;
    }
    setError("");
    setSaving(true);
    try {
      await savePayment(selectedMethod);
      navigate("/checkout/review");
    } catch (apiError) {
      setError(apiError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="page-shell section-space">
      <div className="mb-14 flex items-center justify-center gap-6 text-sm font-black uppercase tracking-wide">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-muted text-white">1</span><span className="text-muted">Shipping</span>
        <span className="h-px w-20 bg-red-200" />
        <span className="grid h-8 w-8 place-items-center rounded-full bg-brand text-white">2</span><span className="text-brand">Payment</span>
        <span className="h-px w-20 bg-red-200" />
        <span className="grid h-8 w-8 place-items-center rounded-full border border-red-200 text-muted">3</span><span className="text-muted">Review</span>
      </div>
      <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
        <section>
          <h1 className="text-3xl font-black">Select Payment Method</h1>
          <p className="mt-3 text-muted">All transactions are secure and encrypted.</p>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {methods.map(({ id, title, stateText, icon, configured }) => {
              const selected = selectedMethod === id;
              return (
              <button className={`relative grid min-h-40 place-items-center rounded-lg border bg-white p-8 text-center shadow-lg ${selected ? "border-brand" : "border-stone-200"}`} key={title} onClick={() => setSelectedMethod(id)} type="button">
                <Circle className={`absolute right-5 top-5 h-5 w-5 ${selected ? "fill-brand text-brand" : "text-red-200"}`} />
                {icon}
                <div>
                  <h2 className="font-black">{title}</h2>
                  <p className={`text-xs font-black uppercase ${configured ? "text-muted" : "text-brand"}`}>{stateText}</p>
                </div>
              </button>
            );})}
          </div>
          {selectedMethod === "card" ? (
            <p className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-bold text-brand">
              Card payment is simulated for academic demonstration. No card number, CVV, or wallet password is collected or stored.
            </p>
          ) : null}
        </section>
        <aside className="rounded-xl border border-stone-200 bg-white p-8">
          <h2 className="text-3xl font-black">Order Summary</h2>
          <div className="mt-6 grid gap-5 border-t border-stone-200 pt-6">
            {cart.items.slice(0, 2).map((item) => (
              <div className="flex gap-4" key={item.id}>
                <img className="h-16 w-16 rounded object-cover" src={item.image} alt={item.name} />
                <div><strong>{item.name}</strong><p className="text-brand">{formatCurrency(item.price)}</p></div>
              </div>
            ))}
          </div>
          <div className="mt-8 grid gap-4 border-t border-stone-200 pt-6 text-lg">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
            <div className="flex justify-between"><span>Shipping</span><span>Free</span></div>
            <div className="flex justify-between"><span>VAT (13%)</span><span>{formatCurrency(vat)}</span></div>
            <div className="flex justify-between pt-4 text-xl font-black"><span>Total</span><span className="text-brand">{formatCurrency(subtotal + vat)}</span></div>
          </div>
          {error ? <p className="mt-5 font-bold text-brand">{error}</p> : null}
          <div className="mt-8 grid gap-3">
            <Button to="/checkout" variant="light"><ArrowLeft className="h-5 w-5" /> Back to Shipping</Button>
            <Button className="w-full" disabled={saving} onClick={handleReviewOrder}>{saving ? "Saving..." : "Review Order"}</Button>
          </div>
          <p className="mt-8 text-center text-xs font-bold uppercase text-muted">Secure 256-bit SSL encryption</p>
        </aside>
      </div>
    </main>
  );
}

export default PaymentMethod;
