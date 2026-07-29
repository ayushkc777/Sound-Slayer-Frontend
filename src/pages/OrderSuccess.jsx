import { Check, PackageCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Button from "../components/common/Button";
import { useApp } from "../context/AppContext";
import { formatCurrency } from "../utils/formatCurrency";

function paymentLabel(status = "") {
  const labels = {
    paid: "Paid",
    pending: "Pending",
    initiated: "Initiated",
    failed: "Failed",
    cancelled: "Cancelled",
    cash_on_delivery: "Cash on Delivery",
  };
  return labels[status] || status || "Pending";
}

function OrderSuccess() {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get("orderId");
  const { fetchLatestOrder, getOrder, latestOrder } = useApp();
  const [order, setOrder] = useState(latestOrder);
  const [loading, setLoading] = useState(true);
  const item = order?.items?.[0];

  useEffect(() => {
    let ignore = false;

    async function loadOrder() {
      setLoading(true);
      try {
        const currentOrder = orderId ? await getOrder(orderId) : latestOrder || await fetchLatestOrder();
        if (!ignore) setOrder(currentOrder);
      } catch {
        if (!ignore) setOrder(null);
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadOrder();
    return () => {
      ignore = true;
    };
  }, [fetchLatestOrder, getOrder, latestOrder, orderId]);

  if (loading) {
    return (
      <main className="page-shell section-space">
        <div className="rounded-xl border border-stone-200 bg-white p-10">
          <p className="text-lg font-bold text-muted">Loading your order confirmation...</p>
        </div>
      </main>
    );
  }

  if (!order) {
    return (
      <main className="page-shell section-space text-center">
        <h1 className="text-5xl font-black">No Recent Order</h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-muted">Complete checkout first, then your order confirmation will appear here.</p>
        <Button className="mt-8" to="/products/electric-guitars">Shop Gear</Button>
      </main>
    );
  }

  return (
    <main className="page-shell section-space text-center">
      <div className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-red-100 text-brand">
        <Check className="h-12 w-12" />
      </div>
      <h1 className="mt-10 text-5xl font-black">Order Placed Successfully!</h1>
      <p className="mt-5 text-lg text-muted">Thank you for choosing SoundSlayer Nepal. Your gear is being prepared for the journey.</p>
      <div className="mx-auto mt-8 inline-block rounded-lg bg-[#eeeeee] px-10 py-5">
        <p className="text-xs font-black uppercase text-muted">Order ID</p>
        <strong className="text-2xl text-brand">#{order.id}</strong>
      </div>

      <div className="mx-auto mt-14 grid max-w-4xl gap-8 md:grid-cols-2">
        <div>
          <article className="rounded-xl border border-stone-200 bg-white p-8 text-left">
            <p className="font-black uppercase text-muted">Estimated Delivery</p>
            <h2 className="mt-2 text-xl font-black">{order.checkout.deliveryOption.eta}</h2>
            <p className="mt-8 font-black uppercase text-muted">Payment Status</p>
            <h2 className="mt-2 text-xl font-black text-green-600">• {paymentLabel(order.paymentStatus)} via {order.checkout.paymentMethod.name}</h2>
            <p className="mt-2 text-sm text-muted">Reference: {order.paymentReference || "Will be assigned after verification"}</p>
          </article>
          <Button className="mt-6 w-full" to={`/track-order?orderId=${encodeURIComponent(order.id)}`}>Track My Order</Button>
          <Button className="mt-4 w-full" to="/orders" variant="light">View Order History</Button>
          <Button className="mt-4 w-full" to="/products/electric-guitars" variant="light">Continue Shopping</Button>
        </div>
        <article className="rounded-xl border border-stone-200 bg-[#eeeeee] p-8 text-left">
          <div className="mb-8 flex justify-between"><h2 className="text-2xl font-black">Order Summary</h2><span className="text-muted">Invoice available in Orders</span></div>
          <div className="flex gap-5">
            <img className="h-20 w-20 rounded bg-white object-cover p-2" src={item.image} alt={item.name} />
            <div><strong>{item.name}</strong><p className="text-muted">{item.subtitle}</p><p className="text-brand">{formatCurrency(item.price)}</p></div>
          </div>
          <div className="mt-8 grid gap-4 border-t border-stone-300 pt-8">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(order.totals.subtotal)}</span></div>
            <div className="flex justify-between"><span>Shipping</span><span>{formatCurrency(order.totals.shipping)}</span></div>
            <div className="flex justify-between"><span>Tax (VAT 13%)</span><span>{formatCurrency(order.totals.vat)}</span></div>
            <div className="flex justify-between font-black"><span>Total</span><span className="text-brand">{formatCurrency(order.totals.total)}</span></div>
          </div>
        </article>
      </div>
      <div className="mx-auto mt-12 max-w-4xl rounded-lg bg-[#eeeeee] p-7 text-muted">
        <PackageCheck className="mr-2 inline h-5 w-5 text-brand" /> Need help with your order? <a className="font-bold text-brand" href="mailto:support@soundslayernepal.com">Contact Customer Support</a> or visit your <Link className="font-bold text-brand" to="/orders">order history</Link>.
      </div>
    </main>
  );
}

export default OrderSuccess;
