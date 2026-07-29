/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiFetch, clearSession, getSavedUser, getToken, saveSession } from "../api/client";

const AppContext = createContext(null);

const emptyCart = { items: [], subtotal: 0, count: 0 };
const compareStorageKey = "soundslayer_compare_ids";

function getSavedCompareIds() {
  try {
    return JSON.parse(localStorage.getItem(compareStorageKey)) || [];
  } catch {
    return [];
  }
}

export function AppProvider({ children }) {
  const [user, setUser] = useState(getSavedUser);
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState(emptyCart);
  const [wishlist, setWishlist] = useState([]);
  const [compareIds, setCompareIds] = useState(getSavedCompareIds);
  const [orders, setOrders] = useState([]);
  const [latestOrder, setLatestOrder] = useState(null);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const loadProducts = useCallback(async () => {
    const data = await apiFetch("/products?sort=popularity");
    setProducts(data.products);
    return data.products;
  }, []);

  const searchProducts = useCallback(async (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (Array.isArray(value) && value.length) query.set(key, value.join(","));
      else if (value) query.set(key, value);
    });

    const data = await apiFetch(`/products?${query.toString()}`);
    return data.products;
  }, []);

  const loadCart = useCallback(async () => {
    const data = await apiFetch("/cart");
    setCart(data);
    return data;
  }, []);

  const loadWishlist = useCallback(async () => {
    const data = await apiFetch("/wishlist");
    setWishlist(data.items);
    return data.items;
  }, []);

  const fetchLatestOrder = useCallback(async () => {
    if (!getToken()) {
      setLatestOrder(null);
      return null;
    }

    try {
      const data = await apiFetch("/orders/latest");
      setLatestOrder(data.order);
      return data.order;
    } catch {
      setLatestOrder(null);
      return null;
    }
  }, []);

  const fetchOrders = useCallback(async () => {
    const data = await apiFetch("/orders");
    setOrders(data.orders);
    return data.orders;
  }, []);

  const fetchPaymentMethods = useCallback(async () => {
    const data = await apiFetch("/payments/methods");
    setPaymentMethods(data.methods);
    return data.methods;
  }, []);

  const getOrder = useCallback(async (orderId) => {
    const data = await apiFetch(`/orders/${orderId}`);
    return data.order;
  }, []);

  useEffect(() => {
    localStorage.setItem(compareStorageKey, JSON.stringify(compareIds));
  }, [compareIds]);

  useEffect(() => {
    Promise.all([loadProducts(), loadCart(), loadWishlist(), fetchLatestOrder(), fetchPaymentMethods()])
      .catch((error) => setMessage(error.message))
      .finally(() => setLoading(false));
  }, [fetchLatestOrder, fetchPaymentMethods, loadCart, loadProducts, loadWishlist]);

  async function login(credentials) {
    const data = await apiFetch("/auth/login", { method: "POST", body: credentials });
    saveSession(data);
    setUser(data.user);
    await Promise.all([loadCart(), loadWishlist()]);
    return data.user;
  }

  async function register(payload) {
    const data = await apiFetch("/auth/register", { method: "POST", body: payload });
    saveSession(data);
    setUser(data.user);
    await Promise.all([loadCart(), loadWishlist()]);
    return data.user;
  }

  function logout() {
    clearSession();
    setUser(null);
    setOrders([]);
    setLatestOrder(null);
  }

  const refreshProfile = useCallback(async () => {
    const data = await apiFetch("/profile");
    saveSession({ token: getToken(), user: data.user });
    setUser(data.user);
    return data.user;
  }, []);

  const updateProfile = useCallback(async (payload) => {
    const data = await apiFetch("/profile", { method: "PATCH", body: payload });
    saveSession({ token: getToken(), user: data.user });
    setUser(data.user);
    return data.user;
  }, []);

  const changePassword = useCallback(async (payload) => {
    return apiFetch("/profile/password", { method: "PATCH", body: payload });
  }, []);

  async function addToCart(productId, quantity = 1) {
    const data = await apiFetch("/cart/items", { method: "POST", body: { productId, quantity } });
    setCart(data);
    setMessage("Added to cart.");
    return data;
  }

  async function updateCartItem(productId, quantity) {
    const data = await apiFetch(`/cart/items/${productId}`, { method: "PATCH", body: { quantity } });
    setCart(data);
    return data;
  }

  async function removeCartItem(productId) {
    const data = await apiFetch(`/cart/items/${productId}`, { method: "DELETE" });
    setCart(data);
    return data;
  }

  async function addToWishlist(productId) {
    const data = await apiFetch("/wishlist/items", { method: "POST", body: { productId } });
    setWishlist(data.items);
    setMessage("Saved to wishlist.");
    return data.items;
  }

  async function removeWishlistItem(productId) {
    const data = await apiFetch(`/wishlist/items/${productId}`, { method: "DELETE" });
    setWishlist(data.items);
    return data.items;
  }

  async function moveWishlistToCart(productId) {
    const data = await apiFetch(`/wishlist/items/${productId}/move-to-cart`, { method: "POST" });
    setWishlist(data.wishlist);
    setCart(data.cart);
    setMessage("Moved to cart.");
    return data;
  }

  function toggleCompare(productId) {
    setCompareIds((currentIds) => {
      if (currentIds.includes(productId)) {
        return currentIds.filter((id) => id !== productId);
      }

      if (currentIds.length >= 3) {
        setMessage("You can compare up to 3 instruments at a time.");
        return currentIds;
      }

      setMessage("Added to comparison.");
      return [...currentIds, productId];
    });
  }

  function removeCompare(productId) {
    setCompareIds((currentIds) => currentIds.filter((id) => id !== productId));
  }

  function clearCompare() {
    setCompareIds([]);
  }

  const saveShipping = useCallback(async (payload) => {
    return apiFetch("/checkout/shipping", { method: "POST", body: payload });
  }, []);

  const savePayment = useCallback(async (paymentMethod) => {
    return apiFetch("/checkout/payment", { method: "POST", body: { paymentMethod } });
  }, []);

  const getCheckoutReview = useCallback(async () => {
    return apiFetch("/checkout/review");
  }, []);

  const applyPromo = useCallback(async (code) => {
    return apiFetch("/promos/apply", { method: "POST", body: { code } });
  }, []);

  const createOrder = useCallback(async (payload = {}) => {
    const data = await apiFetch("/orders", { method: "POST", body: payload });
    setLatestOrder(data.order);
    setCart(emptyCart);
    setOrders((currentOrders) => [data.order, ...currentOrders.filter((order) => order.id !== data.order.id)]);
    return data.order;
  }, []);

  const initiatePayment = useCallback(async (provider) => {
    const data = await apiFetch(`/payments/${provider}/initiate`, { method: "POST" });
    if (data.order) {
      setLatestOrder(data.order);
      setOrders((currentOrders) => [data.order, ...currentOrders.filter((order) => order.id !== data.order.id)]);
    }
    return data;
  }, []);

  const getTracking = useCallback(async (orderId) => {
    return apiFetch(`/orders/${orderId}/tracking`);
  }, []);

  const getLiveLocation = useCallback(async (orderId) => {
    return apiFetch(`/orders/${orderId}/live-location`);
  }, []);

  const getReviews = useCallback(async (productId) => {
    const data = await apiFetch(`/reviews?productId=${encodeURIComponent(productId)}`);
    return data.reviews;
  }, []);

  const submitReview = useCallback(async (payload) => {
    return apiFetch("/reviews", { method: "POST", body: payload });
  }, []);

  const subscribeNewsletter = useCallback(async (email) => {
    return apiFetch("/newsletter", { method: "POST", body: { email } });
  }, []);

  const contactCourier = useCallback(async (message) => {
    return apiFetch("/support/contact-courier", { method: "POST", body: { message } });
  }, []);

  const value = {
    user,
    products,
    cart,
    wishlist,
    compareIds,
    orders,
    latestOrder,
    paymentMethods,
    loading,
    message,
    setMessage,
    searchProducts,
    login,
    register,
    logout,
    refreshProfile,
    updateProfile,
    changePassword,
    addToCart,
    updateCartItem,
    removeCartItem,
    addToWishlist,
    removeWishlistItem,
    moveWishlistToCart,
    toggleCompare,
    removeCompare,
    clearCompare,
    saveShipping,
    savePayment,
    getCheckoutReview,
    fetchPaymentMethods,
    applyPromo,
    createOrder,
    initiatePayment,
    fetchOrders,
    fetchLatestOrder,
    getOrder,
    getTracking,
    getLiveLocation,
    getReviews,
    submitReview,
    subscribeNewsletter,
    contactCourier,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error("useApp must be used inside AppProvider");
  }

  return context;
}
