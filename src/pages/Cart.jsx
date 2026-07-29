import { ArrowRight, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import Button from "../components/common/Button";
import PriceFormat from "../components/common/PriceFormat";
import { useApp } from "../context/AppContext";
import { accessories } from "../data/products";
import { formatCurrency } from "../utils/formatCurrency";

function Cart() {
  const { applyPromo, cart, removeCartItem, updateCartItem, user } = useApp();
  const [promoCode, setPromoCode] = useState("");
  const [promoMessage, setPromoMessage] = useState("");
  const [promoTotals, setPromoTotals] = useState(null);
  const cartItems = cart.items;
  const subtotal = cart.subtotal;
  const shipping = 500;
  const discount = promoTotals?.discount || 0;

  async function handleApplyPromo() {
    setPromoMessage("");
    try {
      const data = await applyPromo(promoCode);
      setPromoTotals(data.totals);
      setPromoMessage(`${data.promo.code} applied.`);
    } catch (error) {
      setPromoTotals(null);
      setPromoMessage(error.message);
    }
  }

  return (
    <main className="page-shell section-space">
      <h1 className="text-6xl font-black">Your Rig</h1>
      <div className="mt-10 border-t border-stone-200 pt-12 grid gap-12 lg:grid-cols-[1fr_360px]">
        <section className="grid gap-8">
          {!cartItems.length ? (
            <article className="rounded-xl border border-stone-200 bg-white p-10">
              <h2 className="text-3xl font-black">Your cart is empty</h2>
              <p className="mt-3 text-muted">Add an instrument or move an item from your wishlist to continue checkout.</p>
              <Button className="mt-6" to="/products/electric-guitars">Shop Electric Guitars</Button>
            </article>
          ) : cartItems.map((item) => (
            <article className="grid gap-6 border border-stone-200 bg-white p-6 md:grid-cols-[180px_1fr_auto]" key={item.id}>
              <img className="h-44 w-full border border-stone-200 object-cover" src={item.image} alt={item.name} />
              <div>
                <h2 className="text-3xl font-black">{item.name}</h2>
                <p className="mt-2 text-lg text-muted">{item.finish || item.subtitle}</p>
                <span className={`mt-4 inline-block rounded px-3 py-1 text-sm font-bold ${item.availability === "Pre-Order" ? "bg-blue-100 text-blue-700" : "bg-green-100 text-green-700"}`}>{item.availability}</span>
                <div className="mt-8 inline-grid grid-cols-3 border border-stone-200 text-center">
                  <button className="h-10 w-12" onClick={() => updateCartItem(item.id, item.quantity - 1)} type="button">-</button>
                  <span className="grid h-10 w-12 place-items-center font-bold">{item.quantity}</span>
                  <button className="h-10 w-12" onClick={() => updateCartItem(item.id, item.quantity + 1)} type="button">+</button>
                </div>
              </div>
              <div className="flex flex-col items-end justify-between">
                <button onClick={() => removeCartItem(item.id)} type="button" aria-label={`Remove ${item.name}`}>
                  <Trash2 className="h-6 w-6 text-ink" />
                </button>
                <div className="text-right">
                  <p className="text-xs font-black uppercase text-muted">Price</p>
                  <PriceFormat amount={item.price} />
                </div>
              </div>
            </article>
          ))}
        </section>
        <aside className="rounded-xl border border-stone-200 bg-[#eeeeee] p-8">
          <h2 className="text-3xl font-black">Order Summary</h2>
          <div className="mt-6 grid gap-5 border-t border-stone-300 pt-6 text-lg">
            <div className="flex justify-between"><span className="text-muted">Subtotal ({cart.count} items)</span><strong>{formatCurrency(subtotal)}</strong></div>
            <div className="flex justify-between"><span className="text-muted">Shipping (Flat Rate)</span><strong>{formatCurrency(shipping)}</strong></div>
            {discount ? <div className="flex justify-between text-green-700"><span>Promo Discount</span><strong>-{formatCurrency(discount)}</strong></div> : null}
            <div className="flex justify-between"><span className="text-muted">Taxes</span><strong>Calculated at Checkout</strong></div>
          </div>
          <label className="mt-8 block text-sm font-black uppercase text-muted">Promo Code</label>
          <div className="mt-3 flex">
            <input className="min-h-12 min-w-0 flex-1 border border-stone-300 px-4" onChange={(event) => setPromoCode(event.target.value)} placeholder="Try SLAYER10" value={promoCode} />
            <button className="border border-stone-500 px-5 font-bold" onClick={handleApplyPromo} type="button">Apply</button>
          </div>
          {promoMessage ? <p className="mt-3 text-sm font-bold text-brand">{promoMessage}</p> : null}
          <div className="mt-8 flex items-center justify-between border-t border-stone-300 pt-8">
            <strong className="text-3xl">Grand<br />Total</strong>
            <span className="text-4xl text-brand">{formatCurrency(subtotal + shipping - discount)}</span>
          </div>
          {cartItems.length ? (
            <Button className="mt-8 w-full text-lg" state={{ from: "/checkout" }} to={user ? "/checkout" : "/login"}>Proceed to Checkout <ArrowRight className="h-5 w-5" /></Button>
          ) : (
            <button className="mt-8 inline-flex min-h-11 w-full cursor-not-allowed items-center justify-center gap-2 rounded-md bg-stone-300 px-6 text-lg font-bold text-muted" disabled type="button">
              Add items to checkout
            </button>
          )}
          <p className="mt-7 text-center text-sm font-bold text-muted">Accepted Payments</p>
          <div className="mt-4 flex justify-center gap-4 text-xs font-black">
            <span className="rounded bg-purple-500 px-3 py-2 text-white">KHALTI</span>
            <span className="rounded bg-green-500 px-3 py-2 text-white">ESEWA</span>
            <span className="rounded bg-red-400 px-3 py-2 text-white">VISA</span>
          </div>
        </aside>
      </div>

      <section className="mt-24">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <h2 className="text-3xl font-black">Complete Your Setup</h2>
            <p className="mt-3 text-lg text-muted">Essential accessories for your new instruments.</p>
          </div>
          <Link className="font-bold text-brand" to="/category/accessories">Shop Accessories →</Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {accessories.map((item) => (
            <article className="rounded-lg border border-stone-200 bg-white" key={item.name}>
              <img className="h-56 w-full object-cover" src={item.image} alt={item.name} />
              <div className="border-t border-stone-200 p-6">
                <h3 className="min-h-[3.5rem] text-xl">{item.name}</h3>
                <PriceFormat className="mt-4" amount={item.price} />
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

export default Cart;
