import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useApp } from "../context/AppContext";

function ProtectedCheckout() {
  const location = useLocation();
  const { cart, loading, user } = useApp();

  if (loading) {
    return (
      <main className="page-shell section-space">
        <div className="rounded-xl border border-stone-200 bg-white p-10">
          <p className="text-lg font-bold text-muted">Checking your cart and account...</p>
        </div>
      </main>
    );
  }

  if (!user) {
    return <Navigate replace state={{ from: location.pathname }} to="/login" />;
  }

  if (!cart.count) {
    return <Navigate replace to="/cart" />;
  }

  return <Outlet />;
}

export default ProtectedCheckout;
