import { RefreshCw, Truck } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Button from "../components/common/Button";
import LiveTrackingMap from "../components/tracking/LiveTrackingMap";
import { useApp } from "../context/AppContext";

function TrackOrder() {
  const [searchParams] = useSearchParams();
  const { contactCourier, fetchLatestOrder, getLiveLocation, getOrder, getTracking, latestOrder, user } = useApp();
  const [order, setOrder] = useState(latestOrder);
  const [tracking, setTracking] = useState(null);
  const [liveLocation, setLiveLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [connectionState, setConnectionState] = useState("Connecting");
  const [supportMessage, setSupportMessage] = useState("");
  const orderItem = order?.items?.[0];
  const orderId = searchParams.get("orderId");

  const refreshTracking = useCallback(async (currentOrder) => {
    if (!currentOrder?.id) return;
    setRefreshing(true);
    try {
      const [timelineData, liveData] = await Promise.all([
        getTracking(currentOrder.id),
        getLiveLocation(currentOrder.id),
      ]);
      setTracking(timelineData);
      setLiveLocation(liveData);
      setConnectionState(liveData.deliveryTracking?.enabled ? "Live" : "Waiting for courier assignment");
    } catch {
      setConnectionState("Offline - showing last known location");
    } finally {
      setRefreshing(false);
    }
  }, [getLiveLocation, getTracking]);

  useEffect(() => {
    let ignore = false;

    async function loadTracking() {
      setLoading(true);
      try {
        const currentOrder = orderId ? await getOrder(orderId) : latestOrder || await fetchLatestOrder();
        if (!ignore && currentOrder) {
          setOrder(currentOrder);
          await refreshTracking(currentOrder);
        }
      } catch {
        if (!ignore) {
          setOrder(null);
          setTracking(null);
          setLiveLocation(null);
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadTracking();
    return () => {
      ignore = true;
    };
  }, [fetchLatestOrder, getOrder, latestOrder, orderId, refreshTracking]);

  useEffect(() => {
    if (!order?.id) return undefined;
    const status = liveLocation?.deliveryTracking?.trackingStatus;
    if (status === "delivered") return undefined;

    const intervalId = window.setInterval(() => {
      refreshTracking(order);
    }, 10000);

    return () => window.clearInterval(intervalId);
  }, [liveLocation?.deliveryTracking?.trackingStatus, order, refreshTracking]);

  const timeline = tracking?.statuses?.map((item) => [item.label, item.description, item.completed]) ?? [];
  const deliveryTracking = liveLocation?.deliveryTracking || tracking?.deliveryTracking || order?.deliveryTracking;
  const history = liveLocation?.locationHistory || tracking?.locationHistory || [];

  if (!user) {
    return (
      <main className="page-shell section-space text-center">
        <h1 className="text-5xl font-black">Login to Track Orders</h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-muted">Your tracking timeline is connected to your SoundSlayer Nepal account.</p>
        <Button className="mt-8" state={{ from: "/track-order" }} to="/login">Login</Button>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="page-shell section-space">
        <div className="rounded-xl border border-stone-200 bg-white p-10">
          <p className="text-lg font-bold text-muted">Loading your tracking timeline...</p>
        </div>
      </main>
    );
  }

  if (!order || !orderItem) {
    return (
      <main className="page-shell section-space text-center">
        <h1 className="text-5xl font-black">No Trackable Order</h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-muted">Complete checkout first, then return here to follow your delivery.</p>
        <Button className="mt-8" to="/orders">View Orders</Button>
      </main>
    );
  }

  return (
    <main className="page-shell section-space">
      <h1 className="text-5xl font-black">Track Your Gear</h1>
      <p className="mt-4 text-lg text-muted">Order #{order.id} — Expected Delivery: {tracking?.expectedDelivery || order.checkout.deliveryOption.eta}</p>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <span className="rounded-full bg-green-100 px-4 py-2 text-sm font-black text-green-700">{connectionState}</span>
        <button className="inline-flex min-h-10 items-center gap-2 rounded border border-stone-300 bg-white px-4 font-bold text-ink" onClick={() => refreshTracking(order)} type="button">
          <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} /> Refresh Location
        </button>
      </div>
      <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_430px]">
        <section className="grid gap-8">
          <article className="rounded-xl border border-red-200 bg-white p-8">
            <h2 className="mb-6 text-2xl font-black"><Truck className="mr-2 inline h-6 w-6 text-brand" /> Delivery Method</h2>
            {[
              ["standard", "Standard Delivery", "2-3 Business Days • Nationwide", "NPR 150"],
              ["express", "Express Shipping", "1-2 Business Days • Priority Handling", "NPR 300"],
              ["sameDay", "Same Day Delivery", "Order before 11 AM • Real-time Tracking", "NPR 500"],
            ].map(([id, title, text, price]) => {
              const active = order.checkout.deliveryOption.id === id;
              return (
              <div className={`mb-4 flex items-center justify-between rounded-lg border p-5 ${active ? "border-brand" : "border-red-200"}`} key={title}>
                <span><strong>{title}</strong><br /><small className="text-muted">{text}</small></span>
                <strong className="text-brand">{price}</strong>
                <span className={`h-5 w-5 rounded-full border ${active ? "bg-brand" : "border-red-200"}`} />
              </div>
            );})}
          </article>
          <article className="rounded-xl border border-red-200 bg-white p-8">
            <h2 className="text-2xl font-black">Live Status</h2>
            <div className="mt-8 grid gap-7">
              {timeline.map(([title, text, active]) => (
                <div className="flex gap-5" key={title}>
                  <span className={`grid h-9 w-9 place-items-center rounded-full ${active ? "bg-brand text-white" : "bg-stone-100 text-stone-300"}`}><Truck className="h-4 w-4" /></span>
                  <p><strong className={active && title === "In Transit" ? "text-brand" : ""}>{title}</strong><br /><span className="text-sm text-muted">{text}</span></p>
                </div>
              ))}
            </div>
            {deliveryTracking ? (
              <div className="mt-8 rounded-lg bg-[#eeeeee] p-5 text-sm text-muted">
                <p><strong className="text-ink">Delivery status:</strong> {String(deliveryTracking.trackingStatus || "not_assigned").replace(/_/g, " ")}</p>
                <p><strong className="text-ink">Last updated:</strong> {deliveryTracking.lastUpdatedAt ? new Date(deliveryTracking.lastUpdatedAt).toLocaleString() : "Not updated yet"}</p>
                <p className="mt-2 font-bold text-brand">Live movement is simulated for academic demonstration.</p>
              </div>
            ) : null}
          </article>
          <article className="rounded-xl border border-red-200 bg-[#eeeeee] p-8">
            <h2 className="font-black">Package Contents</h2>
            <div className="mt-5 flex gap-4">
              <img className="h-20 w-20 rounded bg-white object-cover p-2" src={orderItem.image} alt={orderItem.name} />
              <p><strong>{orderItem.name}</strong><br /><span className="text-muted">Qty: {orderItem.quantity || 1}</span></p>
            </div>
            <Button className="mt-6" to="/write-review">Write a Review</Button>
          </article>
        </section>
        <aside className="grid gap-8 content-start">
          <article className="overflow-hidden rounded-xl border border-red-200 bg-white">
            <div className="p-6"><strong>Live Tracking</strong><p className="text-sm text-green-600">• Polling updates every 10 seconds</p></div>
            <LiveTrackingMap
              currentLocation={tracking?.currentLocation || "Kathmandu Hub"}
              deliveryTracking={deliveryTracking}
              history={history}
            />
          </article>
          <article className="rounded-xl border border-red-200 bg-white p-6">
            <h2 className="font-black">Delivery Partner</h2>
            <p className="mt-4"><strong>{deliveryTracking?.courierName || tracking?.deliveryPartner || "Not assigned yet"}</strong><br /><span className="text-muted">Contact: {deliveryTracking?.courierPhone || "+977-1-4XXXXX"}</span></p>
            <button
              className="mt-5 min-h-11 w-full rounded border border-stone-500"
              onClick={async () => {
                const data = await contactCourier("Customer requested courier call from tracking page.");
                setSupportMessage(`${data.message} Ticket ${data.ticket.id}`);
              }}
              type="button"
            >
              Contact Courier
            </button>
            {supportMessage ? <p className="mt-3 text-sm font-bold text-brand">{supportMessage}</p> : null}
          </article>
          <article className="rounded-xl border border-red-200 bg-white p-6">
            <h2 className="font-black">Location History</h2>
            <div className="mt-4 grid max-h-56 gap-3 overflow-auto text-sm text-muted">
              {history.length ? history.slice().reverse().map((point) => (
                <p className="rounded bg-[#eeeeee] p-3" key={`${point.timestamp}-${point.latitude}`}>
                  <strong className="text-ink">{Number(point.latitude).toFixed(5)}, {Number(point.longitude).toFixed(5)}</strong><br />
                  {new Date(point.timestamp).toLocaleString()}
                </p>
              )) : <p>No live location history yet.</p>}
            </div>
          </article>
        </aside>
      </div>
    </main>
  );
}

export default TrackOrder;
