import { Camera, Send, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../components/common/Button";
import { useApp } from "../context/AppContext";
import { formatCurrency } from "../utils/formatCurrency";

function WriteReview() {
  const navigate = useNavigate();
  const { fetchLatestOrder, latestOrder, submitReview, user } = useApp();
  const [rating, setRating] = useState(5);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(!latestOrder);
  const product = latestOrder?.items?.[0];

  useEffect(() => {
    if (!latestOrder) {
      fetchLatestOrder().finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [fetchLatestOrder, latestOrder]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    const formData = new FormData(event.currentTarget);
    try {
      await submitReview({
        productId: product.id,
        rating,
        comment: formData.get("comment"),
      });
      navigate("/review-submitted");
    } catch (apiError) {
      setError(apiError.message);
    }
  }

  if (!user) {
    return (
      <main className="page-shell section-space text-center">
        <h1 className="text-5xl font-black">Login to Write a Review</h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-muted">Verified reviews are connected to delivered orders.</p>
        <Button className="mt-8" state={{ from: "/write-review" }} to="/login">Login</Button>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="page-shell section-space">
        <div className="rounded-xl border border-stone-200 bg-white p-10">
          <p className="text-lg font-bold text-muted">Finding your latest delivered gear...</p>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="page-shell section-space text-center">
        <h1 className="text-5xl font-black">No Delivered Gear Yet</h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-muted">Complete an order and return after delivery to submit a verified review.</p>
        <Button className="mt-8" to="/orders">View Orders</Button>
      </main>
    );
  }

  return (
    <main className="page-shell section-space grid gap-12 lg:grid-cols-[360px_1fr]">
      <aside className="rounded-xl border border-stone-200 bg-white p-8">
        <img className="h-72 w-full rounded bg-[#eeeeee] object-cover p-6" src={product.image} alt={product.name} />
        <p className="mt-8 text-sm font-black uppercase tracking-wide text-brand">Guitars & Basses</p>
        <h1 className="mt-4 text-3xl font-black">{product.name}</h1>
        <p className="mt-5 leading-7 text-muted">Experience the rhythmic precision of our handcrafted signature series. Your feedback helps our community.</p>
        <div className="mt-7 flex items-center justify-between"><strong className="text-2xl text-brand">{formatCurrency(product.price)}</strong><span className="rounded-full bg-green-100 px-3 py-1 text-sm font-bold text-green-700">Purchased</span></div>
      </aside>
      <form className="rounded-xl border border-stone-200 bg-white p-12" onSubmit={handleSubmit}>
        <h2 className="red-underline text-5xl font-black">Write a Review</h2>
        <div className="mt-20">
          <p className="mb-4 text-sm font-black uppercase tracking-wide text-muted">Overall Rating</p>
          <div className="flex gap-3 text-red-200">{Array.from({ length: 5 }).map((_, i) => (
            <button key={i} onClick={() => setRating(i + 1)} type="button">
              <Star className={`h-9 w-9 ${i < rating ? "fill-brand text-brand" : ""}`} />
            </button>
          ))}</div>
        </div>
        <label className="mt-12 block">
          <span className="text-sm font-black uppercase tracking-wide text-muted">Write Your Review</span>
          <textarea className="mt-5 min-h-44 w-full rounded-lg border border-stone-300 p-5 text-lg outline-none focus:border-brand" name="comment" placeholder="Tell us about the tone, playability, and build quality..." required />
        </label>
        <div className="mt-10">
          <p className="mb-5 text-sm font-black uppercase tracking-wide text-muted">Customer Photo</p>
          <div className="grid min-h-48 place-items-center rounded-lg border-2 border-dashed border-stone-300 text-center text-muted">
            <div><Camera className="mx-auto h-10 w-10" /><p className="mt-4 text-lg">Photo upload is unavailable in this demo build.</p><small>Verified text reviews are saved to your account.</small></div>
          </div>
        </div>
        {error ? <p className="mt-6 font-bold text-brand">{error}</p> : null}
        <Button className="mt-12 min-w-64 text-lg" type="submit">Submit Feedback <Send className="h-5 w-5" /></Button>
      </form>
    </main>
  );
}

export default WriteReview;
