import { BarChart3, Boxes, ClipboardList, MapPin, Navigation, Save, Search, Settings, ShieldCheck, Star, Users } from "lucide-react";
import { createElement, useCallback, useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import Button from "../components/common/Button";
import PriceFormat from "../components/common/PriceFormat";
import { apiFetch } from "../api/client";
import { useApp } from "../context/AppContext";
import { formatCurrency } from "../utils/formatCurrency";

const tabs = [
  { id: "dashboard", label: "Dashboard", icon: BarChart3 },
  { id: "products", label: "Products", icon: Boxes },
  { id: "orders", label: "Orders", icon: ClipboardList },
  { id: "users", label: "Users", icon: Users },
  { id: "reviews", label: "Reviews", icon: Star },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "settings", label: "Settings", icon: Settings },
];

const emptyProduct = {
  id: "",
  name: "",
  subtitle: "",
  description: "",
  brand: "",
  category: "Electric Guitar",
  price: 0,
  stock: 1,
  rating: 4.5,
  image: "/assets/products/sampler.jpg",
  availability: "In Stock",
  badge: "New",
  warranty: "1 Year Standard",
};

function StatCard({ label, value }) {
  return (
    <article className="rounded-xl border border-stone-200 bg-white p-6">
      <p className="text-sm font-black uppercase tracking-wide text-muted">{label}</p>
      <strong className="mt-4 block text-3xl text-brand">{value}</strong>
    </article>
  );
}

function BarList({ data, money = false }) {
  const maxValue = Math.max(1, ...data.map((item) => Number(item.value || 0)));

  return (
    <div className="grid gap-4">
      {data.length ? data.map((item) => (
        <div key={item.label}>
          <div className="mb-2 flex justify-between text-sm font-bold">
            <span>{item.label}</span>
            <span className="text-brand">{money ? formatCurrency(item.value) : item.value}</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-stone-200">
            <div className="h-full rounded-full bg-brand" style={{ width: `${Math.max(8, (Number(item.value || 0) / maxValue) * 100)}%` }} />
          </div>
        </div>
      )) : <p className="text-muted">No data yet.</p>}
    </div>
  );
}

function AdminDashboard() {
  const { user } = useApp();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [summary, setSummary] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [settingsData, setSettingsData] = useState(null);
  const [assets, setAssets] = useState({ categories: [], images: [], orderStatuses: [] });
  const [productForm, setProductForm] = useState(emptyProduct);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [productSearch, setProductSearch] = useState("");
  const [productCategory, setProductCategory] = useState("all");
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatus, setOrderStatus] = useState("all");
  const [userSearch, setUserSearch] = useState("");
  const [reviewSearch, setReviewSearch] = useState("");
  const [reviewRating, setReviewRating] = useState("all");
  const [openAdminOrderId, setOpenAdminOrderId] = useState("");
  const [trackingDrafts, setTrackingDrafts] = useState({});

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    const [summaryData, productData, orderData, userData, reviewData, settingsResult, assetData] = await Promise.all([
      apiFetch("/admin/summary"),
      apiFetch("/admin/products"),
      apiFetch("/admin/orders"),
      apiFetch("/admin/users"),
      apiFetch("/admin/reviews"),
      apiFetch("/admin/settings"),
      apiFetch("/admin/assets"),
    ]);

    setSummary(summaryData);
    setProducts(productData.products);
    setOrders(orderData.orders);
    setUsers(userData.users);
    setReviews(reviewData.reviews);
    setSettingsData(settingsResult.settings);
    setAssets(assetData);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (user?.role === "admin") {
      loadAdminData().catch((error) => {
        setMessage(error.message);
        setLoading(false);
      });
    }
  }, [loadAdminData, user?.role]);

  const filteredProducts = useMemo(() => products.filter((product) => {
    const term = productSearch.toLowerCase();
    const matchesSearch = [product.name, product.brand, product.category, product.sku].some((value) => String(value || "").toLowerCase().includes(term));
    const matchesCategory = productCategory === "all" || product.category === productCategory;
    return matchesSearch && matchesCategory;
  }), [productCategory, productSearch, products]);

  const filteredOrders = useMemo(() => orders.filter((order) => {
    const term = orderSearch.toLowerCase();
    const matchesSearch = [order.id, order.checkout?.shippingAddress?.fullName, order.checkout?.paymentMethod?.name].some((value) => String(value || "").toLowerCase().includes(term));
    const matchesStatus = orderStatus === "all" || order.status === orderStatus;
    return matchesSearch && matchesStatus;
  }), [orderSearch, orderStatus, orders]);

  const filteredUsers = useMemo(() => users.filter((item) => [item.name, item.email, item.phone].some((value) => String(value || "").toLowerCase().includes(userSearch.toLowerCase()))), [userSearch, users]);

  const filteredReviews = useMemo(() => reviews.filter((review) => {
    const term = reviewSearch.toLowerCase();
    const matchesSearch = [review.author, review.comment, review.productId].some((value) => String(value || "").toLowerCase().includes(term));
    const matchesRating = reviewRating === "all" || Number(review.rating) === Number(reviewRating);
    return matchesSearch && matchesRating;
  }), [reviewRating, reviewSearch, reviews]);

  if (!user) {
    return <Navigate replace state={{ from: "/admin" }} to="/login" />;
  }

  if (user.role !== "admin") {
    return (
      <main className="page-shell section-space text-center">
        <ShieldCheck className="mx-auto h-16 w-16 text-brand" />
        <h1 className="mt-6 text-5xl font-black">Admin Access Required</h1>
        <p className="mx-auto mt-5 max-w-xl text-lg text-muted">Your current account does not have permission to manage SoundSlayer Nepal.</p>
      </main>
    );
  }

  async function saveProduct(event) {
    event.preventDefault();
    setMessage("");
    const path = productForm.id ? `/admin/products/${productForm.id}` : "/admin/products";
    const method = productForm.id ? "PATCH" : "POST";
    const data = await apiFetch(path, { method, body: productForm });
    setMessage(`${data.product.name} saved.`);
    setProductForm(emptyProduct);
    await loadAdminData();
  }

  async function deleteProduct(productId) {
    if (!window.confirm("Delete this product from the catalog?")) return;
    await apiFetch(`/admin/products/${productId}`, { method: "DELETE" });
    setMessage("Product deleted.");
    await loadAdminData();
  }

  async function updateOrderStatus(orderId, status) {
    const data = await apiFetch(`/admin/orders/${orderId}/status`, { method: "PATCH", body: { status } });
    setOrders((currentOrders) => currentOrders.map((order) => (order.id === orderId ? data.order : order)));
    setMessage(`Order ${orderId} updated.`);
    setSummary(await apiFetch("/admin/summary"));
  }

  function trackingDraftFor(order) {
    const baseDraft = {
      enabled: Boolean(order.deliveryTracking?.enabled),
      courierName: order.deliveryTracking?.courierName || "",
      courierPhone: order.deliveryTracking?.courierPhone || "",
      currentLatitude: order.deliveryTracking?.currentLatitude ?? "",
      currentLongitude: order.deliveryTracking?.currentLongitude ?? "",
      destinationLatitude: order.deliveryTracking?.destinationLatitude ?? 27.7218,
      destinationLongitude: order.deliveryTracking?.destinationLongitude ?? 85.3198,
      estimatedArrival: order.deliveryTracking?.estimatedArrival || "20 minutes",
      trackingStatus: order.deliveryTracking?.trackingStatus || "not_assigned",
    };

    return { ...baseDraft, ...(trackingDrafts[order.id] || {}) };
  }

  function updateTrackingDraft(orderId, patch) {
    setTrackingDrafts((drafts) => ({
      ...drafts,
      [orderId]: {
        ...(drafts[orderId] || {}),
        ...patch,
      },
    }));
  }

  async function saveLiveLocation(order) {
    const draft = trackingDraftFor(order);
    const data = await apiFetch(`/admin/orders/${order.id}/live-location`, {
      method: "PATCH",
      body: draft,
    });
    setOrders((currentOrders) => currentOrders.map((item) => (item.id === order.id ? data.order : item)));
    setMessage(`Live tracking updated for ${order.id}.`);
  }

  async function loadBrowserLocation(order) {
    if (!navigator.geolocation) {
      setMessage("Browser location is not available.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        updateTrackingDraft(order.id, {
          ...trackingDraftFor(order),
          currentLatitude: Number(position.coords.latitude.toFixed(6)),
          currentLongitude: Number(position.coords.longitude.toFixed(6)),
          enabled: true,
          trackingStatus: "in_transit",
        });
        setMessage("Current browser location loaded into the tracking form.");
      },
      () => setMessage("Location permission was denied."),
    );
  }

  async function startDemoTracking(orderId) {
    const data = await apiFetch(`/admin/orders/${orderId}/demo-tracking/start`, { method: "POST" });
    setOrders((currentOrders) => currentOrders.map((order) => (order.id === orderId ? data.order : order)));
    setMessage(data.message);
  }

  async function stopDemoTracking(orderId) {
    const data = await apiFetch(`/admin/orders/${orderId}/demo-tracking/stop`, { method: "POST" });
    setOrders((currentOrders) => currentOrders.map((order) => (order.id === orderId ? data.order : order)));
    setMessage(data.message);
  }

  async function updateUser(userId, payload) {
    const data = await apiFetch(`/admin/users/${userId}`, { method: "PATCH", body: payload });
    setUsers((currentUsers) => currentUsers.map((item) => (item.id === userId ? { ...item, ...data.user } : item)));
    setMessage("User updated.");
  }

  async function deleteReview(reviewId) {
    if (!window.confirm("Delete this customer review?")) return;
    await apiFetch(`/admin/reviews/${reviewId}`, { method: "DELETE" });
    setMessage("Review deleted.");
    await loadAdminData();
  }

  async function saveSettings(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const data = await apiFetch("/admin/settings", {
      method: "PATCH",
      body: Object.fromEntries(formData.entries()),
    });
    setSettingsData(data.settings);
    setMessage("Settings saved.");
  }

  return (
    <main className="page-shell section-space">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="mb-4 text-sm font-black uppercase tracking-wide text-brand">Admin</p>
          <h1 className="text-5xl font-black md:text-6xl">SoundSlayer Control Room</h1>
          <p className="mt-5 max-w-3xl text-lg leading-8 text-muted">Manage products, orders, customers, reviews, settings, and analytics for the store.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button to="/" variant="outline">View Website</Button>
          <Button to="/profile" variant="light">Back to Profile</Button>
        </div>
      </div>

      <nav className="mt-10 flex gap-3 overflow-x-auto pb-2" aria-label="Admin sections">
        {tabs.map((tab) => (
          <button className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md px-4 font-bold ${activeTab === tab.id ? "bg-brand text-white" : "bg-white text-ink"}`} key={tab.id} onClick={() => setActiveTab(tab.id)} type="button">
            {createElement(tab.icon, { className: "h-4 w-4" })} {tab.label}
          </button>
        ))}
      </nav>

      {message ? <p className="mt-6 rounded border border-red-200 bg-white p-4 font-bold text-brand">{message}</p> : null}
      {loading ? <p className="mt-10 rounded-xl border border-stone-200 bg-white p-8 text-lg font-bold text-muted">Loading admin data...</p> : null}

      {!loading && summary && activeTab === "dashboard" ? (
        <section className="mt-10 grid gap-8">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            <StatCard label="Total Products" value={summary.cards.totalProducts} />
            <StatCard label="Total Orders" value={summary.cards.totalOrders} />
            <StatCard label="Total Revenue" value={formatCurrency(summary.cards.totalRevenue)} />
            <StatCard label="Total Customers" value={summary.cards.totalCustomers} />
            <StatCard label="Total Reviews" value={summary.cards.totalReviews} />
          </div>
          <div className="grid gap-6 lg:grid-cols-3">
            <article className="rounded-xl border border-stone-200 bg-white p-6"><h2 className="mb-6 text-2xl font-black">Orders by Month</h2><BarList data={summary.charts.ordersByMonth} /></article>
            <article className="rounded-xl border border-stone-200 bg-white p-6"><h2 className="mb-6 text-2xl font-black">Revenue Overview</h2><BarList data={summary.charts.revenueOverview} money /></article>
            <article className="rounded-xl border border-stone-200 bg-white p-6"><h2 className="mb-6 text-2xl font-black">Product Categories</h2><BarList data={summary.charts.productCategories} /></article>
          </div>
        </section>
      ) : null}

      {!loading && activeTab === "products" ? (
        <section className="mt-10 grid gap-8 xl:grid-cols-[420px_1fr]">
          <form className="rounded-xl border border-stone-200 bg-white p-6" onSubmit={saveProduct}>
            <h2 className="text-2xl font-black">{productForm.id ? "Edit Product" : "Add Product"}</h2>
            <div className="mt-6 grid gap-4">
              {["name", "subtitle", "brand", "badge", "warranty"].map((field) => (
                <label key={field}><span className="text-sm font-bold capitalize text-muted">{field}</span><input className="mt-2 min-h-11 w-full rounded border border-stone-300 px-3" onChange={(event) => setProductForm({ ...productForm, [field]: event.target.value })} required={field === "name"} value={productForm[field] || ""} /></label>
              ))}
              <label><span className="text-sm font-bold text-muted">Description</span><textarea className="mt-2 min-h-24 w-full rounded border border-stone-300 p-3" onChange={(event) => setProductForm({ ...productForm, description: event.target.value })} value={productForm.description || ""} /></label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label><span className="text-sm font-bold text-muted">Category</span><select className="mt-2 min-h-11 w-full rounded border border-stone-300 px-3" onChange={(event) => setProductForm({ ...productForm, category: event.target.value })} value={productForm.category}>{assets.categories.map((category) => <option key={category}>{category}</option>)}</select></label>
                <label><span className="text-sm font-bold text-muted">Availability</span><select className="mt-2 min-h-11 w-full rounded border border-stone-300 px-3" onChange={(event) => setProductForm({ ...productForm, availability: event.target.value })} value={productForm.availability}>{["In Stock", "Few Left", "Pre-Order", "Out of Stock"].map((item) => <option key={item}>{item}</option>)}</select></label>
                <label><span className="text-sm font-bold text-muted">Price</span><input className="mt-2 min-h-11 w-full rounded border border-stone-300 px-3" min="0" onChange={(event) => setProductForm({ ...productForm, price: Number(event.target.value) })} type="number" value={productForm.price} /></label>
                <label><span className="text-sm font-bold text-muted">Stock</span><input className="mt-2 min-h-11 w-full rounded border border-stone-300 px-3" min="0" onChange={(event) => setProductForm({ ...productForm, stock: Number(event.target.value) })} type="number" value={productForm.stock} /></label>
              </div>
              <label><span className="text-sm font-bold text-muted">Product Image</span><select className="mt-2 min-h-11 w-full rounded border border-stone-300 px-3" onChange={(event) => setProductForm({ ...productForm, image: event.target.value })} value={productForm.image}>{assets.images.map((image) => <option key={image} value={image}>{image}</option>)}</select></label>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button type="submit"><Save className="h-4 w-4" /> Save Product</Button>
              <Button onClick={() => setProductForm(emptyProduct)} type="button" variant="light">{productForm.id ? "Cancel" : "Clear"}</Button>
            </div>
          </form>

          <div className="rounded-xl border border-stone-200 bg-white p-6">
            <div className="flex flex-col gap-4 md:flex-row">
              <label className="flex min-h-11 flex-1 items-center gap-2 rounded border border-stone-300 px-3"><Search className="h-4 w-4 text-muted" /><input className="w-full outline-none" onChange={(event) => setProductSearch(event.target.value)} placeholder="Search products..." value={productSearch} /></label>
              <select className="min-h-11 rounded border border-stone-300 px-3" onChange={(event) => setProductCategory(event.target.value)} value={productCategory}><option value="all">All categories</option>{assets.categories.map((category) => <option key={category}>{category}</option>)}</select>
            </div>
            <div className="mt-6 grid gap-4">
              {filteredProducts.map((product) => (
                <article className="grid gap-4 rounded-lg border border-stone-200 p-4 md:grid-cols-[96px_1fr_auto]" key={product.id}>
                  <img className="h-24 w-24 rounded object-cover" src={product.image} alt={product.name} />
                  <div><h3 className="text-xl font-black">{product.name}</h3><p className="text-muted">{product.brand} • {product.category} • Stock {product.stock}</p><PriceFormat className="mt-2" amount={product.price} /></div>
                  <div className="flex flex-wrap gap-2 md:justify-end"><Button onClick={() => setProductForm(product)} variant="light">Edit</Button><Button onClick={() => deleteProduct(product.id)} variant="outline">Delete</Button></div>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {!loading && activeTab === "orders" ? (
        <section className="mt-10 rounded-xl border border-stone-200 bg-white p-6">
          <div className="flex flex-col gap-4 md:flex-row">
            <input className="min-h-11 flex-1 rounded border border-stone-300 px-3" onChange={(event) => setOrderSearch(event.target.value)} placeholder="Search orders..." value={orderSearch} />
            <select className="min-h-11 rounded border border-stone-300 px-3" onChange={(event) => setOrderStatus(event.target.value)} value={orderStatus}><option value="all">All statuses</option>{assets.orderStatuses.map((status) => <option key={status}>{status}</option>)}</select>
          </div>
          <div className="mt-6 grid gap-4">
            {filteredOrders.length ? filteredOrders.map((order) => {
              const trackingDraft = trackingDraftFor(order);
              return (
              <article className="rounded-lg border border-stone-200 p-4" key={order.id}>
                <div className="grid gap-4 lg:grid-cols-[1fr_auto_auto] lg:items-center">
                  <div><h3 className="text-xl font-black">#{order.id}</h3><p className="text-muted">{order.checkout?.shippingAddress?.fullName || "Customer"} • {new Date(order.createdAt).toLocaleDateString()} • {order.checkout?.paymentMethod?.name} • {String(order.paymentStatus || "pending").replace(/_/g, " ")}</p><p className="mt-2 font-bold text-brand">{formatCurrency(order.totals?.total || 0)}</p></div>
                  <Button onClick={() => setOpenAdminOrderId(openAdminOrderId === order.id ? "" : order.id)} variant="light">{openAdminOrderId === order.id ? "Hide Details" : "View Details"}</Button>
                  <select className="min-h-11 rounded border border-stone-300 px-3" onChange={(event) => updateOrderStatus(order.id, event.target.value)} value={order.status || "Pending"}>{assets.orderStatuses.map((status) => <option key={status}>{status}</option>)}</select>
                </div>
                {openAdminOrderId === order.id ? (
                  <div className="mt-5 grid gap-4 border-t border-stone-200 pt-5 md:grid-cols-2">
                    <div className="rounded-lg bg-[#eeeeee] p-4">
                      <h4 className="font-black">Customer</h4>
                      <p className="mt-2 text-muted">{order.checkout?.shippingAddress?.fullName}<br />{order.checkout?.shippingAddress?.phone}<br />{order.checkout?.shippingAddress?.addressLine}, {order.checkout?.shippingAddress?.city}</p>
                      <p className="mt-4 text-sm text-muted"><strong className="text-ink">Payment reference:</strong> {order.paymentReference || "Not verified yet"}</p>
                    </div>
                    <div className="rounded-lg bg-[#eeeeee] p-4">
                      <h4 className="font-black">Items</h4>
                      {(order.items || []).map((item) => (
                        <p className="mt-2 flex justify-between gap-3 text-muted" key={item.id}><span>{item.name} x {item.quantity}</span><strong className="text-brand">{formatCurrency(item.lineTotal || item.price * item.quantity)}</strong></p>
                      ))}
                    </div>
                    <div className="rounded-lg border border-red-200 bg-white p-5 md:col-span-2">
                      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                        <div>
                          <h4 className="font-black"><MapPin className="mr-2 inline h-5 w-5 text-brand" /> Delivery Tracking</h4>
                          <p className="mt-2 text-sm text-muted">Live movement is simulated for academic demonstration.</p>
                        </div>
                        <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-black text-brand">
                          {String(order.deliveryTracking?.trackingStatus || "not_assigned").replace(/_/g, " ")}
                        </span>
                      </div>
                      <div className="mt-5 grid gap-4 md:grid-cols-2">
                        <label className="flex items-center gap-3 text-sm font-bold text-muted md:col-span-2">
                          <input checked={Boolean(trackingDraft.enabled)} className="h-4 w-4 accent-brand" onChange={(event) => updateTrackingDraft(order.id, { enabled: event.target.checked })} type="checkbox" />
                          Enable live tracking
                        </label>
                        <label><span className="text-sm font-bold text-muted">Courier Name</span><input className="mt-2 min-h-11 w-full rounded border border-stone-300 px-3" onChange={(event) => updateTrackingDraft(order.id, { courierName: event.target.value })} value={trackingDraft.courierName} /></label>
                        <label><span className="text-sm font-bold text-muted">Courier Phone</span><input className="mt-2 min-h-11 w-full rounded border border-stone-300 px-3" onChange={(event) => updateTrackingDraft(order.id, { courierPhone: event.target.value })} value={trackingDraft.courierPhone} /></label>
                        <label><span className="text-sm font-bold text-muted">Current Latitude</span><input className="mt-2 min-h-11 w-full rounded border border-stone-300 px-3" max="90" min="-90" onChange={(event) => updateTrackingDraft(order.id, { currentLatitude: event.target.value })} type="number" value={trackingDraft.currentLatitude} /></label>
                        <label><span className="text-sm font-bold text-muted">Current Longitude</span><input className="mt-2 min-h-11 w-full rounded border border-stone-300 px-3" max="180" min="-180" onChange={(event) => updateTrackingDraft(order.id, { currentLongitude: event.target.value })} type="number" value={trackingDraft.currentLongitude} /></label>
                        <label><span className="text-sm font-bold text-muted">Destination Latitude</span><input className="mt-2 min-h-11 w-full rounded border border-stone-300 px-3" max="90" min="-90" onChange={(event) => updateTrackingDraft(order.id, { destinationLatitude: event.target.value })} type="number" value={trackingDraft.destinationLatitude} /></label>
                        <label><span className="text-sm font-bold text-muted">Destination Longitude</span><input className="mt-2 min-h-11 w-full rounded border border-stone-300 px-3" max="180" min="-180" onChange={(event) => updateTrackingDraft(order.id, { destinationLongitude: event.target.value })} type="number" value={trackingDraft.destinationLongitude} /></label>
                        <label><span className="text-sm font-bold text-muted">Estimated Arrival</span><input className="mt-2 min-h-11 w-full rounded border border-stone-300 px-3" onChange={(event) => updateTrackingDraft(order.id, { estimatedArrival: event.target.value })} value={trackingDraft.estimatedArrival} /></label>
                        <label><span className="text-sm font-bold text-muted">Tracking Status</span><select className="mt-2 min-h-11 w-full rounded border border-stone-300 px-3" onChange={(event) => updateTrackingDraft(order.id, { trackingStatus: event.target.value })} value={trackingDraft.trackingStatus}>{["not_assigned", "assigned", "picked_up", "in_transit", "nearby", "delivered"].map((status) => <option key={status} value={status}>{status.replace(/_/g, " ")}</option>)}</select></label>
                      </div>
                      <div className="mt-5 flex flex-wrap gap-3">
                        <Button onClick={() => saveLiveLocation(order)} type="button"><Save className="h-4 w-4" /> Save Tracking</Button>
                        <Button onClick={() => loadBrowserLocation(order)} type="button" variant="light"><Navigation className="h-4 w-4" /> Use Browser Location</Button>
                        <Button onClick={() => startDemoTracking(order.id)} type="button" variant="outline">Start Demo Movement</Button>
                        <Button onClick={() => stopDemoTracking(order.id)} type="button" variant="light">Stop Demo Movement</Button>
                        <Button onClick={() => updateOrderStatus(order.id, "Delivered")} type="button" variant="dark">Mark Delivered</Button>
                      </div>
                    </div>
                  </div>
                ) : null}
              </article>
            );}) : <p className="text-muted">No orders yet.</p>}
          </div>
        </section>
      ) : null}

      {!loading && activeTab === "users" ? (
        <section className="mt-10 rounded-xl border border-stone-200 bg-white p-6">
          <input className="min-h-11 w-full rounded border border-stone-300 px-3" onChange={(event) => setUserSearch(event.target.value)} placeholder="Search users..." value={userSearch} />
          <div className="mt-6 grid gap-4">
            {filteredUsers.map((item) => (
              <article className="grid gap-4 rounded-lg border border-stone-200 p-4 lg:grid-cols-[1fr_auto_auto]" key={item.id}>
                <div><h3 className="text-xl font-black">{item.name}</h3><p className="text-muted">{item.email} • {item.phone || "No phone"} • Orders {item.orderCount}</p></div>
                <select className="min-h-11 rounded border border-stone-300 px-3" onChange={(event) => updateUser(item.id, { role: event.target.value, disabled: item.disabled })} value={item.role}>{["customer", "admin"].map((role) => <option key={role}>{role}</option>)}</select>
                <Button onClick={() => updateUser(item.id, { role: item.role, disabled: !item.disabled })} variant={item.disabled ? "light" : "outline"}>{item.disabled ? "Enable" : "Disable"}</Button>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {!loading && activeTab === "reviews" ? (
        <section className="mt-10 rounded-xl border border-stone-200 bg-white p-6">
          <div className="flex flex-col gap-4 md:flex-row">
            <input className="min-h-11 flex-1 rounded border border-stone-300 px-3" onChange={(event) => setReviewSearch(event.target.value)} placeholder="Search reviews..." value={reviewSearch} />
            <select className="min-h-11 rounded border border-stone-300 px-3" onChange={(event) => setReviewRating(event.target.value)} value={reviewRating}><option value="all">All ratings</option>{[5, 4, 3, 2, 1].map((rating) => <option key={rating}>{rating}</option>)}</select>
          </div>
          <div className="mt-6 grid gap-4">
            {filteredReviews.length ? filteredReviews.map((review) => (
              <article className="rounded-lg border border-stone-200 p-4" key={review.id}>
                <div className="flex flex-col justify-between gap-3 md:flex-row"><h3 className="text-xl font-black">{review.author}</h3><Button onClick={() => deleteReview(review.id)} variant="outline">Delete</Button></div>
                <p className="mt-2 font-bold text-brand">{review.rating} Stars • {review.productId}</p>
                <p className="mt-3 text-muted">{review.comment}</p>
              </article>
            )) : <p className="text-muted">No reviews yet.</p>}
          </div>
        </section>
      ) : null}

      {!loading && summary && activeTab === "analytics" ? (
        <section className="mt-10 grid gap-6 lg:grid-cols-3">
          <article className="rounded-xl border border-stone-200 bg-white p-6"><h2 className="mb-6 text-2xl font-black">Top Selling Products</h2><BarList data={summary.topSellingProducts.map((item) => ({ label: item.name, value: item.quantity }))} /></article>
          <article className="rounded-xl border border-stone-200 bg-white p-6"><h2 className="mb-6 text-2xl font-black">Latest Orders</h2>{summary.latestOrders.length ? summary.latestOrders.map((order) => <p className="mb-4" key={order.id}><strong>#{order.id}</strong><br /><span className="text-muted">{formatCurrency(order.totals?.total || 0)} • {order.status}</span></p>) : <p className="text-muted">No orders yet.</p>}</article>
          <article className="rounded-xl border border-stone-200 bg-white p-6"><h2 className="mb-6 text-2xl font-black">Recent Reviews</h2>{summary.recentReviews.length ? summary.recentReviews.map((review) => <p className="mb-4" key={review.id}><strong>{review.author}</strong><br /><span className="text-muted">{review.rating} Stars • {review.productId}</span></p>) : <p className="text-muted">No reviews yet.</p>}</article>
        </section>
      ) : null}

      {!loading && settingsData && activeTab === "settings" ? (
        <form className="mt-10 rounded-xl border border-stone-200 bg-white p-6" onSubmit={saveSettings}>
          <h2 className="text-2xl font-black">Store Settings</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {[
              ["storeName", "Store Name"],
              ["supportEmail", "Support Email"],
              ["phone", "Phone"],
              ["address", "Address"],
              ["currency", "Currency"],
              ["deliveryFee", "Delivery Fee"],
            ].map(([name, label]) => (
              <label key={name}><span className="text-sm font-bold text-muted">{label}</span><input className="mt-2 min-h-11 w-full rounded border border-stone-300 px-3" defaultValue={settingsData[name]} name={name} type={name === "deliveryFee" ? "number" : "text"} /></label>
            ))}
          </div>
          <Button className="mt-8" type="submit"><Save className="h-4 w-4" /> Save Settings</Button>
        </form>
      ) : null}
    </main>
  );
}

export default AdminDashboard;
