import { Route, Routes } from "react-router-dom";
import Layout from "../components/layout/Layout";
import AdminDashboard from "../pages/AdminDashboard";
import Cart from "../pages/Cart";
import Checkout from "../pages/Checkout";
import Compare from "../pages/Compare";
import Home from "../pages/Home";
import Login from "../pages/Login";
import OrderSuccess from "../pages/OrderSuccess";
import OrderReview from "../pages/OrderReview";
import Orders from "../pages/Orders";
import PaymentMethod from "../pages/PaymentMethod";
import Profile from "../pages/Profile";
import ProductDetails from "../pages/ProductDetails";
import ProductListing from "../pages/ProductListing";
import Register from "../pages/Register";
import ReviewSubmitted from "../pages/ReviewSubmitted";
import SearchFilter from "../pages/SearchFilter";
import TrackOrder from "../pages/TrackOrder";
import Wishlist from "../pages/Wishlist";
import WriteReview from "../pages/WriteReview";
import ProtectedCheckout from "./ProtectedCheckout";

function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/products/electric-guitars" element={<ProductListing />} />
        <Route path="/category/:categorySlug" element={<ProductListing />} />
        <Route path="/search" element={<SearchFilter />} />
        <Route path="/products/:productId" element={<ProductDetails />} />
        <Route path="/compare" element={<Compare />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route element={<ProtectedCheckout />}>
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/checkout/payment" element={<PaymentMethod />} />
          <Route path="/checkout/review" element={<OrderReview />} />
        </Route>
        <Route path="/order-success" element={<OrderSuccess />} />
        <Route path="/track-order" element={<TrackOrder />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/write-review" element={<WriteReview />} />
        <Route path="/review-submitted" element={<ReviewSubmitted />} />
      </Route>
    </Routes>
  );
}

export default AppRoutes;
