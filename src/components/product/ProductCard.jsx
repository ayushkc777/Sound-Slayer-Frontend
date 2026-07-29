import { Heart, ShoppingCart } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import PriceFormat from "../common/PriceFormat";
import { useApp } from "../../context/AppContext";

function ProductCard({ product, compact = false }) {
  const navigate = useNavigate();
  const { addToCart, addToWishlist, compareIds, toggleCompare } = useApp();
  const disabled = product.availability?.toLowerCase().includes("out");
  const isCompared = compareIds.includes(product.id);

  async function handleAddToCart() {
    if (disabled) return;

    try {
      await addToCart(product.id);
      navigate("/cart");
    } catch (error) {
      window.alert(error.message || "Unable to add the item to your cart right now.");
    }
  }

  async function handleWishlist(event) {
    event.preventDefault();
    event.stopPropagation();

    try {
      await addToWishlist(product.id);
      navigate("/wishlist");
    } catch (error) {
      window.alert(error.message || "Unable to save the item to your wishlist right now.");
    }
  }

  return (
    <article className="group rounded-lg border border-stone-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-xl">
      <Link className="relative block overflow-hidden rounded-md bg-[#f3f3f3]" to={`/products/${product.id}`}>
        <img className={`${compact ? "h-44" : "h-60"} w-full object-cover transition duration-300 group-hover:scale-105`} src={product.image} alt={product.name} />
        <button
          onClick={handleWishlist}
          className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-ink shadow-sm"
          type="button"
          aria-label={`Add ${product.name} to wishlist`}
        >
          <Heart className="h-5 w-5" />
        </button>
      </Link>

      <div className="mt-8">
        {product.availability ? (
          <span className={`rounded px-3 py-1 text-xs font-black uppercase ${disabled ? "bg-stone-200 text-muted" : "bg-red-50 text-brand"}`}>
            {product.availability}
          </span>
        ) : null}

        <Link to={`/products/${product.id}`}>
          <h3 className={`${compact ? "mt-5 text-base" : "mt-5 text-2xl"} min-h-[3.5rem] font-black leading-tight text-ink`}>
            {product.name}
          </h3>
        </Link>

        <label className="mt-4 flex items-center gap-2 text-sm text-muted">
          <input
            checked={isCompared}
            className="h-4 w-4 accent-brand"
            onChange={() => toggleCompare(product.id)}
            type="checkbox"
          />
          Compare
        </label>

        <div className="mt-5 flex items-center justify-between gap-4 border-t border-stone-200 pt-5">
          <PriceFormat amount={product.price} />
          <button
            className={`grid h-11 w-11 place-items-center rounded-lg text-white ${
              disabled ? "bg-stone-300 text-ink" : "bg-brand hover:bg-[#8d0016]"
            }`}
            onClick={handleAddToCart}
            type="button"
            aria-label={`Add ${product.name} to cart`}
          >
            <ShoppingCart className="h-6 w-6" />
          </button>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
