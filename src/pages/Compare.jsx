import { HelpCircle, ShoppingCart, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Button from "../components/common/Button";
import RatingStars from "../components/common/RatingStars";
import { useApp } from "../context/AppContext";
import { products } from "../data/products";
import { formatCurrency } from "../utils/formatCurrency";

function Compare() {
  const navigate = useNavigate();
  const { addToCart, compareIds, products: apiProducts, removeCompare } = useApp();
  const productSource = apiProducts.length ? apiProducts : products;
  const compareProducts = productSource.filter((product) => compareIds.includes(product.id));
  const columnCount = Math.max(compareProducts.length, 1);

  async function handleAddToCart(productId) {
    try {
      await addToCart(productId);
      navigate("/cart");
    } catch (error) {
      window.alert(error.message || "Unable to add this item to your cart right now.");
    }
  }
  const rows = [
    ["Price (NPR)", ...compareProducts.map((p) => formatCurrency(p.price))],
    ["User Ratings", ...compareProducts.map((p) => <RatingStars key={p.id} rating={p.rating} />)],
    ["Body Material", ...compareProducts.map((p) => p.material)],
    ["Pickups", ...compareProducts.map((p) => p.pickups)],
    ["Sound Profile", ...compareProducts.map((p) => p.sound)],
    ["Availability", ...compareProducts.map((p) => p.availability)],
    ["Warranty", ...compareProducts.map((p) => p.warranty)],
  ];

  return (
    <main className="page-shell section-space">
      <h1 className="text-5xl font-black md:text-6xl">Compare Instruments</h1>
      <p className="mt-6 max-w-3xl text-xl leading-8 text-muted">Analyze the finest electric guitars side-by-side to find the perfect tone for your soundscape.</p>
      {compareProducts.length < 2 ? (
        <section className="mt-14 rounded-xl border border-red-200 bg-white p-10">
          <h2 className="text-3xl font-black">Select at least 2 instruments</h2>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-muted">
            Use the Compare checkbox on product cards to add up to 3 instruments here.
          </p>
          {compareProducts.length ? (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {compareProducts.map((product) => (
                <article className="rounded-lg border border-stone-200 bg-[#eeeeee] p-5" key={product.id}>
                  <img className="h-40 w-full rounded bg-white object-cover" src={product.image} alt={product.name} />
                  <h3 className="mt-5 text-xl font-black">{product.name}</h3>
                  <button className="mt-4 font-bold text-brand" onClick={() => removeCompare(product.id)} type="button">Remove</button>
                </article>
              ))}
            </div>
          ) : null}
          <Button className="mt-8" to="/products/electric-guitars">Choose Products</Button>
        </section>
      ) : null}
      {compareProducts.length >= 2 ? (
      <div className="mt-14 overflow-x-auto rounded-xl border border-stone-200 bg-white shadow-lg">
        <div className="grid min-w-[950px] bg-[#eeeeee]" style={{ gridTemplateColumns: `240px repeat(${columnCount}, minmax(220px, 1fr))` }}>
          <div className="flex items-center px-8 text-sm font-black uppercase text-brand">Features</div>
          {compareProducts.map((product) => (
            <div className="relative border-l border-stone-200 p-8 text-center" key={product.id}>
              <button className="absolute right-5 top-5 grid h-8 w-8 place-items-center rounded-full bg-white" onClick={() => removeCompare(product.id)} type="button"><X className="h-4 w-4" /></button>
              <img className="mx-auto h-56 w-full max-w-[250px] rounded bg-white object-cover p-4" src={product.image} alt={product.name} />
              <h2 className="mt-7 text-2xl font-black">{product.name}</h2>
              <p className="mt-2 text-sm font-bold text-muted">{product.subtitle}</p>
            </div>
          ))}
          {!compareProducts.length ? <div className="border-l border-stone-200 p-8 text-center font-bold text-muted">No products selected</div> : null}
        </div>
        {rows.map((row) => (
          <div className="grid min-w-[950px] border-t border-stone-200" key={row[0]} style={{ gridTemplateColumns: `240px repeat(${columnCount}, minmax(220px, 1fr))` }}>
            {row.map((cell, index) => (
              <div className={`min-h-16 border-l border-stone-200 p-6 ${index === 0 ? "border-l-0 text-sm font-black uppercase text-muted" : "text-lg text-ink"}`} key={index}>
                {cell}
              </div>
            ))}
          </div>
        ))}
        <div className="grid min-w-[950px] border-t border-stone-200" style={{ gridTemplateColumns: `240px repeat(${columnCount}, minmax(220px, 1fr))` }}>
          <div />
          {compareProducts.map((product) => (
            <div className="border-l border-stone-200 p-6" key={product.id}>
              <Button className="w-full" onClick={() => handleAddToCart(product.id)}><ShoppingCart className="h-5 w-5" /> Add to Cart</Button>
            </div>
          ))}
        </div>
      </div>
      ) : null}
      <div className="mt-12 flex items-center justify-between rounded-lg bg-[#eeeeee] p-8">
        <div className="flex items-center gap-5">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-brand text-white"><HelpCircle className="h-8 w-8" /></span>
          <p className="text-lg text-muted"><strong className="block text-ink">Unsure which tone fits you?</strong> Our tone specialists are available for a free consultation.</p>
        </div>
        <Button variant="outline" to="/login">Book a Session</Button>
      </div>
    </main>
  );
}

export default Compare;
