import { ChevronDown, PackageSearch, Truck } from "lucide-react";
import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import Button from "../components/common/Button";
import { useApp } from "../context/AppContext";
import { formatCurrency } from "../utils/formatCurrency";

function orderStatus(order) {
  const latestCompleted = [...(order.statuses || [])].reverse().find((status) => status.completed);
  return latestCompleted?.label || "Order Confirmed";
}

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

function Orders() {
  const { fetchOrders, orders, user } = useApp();
  const [openOrderId, setOpenOrderId] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    fetchOrders()
      .catch((apiError) => setError(apiError.message))
      .finally(() => setLoading(false));
  }, [fetchOrders, user]);

  if (!user) {
    return <Navigate replace to="/login" />;
  }

  function handlePrintInvoice(orderId) {
    setOpenOrderId(orderId);
    window.setTimeout(() => window.print(), 100);
  }

  return (
    <main className="page-shell section-space">
      <div className="flex flex-col justify-between gap-6 border-b border-stone-200 pb-10 md:flex-row md:items-end">
        <div>
          <p className="mb-4 text-sm font-black uppercase tracking-wide text-brand">My Purchases</p>
          <h1 className="text-5xl font-black md:text-6xl">Orders</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-muted">
            Review your SoundSlayer Nepal order history and track gear after checkout.
          </p>
        </div>
        <Button to="/products/electric-guitars" variant="light">Continue Shopping</Button>
      </div>

      <section className="mt-12 grid gap-6">
        {loading ? (
          <article className="rounded-xl border border-stone-200 bg-white p-10">
            <p className="text-lg font-bold text-muted">Loading your orders...</p>
          </article>
        ) : null}

        {error ? (
          <article className="rounded-xl border border-red-200 bg-red-50 p-10">
            <h2 className="text-2xl font-black text-brand">Could not load orders</h2>
            <p className="mt-3 text-muted">{error}</p>
          </article>
        ) : null}

        {!loading && !error && !orders.length ? (
          <article className="rounded-xl border border-stone-200 bg-white p-10 text-center">
            <PackageSearch className="mx-auto h-14 w-14 text-brand" />
            <h2 className="mt-6 text-3xl font-black">No orders yet</h2>
            <p className="mx-auto mt-3 max-w-xl text-muted">
              Your order history will appear here after you complete checkout.
            </p>
            <Button className="mt-8" to="/products/electric-guitars">Shop Electric Guitars</Button>
          </article>
        ) : null}

        {orders.map((order) => {
          const isOpen = openOrderId === order.id;
          const firstItem = order.items?.[0];

          return (
            <article className="rounded-xl border border-stone-200 bg-white p-6" key={order.id}>
              <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
                <div className="flex gap-5">
                  <img className="h-24 w-24 rounded bg-[#eeeeee] object-cover p-2" src={firstItem?.image || "/assets/products/gibson-les-paul.jpg"} alt={firstItem?.name || "Order item"} />
                  <div>
                    <p className="text-sm font-black uppercase text-brand">#{order.id}</p>
                    <h2 className="mt-2 text-2xl font-black">{firstItem?.name || "SoundSlayer order"}</h2>
                    <p className="mt-1 text-muted">
                      {new Date(order.createdAt).toLocaleDateString("en-NP", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </p>
                    <span className="mt-3 inline-flex items-center gap-2 rounded-full bg-green-100 px-3 py-1 text-sm font-bold text-green-700">
                      <Truck className="h-4 w-4" /> {orderStatus(order)}
                    </span>
                  </div>
                </div>

                <div className="grid gap-3 text-left lg:text-right">
                  <p className="text-sm font-black uppercase text-muted">Total</p>
                  <strong className="text-2xl text-brand">{formatCurrency(order.totals?.total || 0)}</strong>
                  <div className="flex flex-wrap gap-3 lg:justify-end">
                    <Button to={`/track-order?orderId=${order.id}`}>Track Order</Button>
                    <Button onClick={() => setOpenOrderId(isOpen ? "" : order.id)} variant="light">
                      View Details <ChevronDown className={`h-4 w-4 transition ${isOpen ? "rotate-180" : ""}`} />
                    </Button>
                    <Button onClick={() => handlePrintInvoice(order.id)} variant="outline">Print Invoice</Button>
                  </div>
                </div>
              </div>

              {isOpen ? (
                <div className="mt-6 border-t border-stone-200 pt-6">
                  <div className="grid gap-4">
                    {order.items.map((item) => (
                      <div className="flex items-center justify-between gap-4" key={item.id}>
                        <p><strong>{item.name}</strong><br /><span className="text-sm text-muted">Qty: {item.quantity}</span></p>
                        <span className="font-bold text-brand">{formatCurrency(item.lineTotal || item.price * item.quantity)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-6 grid gap-2 rounded-lg bg-[#eeeeee] p-5 text-sm text-muted">
                    <p><strong className="text-ink">Delivery:</strong> {order.checkout?.deliveryOption?.name} - {order.checkout?.deliveryOption?.eta}</p>
                    <p><strong className="text-ink">Payment:</strong> {order.checkout?.paymentMethod?.name} ({paymentLabel(order.paymentStatus)})</p>
                    <p><strong className="text-ink">Reference:</strong> {order.paymentReference || "Not verified yet"}</p>
                    <p><strong className="text-ink">Invoice:</strong> #{order.id} - {formatCurrency(order.totals?.total || 0)}</p>
                  </div>
                </div>
              ) : null}
            </article>
          );
        })}
      </section>
    </main>
  );
}

export default Orders;
