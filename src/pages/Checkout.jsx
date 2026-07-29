import { ArrowLeft, ArrowRight, Truck } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../components/common/Button";
import { useApp } from "../context/AppContext";

function Stepper() {
  return (
    <div className="mb-14 flex items-center justify-center gap-6 text-sm font-black uppercase tracking-wide">
      <span className="grid h-8 w-8 place-items-center rounded-full bg-brand text-white">1</span>
      <span className="text-brand">Shipping</span>
      <span className="h-px w-20 bg-red-200" />
      <span className="grid h-8 w-8 place-items-center rounded-full border border-red-200 text-muted">2</span>
      <span className="text-muted">Payment</span>
      <span className="h-px w-20 bg-red-200" />
      <span className="grid h-8 w-8 place-items-center rounded-full border border-red-200 text-muted">3</span>
      <span className="text-muted">Review</span>
    </div>
  );
}

function Checkout() {
  const navigate = useNavigate();
  const { saveShipping } = useApp();
  const [deliveryOption, setDeliveryOption] = useState("standard");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;
    setError("");
    setSaving(true);
    const formData = new FormData(event.currentTarget);
    try {
      await saveShipping({
        deliveryOption,
        shippingAddress: {
          fullName: formData.get("Full Name"),
          phone: formData.get("Phone Number"),
          email: formData.get("Email"),
          city: formData.get("City"),
          addressLine: formData.get("Address Line"),
          postalCode: formData.get("Postal Code"),
        },
      });
      navigate("/checkout/payment");
    } catch (apiError) {
      setError(apiError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="page-shell section-space">
      <Stepper />
      <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
        <form className="rounded-xl border border-stone-200 bg-white p-10" onSubmit={handleSubmit}>
          <h1 className="text-3xl font-black">Shipping Address</h1>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {["Full Name", "Phone Number", "Email", "City", "Address Line", "Postal Code"].map((label) => (
              <label className={label === "Address Line" ? "md:col-span-2" : ""} key={label}>
                <span className="text-sm font-bold text-muted">{label}</span>
                <input className="mt-2 min-h-12 w-full rounded border border-stone-300 px-4 outline-none focus:border-brand" name={label} placeholder={label} required />
              </label>
            ))}
          </div>
          <h2 className="mt-10 text-2xl font-black">Delivery Method</h2>
          <div className="mt-5 grid gap-4">
            {[
              ["standard", "Standard Delivery", "2-3 Business Days • Nationwide", "NPR 150"],
              ["express", "Express Shipping", "1-2 Business Days • Priority Handling", "NPR 300"],
              ["sameDay", "Same Day Delivery", "Kathmandu only • Order before 11 AM", "NPR 500"],
            ].map(([value, title, text, price], index) => (
              <label className={`flex items-center justify-between rounded-lg border p-5 ${index === 0 ? "border-brand" : "border-red-200"}`} key={title}>
                <span><strong>{title}</strong><br /><small className="text-muted">{text}</small></span>
                <span className="font-black text-brand">{price}</span>
                <input className="accent-brand" checked={deliveryOption === value} name="delivery" onChange={() => setDeliveryOption(value)} type="radio" />
              </label>
            ))}
          </div>
          {error ? <p className="mt-5 font-bold text-brand">{error}</p> : null}
          <div className="mt-8 flex flex-wrap gap-3">
            <Button to="/cart" variant="light"><ArrowLeft className="h-5 w-5" /> Back to Cart</Button>
            <Button disabled={saving} type="submit">{saving ? "Saving..." : "Continue to Payment"} <ArrowRight className="h-5 w-5" /></Button>
          </div>
        </form>
        <aside className="rounded-xl border border-stone-200 bg-[#eeeeee] p-8">
          <Truck className="h-8 w-8 text-brand" />
          <h2 className="mt-4 text-2xl font-black">Delivery Promise</h2>
          <p className="mt-4 leading-7 text-muted">Choose Standard, Express, or Same-day Kathmandu delivery. Tracking updates continue after order confirmation.</p>
        </aside>
      </div>
    </main>
  );
}

export default Checkout;
