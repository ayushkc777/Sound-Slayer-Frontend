import { CheckCircle2, UserPlus } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Button from "../components/common/Button";
import { useApp } from "../context/AppContext";

function Register() {
  const location = useLocation();
  const { register } = useApp();
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const nextPath = location.state?.from || "/profile";

  async function handleRegister(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    const form = event.currentTarget;
    const formData = new FormData(form);
    const password = formData.get("password");
    const confirmPassword = formData.get("confirmPassword");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      await register({
        name: formData.get("name"),
        email: formData.get("email"),
        password,
      });
      form.reset();
      setSuccess("Account created successfully. You can continue to your next step.");
    } catch (apiError) {
      setError(apiError.message);
    }
  }

  return (
    <main className="page-shell section-space">
      <div className="text-center">
        <h1 className="text-5xl font-black text-brand">SoundSlayer Nepal</h1>
        <p className="mt-4 text-lg text-muted">Create your account for saved carts, order tracking, and verified reviews.</p>
      </div>

      <div className="mx-auto mt-14 grid max-w-6xl gap-12 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="relative overflow-hidden rounded-xl bg-black p-12 text-white">
          <img className="absolute inset-0 h-full w-full object-cover opacity-35" src="/assets/products/gibson-les-paul.jpg" alt="" />
          <div className="relative">
            <h2 className="text-3xl font-black"><UserPlus className="mr-2 inline h-7 w-7 text-red-200" /> Join the Studio</h2>
            <p className="mt-6 max-w-md text-lg leading-8 text-white/75">
              Track every order, move wishlist instruments into your rig, and submit verified reviews after delivery.
            </p>
            <div className="mt-10 grid gap-5 rounded-lg border border-white/20 bg-white/10 p-6">
              {["Saved wishlist", "Protected checkout", "Real order history"].map((item) => (
                <p className="flex items-center gap-3" key={item}><CheckCircle2 className="h-5 w-5 text-red-200" /> {item}</p>
              ))}
            </div>
          </div>
        </section>

        <form className="rounded-xl border border-stone-200 bg-white p-12 shadow-xl" onSubmit={handleRegister}>
          <h2 className="text-3xl font-black">Create Account</h2>
          <div className="mt-10 grid gap-6">
            <label>
              <span className="font-bold text-muted">Name</span>
              <input className="mt-2 min-h-14 w-full rounded border border-stone-300 px-4 outline-none focus:border-brand" name="name" placeholder="Full Name" required />
            </label>
            <label>
              <span className="font-bold text-muted">Email</span>
              <input className="mt-2 min-h-14 w-full rounded border border-stone-300 px-4 outline-none focus:border-brand" name="email" placeholder="email@example.com" required type="email" />
            </label>
            <div className="grid gap-6 md:grid-cols-2">
              <label>
                <span className="font-bold text-muted">Password</span>
                <input className="mt-2 min-h-14 w-full rounded border border-stone-300 px-4 outline-none focus:border-brand" minLength="6" name="password" placeholder="••••••••" required type="password" />
              </label>
              <label>
                <span className="font-bold text-muted">Confirm Password</span>
                <input className="mt-2 min-h-14 w-full rounded border border-stone-300 px-4 outline-none focus:border-brand" minLength="6" name="confirmPassword" placeholder="••••••••" required type="password" />
              </label>
            </div>
          </div>

          {error ? <p className="mt-6 rounded bg-red-50 p-4 font-bold text-brand">{error}</p> : null}
          {success ? (
            <div className="mt-6 rounded bg-green-50 p-4 font-bold text-green-700">
              {success}
            </div>
          ) : null}

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Button type="submit">Create Account</Button>
            {success ? <Button state={{ from: nextPath }} to={nextPath} variant="light">Continue</Button> : null}
          </div>
          <p className="mt-8 text-muted">
            Already have an account? <Link className="font-bold text-brand" state={{ from: nextPath }} to="/login">Login</Link>
          </p>
        </form>
      </div>
    </main>
  );
}

export default Register;
