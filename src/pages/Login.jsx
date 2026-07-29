import { LogIn, UserPlus } from "lucide-react";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Button from "../components/common/Button";
import { useApp } from "../context/AppContext";

function Login() {
  const location = useLocation();
  const navigate = useNavigate();
  const { login } = useApp();
  const [error, setError] = useState("");
  const nextPath = location.state?.from || "/profile";

  async function handleLogin(event) {
    event.preventDefault();
    setError("");
    const formData = new FormData(event.currentTarget);
    try {
      await login({
        email: formData.get("email"),
        password: formData.get("password"),
      });
      navigate(nextPath);
    } catch (apiError) {
      setError(apiError.message);
    }
  }

  return (
    <main className="page-shell section-space">
      <div className="text-center">
        <h1 className="text-5xl font-black text-brand">SoundSlayer Nepal</h1>
        <p className="mt-4 text-lg text-muted">Your sanctuary for premium musical instruments.</p>
      </div>
      <div className="mx-auto mt-14 grid max-w-6xl gap-12 lg:grid-cols-2">
        <form className="rounded-xl border border-stone-200 bg-white p-12 shadow-xl" onSubmit={handleLogin}>
          <h2 className="text-3xl font-black"><LogIn className="mr-2 inline h-6 w-6 text-brand" /> Welcome Back</h2>
          <div className="mt-10 grid gap-7">
            <label><span className="font-bold text-muted">Email</span><input className="mt-2 min-h-14 w-full rounded border border-stone-300 px-4" name="email" placeholder="email@example.com" required type="email" /></label>
            <label><span className="font-bold text-muted">Password</span><input className="mt-2 min-h-14 w-full rounded border border-stone-300 px-4" minLength="6" name="password" placeholder="••••••••" required type="password" /></label>
          </div>
          <div className="mt-7 flex justify-between text-muted"><span>Secure account login</span><span>Need help? Visit support.</span></div>
          <Button className="mt-8 w-full text-lg" type="submit">Login</Button>
        </form>
        <section className="relative overflow-hidden rounded-xl bg-black p-12 text-white">
          <img className="absolute inset-0 h-full w-full object-cover opacity-35" src="/assets/products/gibson-les-paul.jpg" alt="" />
          <div className="relative">
            <h2 className="text-center text-3xl font-black"><UserPlus className="mr-2 inline h-6 w-6 text-red-200" /> Join the Studio</h2>
            <p className="mx-auto mt-6 max-w-md text-center text-lg text-white/75">Create an account to track orders, save your wishlist, and get exclusive gear drops.</p>
            <div className="mt-10 rounded-lg border border-white/20 bg-white/10 p-6">
              <p className="leading-7 text-white/80">Your account keeps your cart, wishlist, order tracking, and verified reviews together.</p>
            </div>
            <Button className="mt-8 w-full border-white !text-brand shadow-none hover:border-white hover:bg-stone-100 hover:!text-brand" state={{ from: nextPath }} to="/register" variant="light">
              Create Account
            </Button>
          </div>
        </section>
      </div>
      {error ? <p className="mt-8 text-center font-bold text-brand">{error}</p> : null}
    </main>
  );
}

export default Login;
