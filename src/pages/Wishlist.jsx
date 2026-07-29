import { Heart, ShoppingCart, Trash2 } from "lucide-react";
import Button from "../components/common/Button";
import PriceFormat from "../components/common/PriceFormat";
import { useApp } from "../context/AppContext";

function Wishlist() {
  const { moveWishlistToCart, removeWishlistItem, wishlist } = useApp();

  return (
    <main className="page-shell section-space">
      <div className="flex flex-col justify-between gap-6 border-b border-stone-200 pb-10 md:flex-row md:items-end">
        <div>
          <p className="mb-4 text-sm font-black uppercase tracking-wide text-brand">Saved Gear</p>
          <h1 className="text-5xl font-black md:text-6xl">Wishlist</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-muted">
            Keep your dream instruments ready, then move them to your cart when you are ready to checkout.
          </p>
        </div>
        <Button to="/products/electric-guitars" variant="light">Continue Shopping</Button>
      </div>

      <section className="mt-12 grid gap-6">
        {!wishlist.length ? (
          <article className="rounded-xl border border-stone-200 bg-white p-10">
            <h2 className="text-3xl font-black">No saved gear yet</h2>
            <p className="mt-3 text-muted">Save instruments from product detail pages and product cards.</p>
            <Button className="mt-6" to="/products/electric-guitars">Browse Products</Button>
          </article>
        ) : wishlist.map((item) => (
          <article className="grid gap-6 rounded-xl border border-stone-200 bg-white p-6 md:grid-cols-[180px_1fr_auto]" key={item.id}>
            <img className="h-44 w-full rounded-md object-cover" src={item.image} alt={item.name} />
            <div>
              <span className="inline-flex items-center gap-2 rounded bg-red-50 px-3 py-1 text-sm font-bold text-brand">
                <Heart className="h-4 w-4" /> Saved
              </span>
              <h2 className="mt-5 text-3xl font-black">{item.name}</h2>
              <p className="mt-2 text-muted">{item.subtitle}</p>
              <p className="mt-4 text-sm font-bold text-green-600">Available for Kathmandu delivery</p>
            </div>
            <div className="flex flex-col items-start justify-between gap-5 md:items-end">
              <button className="inline-flex items-center gap-2 text-sm font-bold text-muted" onClick={() => removeWishlistItem(item.id)} type="button">
                <Trash2 className="h-4 w-4" /> Remove
              </button>
              <div className="md:text-right">
                <PriceFormat amount={item.price} />
                <Button className="mt-5" onClick={() => moveWishlistToCart(item.id)}>
                  <ShoppingCart className="h-5 w-5" /> Move to Cart
                </Button>
              </div>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}

export default Wishlist;
