import { GitCompare, Heart, PlayCircle, ShieldCheck, Truck } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Button from "../components/common/Button";
import PriceFormat from "../components/common/PriceFormat";
import RatingStars from "../components/common/RatingStars";
import ProductCard from "../components/product/ProductCard";
import { useApp } from "../context/AppContext";
import { products } from "../data/products";

function ProductDetails() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { addToCart, addToWishlist, compareIds, getReviews, products: apiProducts, toggleCompare } = useApp();
  const productList = apiProducts.length ? apiProducts : products;
  const product = productList.find((item) => item.id === productId) ?? productList[1];
  const [selectedImage, setSelectedImage] = useState(product.image);
  const [reviews, setReviews] = useState([]);
  const isCompared = compareIds.includes(product.id);

  useEffect(() => {
    setSelectedImage(product.image);
    getReviews(product.id).then(setReviews).catch(() => setReviews([]));
  }, [getReviews, product.id, product.image]);

  async function handleAddToCart() {
    try {
      await addToCart(product.id);
      navigate("/cart");
    } catch (error) {
      window.alert(error.message || "Unable to add this item to your cart right now.");
    }
  }

  async function handleWishlist() {
    try {
      await addToWishlist(product.id);
      navigate("/wishlist");
    } catch (error) {
      window.alert(error.message || "Unable to save this item to your wishlist right now.");
    }
  }

  function scrollToSection(sectionId) {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <main className="page-shell py-10">
      <p className="mb-8 text-sm text-muted">
        <Link className="hover:text-brand" to="/">Home</Link> › <Link className="hover:text-brand" to="/category/electric-guitar">Electric Guitars</Link> › <span className="font-bold text-ink">{product.name}</span>
      </p>
      <section className="grid gap-12 lg:grid-cols-[0.55fr_0.45fr]">
        <div className="grid gap-5 md:grid-cols-[80px_1fr]">
          <div className="hidden gap-4 md:grid content-start">
            {(product.gallery ?? [product.image]).map((image) => (
              <button className={`rounded border bg-white p-2 ${selectedImage === image ? "border-brand" : "border-stone-300"}`} onClick={() => setSelectedImage(image)} type="button" key={image}>
                <img className="h-16 w-full object-cover" src={image} alt="" />
              </button>
            ))}
          </div>
          <div className="rounded-lg bg-white p-10">
            <img className="mx-auto h-[520px] object-contain" src={selectedImage} alt={product.name} />
          </div>
        </div>
        <aside>
          <span className="rounded bg-red-50 px-3 py-2 text-xs font-black uppercase text-brand">{product.badge}</span>
          <h1 className="mt-5 text-5xl font-black leading-tight">{product.name}</h1>
          <p className="mt-3 text-muted">The 60s Burst that inspired a generation of guitar legends.</p>
          <RatingStars className="mt-5" rating={product.rating} reviews={product.reviews} />
          <div className="mt-8 rounded-lg bg-[#eeeeee] p-8">
            <p className="text-xs font-black uppercase text-muted">Our Price</p>
            <PriceFormat className="mt-2" amount={product.price} />
            <p className="mt-3 text-sm font-bold text-green-600">• {product.availability}</p>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <Button onClick={handleAddToCart}>Add to Cart</Button>
            <Button onClick={handleAddToCart} variant="dark">Buy Now</Button>
            <Button className="sm:col-span-2" onClick={handleWishlist} variant="light"><Heart className="h-4 w-4" /> Add to Wishlist</Button>
            <Button className="sm:col-span-2" onClick={() => toggleCompare(product.id)} variant="outline"><GitCompare className="h-4 w-4" /> {isCompared ? "Remove from Compare" : "Add to Compare"}</Button>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="flex items-start gap-3 text-sm"><Truck className="mt-1 h-5 w-5 text-brand" /><span><strong>Fast Delivery</strong><br />Est. 2-3 business days in Kathmandu</span></div>
            <div className="flex items-start gap-3 text-sm"><ShieldCheck className="mt-1 h-5 w-5 text-brand" /><span><strong>Official Warranty</strong><br />1 year manufacturer warranty</span></div>
          </div>
        </aside>
      </section>

      <section className="mt-24 border-t border-stone-200 pt-10">
        <div className="mb-10 flex gap-8 border-b border-stone-200 text-sm font-bold">
          {[
            ["Specifications", "specifications"],
            ["Sound Demos", "sound-demos"],
            ["FAQ", "faq"],
            ["Reviews", "reviews"],
          ].map(([tab, sectionId], index) => (
            <button className={`pb-4 ${index === 0 ? "border-b-2 border-brand text-brand" : "text-muted hover:text-brand"}`} key={tab} onClick={() => scrollToSection(sectionId)} type="button">{tab}</button>
          ))}
        </div>
        <div className="grid gap-12 lg:grid-cols-2 lg:items-start" id="specifications">
          <div>
            <h2 className="text-2xl font-black">Crafted for Excellence</h2>
            <p className="mt-5 leading-7 text-muted">The new Les Paul Standard returns to the classic design that made it relevant, played and loved.</p>
            <dl className="mt-8 grid gap-5 text-sm">
              {[
                ["Body Material", product.material],
                ["Top Material", "AA Figured Maple"],
                ["Neck Profile", "SlimTaper"],
                ["Pickups", product.pickups],
                ["Case", "Hard Shell Case Included"],
              ].map(([label, value]) => (
                <div className="flex justify-between border-b border-stone-200 pb-4" key={label}>
                  <dt className="font-bold">{label}</dt>
                  <dd className="text-muted">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <img className="rounded-xl object-cover" src={product.gallery?.[1] ?? product.image} alt="Guitar detail close up" />
        </div>
      </section>

      <section className="mt-24" id="sound-demos">
        <h2 className="text-2xl font-black">Experience the Tone</h2>
        <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className="relative overflow-hidden rounded-xl bg-black">
            <img className="h-80 w-full object-cover opacity-75" src="/assets/editorial/hero-guitar-stage.jpg" alt="Clean blues demo" />
            <PlayCircle className="absolute left-1/2 top-1/2 h-14 w-14 -translate-x-1/2 -translate-y-1/2 text-white" />
            <p className="absolute bottom-5 left-5 font-bold text-white">Clean Blues Demo</p>
          </div>
          <div className="grid gap-6">
            {["High Gain Rock", "Classic Jazz Tones"].map((title, index) => (
              <div className="relative overflow-hidden rounded-xl bg-black" key={title}>
                <img className="h-36 w-full object-cover opacity-75" src={index === 0 ? "/assets/collections/studio-console.jpg" : "/assets/products/amp-guitar-floor.jpg"} alt={title} />
                <PlayCircle className="absolute left-1/2 top-1/2 h-9 w-9 -translate-x-1/2 -translate-y-1/2 text-white" />
                <p className="absolute bottom-4 left-4 text-sm font-bold text-white">{title}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-24 rounded-xl bg-[#eeeeee] p-10" id="faq">
        <h2 className="text-center text-2xl font-black">Frequently Asked Questions</h2>
        <div className="mx-auto mt-8 grid max-w-3xl gap-4">
          {["Is this an original Gibson guitar?", "Do you provide setup and intonation services?", "What is the return policy?"].map((q) => (
            <details className="rounded-md bg-white p-5" key={q}>
              <summary className="font-bold">{q}</summary>
              <p className="mt-3 text-muted">Yes, SoundSlayer Nepal provides verified products, setup support, and clear return policy information.</p>
            </details>
          ))}
        </div>
      </section>

      <section className="mt-24" id="reviews">
        <div className="flex justify-between gap-6">
          <div>
            <h2 className="text-2xl font-black">Customer Reviews</h2>
            <div className="mt-3 flex items-center gap-4"><strong className="text-4xl text-brand">{product.rating}</strong><RatingStars rating={product.rating} reviews={product.reviews} /></div>
          </div>
          <Button to="/write-review" variant="light">Write After Delivery</Button>
        </div>
        <div className="mt-8 grid gap-5">
          {(reviews.length ? reviews : [
            { id: "sample-1", rating: 5, comment: "Finally got my hands on this beast. The tone is exactly what I was looking for and the setup by SoundSlayer was perfect.", author: "Rohan K." },
            { id: "sample-2", rating: 5, comment: "The finish is more stunning in person. Highly recommended for serious musicians in Nepal.", author: "Anisha M." },
          ]).map((review) => (
            <article className="rounded-lg border border-stone-200 bg-white p-6" key={review.id}>
              <strong>{review.author || "Verified Customer"}</strong>
              <RatingStars className="mt-2" rating={review.rating} />
              <p className="mt-4 text-muted">{review.comment}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-24">
        <h2 className="text-2xl font-black">You May Also Like</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.slice(0, 4).map((item) => <ProductCard compact key={item.id} product={item} />)}
        </div>
      </section>
    </main>
  );
}

export default ProductDetails;
