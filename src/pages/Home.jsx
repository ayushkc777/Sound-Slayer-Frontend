import { RotateCcw, ShieldCheck, Star } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import Button from "../components/common/Button";
import ProductCard from "../components/product/ProductCard";
import { useApp } from "../context/AppContext";
import { collections, products } from "../data/products";

const trustItems = [
  { icon: ShieldCheck, label: "Secure Payment" },
  { icon: Star, label: "Genuine Warranty" },
  { icon: Star, label: "Verified Reviews" },
  { icon: RotateCcw, label: "Easy Returns" },
];

function Home() {
  const navigate = useNavigate();
  const { addToCart, products: apiProducts } = useApp();
  const featuredProducts = apiProducts.length ? apiProducts : products;

  async function handleBundle() {
    await addToCart("roland-fantom-06");
    await addToCart("ibanez-rg550-genesis");
    navigate("/cart");
  }

  return (
    <main>
      <section className="relative min-h-[680px] overflow-hidden bg-black text-white">
        <img className="absolute inset-0 h-full w-full object-cover object-center opacity-50" src="/assets/products/fender-strat.jpg" alt="Premium electric guitar showroom" />
        <div className="absolute inset-0 bg-black/45" />
        <div className="page-shell relative flex min-h-[680px] flex-col items-center justify-center text-center">
          <p className="mb-5 text-xs font-black uppercase tracking-[0.25em]">Est. 2024 - Kathmandu</p>
          <h1 className="max-w-4xl text-4xl font-black uppercase tracking-tight md:text-6xl">Your Sound, Your Story.</h1>
          <p className="mt-7 max-w-2xl text-lg leading-8 text-white/75">
            Discover Nepal's most exclusive collection of premium instruments. From classic Fender curves to cutting-edge Roland synthesis.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <Button to="/products/electric-guitars">Shop New Arrivals</Button>
            <Button to="/search" variant="outline" className="border-white text-white hover:border-brand">Explore Collections</Button>
          </div>
        </div>
      </section>

      <section className="bg-[#eeeeee] py-9">
        <div className="page-shell grid grid-cols-2 gap-5 md:grid-cols-4">
          {trustItems.map((item) => {
            const Icon = item.icon;
            return (
              <div className="grid place-items-center gap-3 text-center text-xs font-bold text-muted" key={item.label}>
                <Icon className="h-7 w-7 text-brand" />
                <span>{item.label}</span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="page-shell section-space">
        <h2 className="red-underline text-2xl font-black uppercase">The Collections</h2>
        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <Link className="relative block min-h-[520px] overflow-hidden rounded-lg bg-black" to="/category/electric-guitar">
            <img className="h-full w-full object-cover opacity-70" src={collections[0].image} alt={collections[0].title} />
            <div className="absolute inset-x-0 bottom-0 p-8 text-white">
              <h3 className="text-2xl font-black">{collections[0].title}</h3>
              <p className="text-white/70">{collections[0].subtitle}</p>
            </div>
          </Link>
          <div className="grid gap-6">
            {collections.slice(1).map((collection, index) => {
              const to = collection.title === "Keyboards" ? "/category/keyboard" : collection.title === "Drums" ? "/category/drums" : "/category/studio";
              return (
                <Link className={`${index === 0 ? "min-h-[250px]" : "min-h-[210px]"} relative block overflow-hidden rounded-lg bg-black`} key={collection.title} to={to}>
                  <img className="h-full w-full object-cover opacity-70" src={collection.image} alt={collection.title} />
                  <h3 className="absolute bottom-8 left-8 text-xl font-semibold text-white">{collection.title}</h3>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="page-shell section-space">
        <div className="mb-12 flex items-end justify-between">
          <h2 className="text-2xl font-black uppercase">Top Rated Items</h2>
          <Link className="font-semibold text-brand" to="/products/electric-guitars">View All Products</Link>
        </div>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {featuredProducts.slice(0, 4).map((product) => (
            <ProductCard compact key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="page-shell grid gap-6 py-16 md:grid-cols-2">
        <div className="rounded-xl bg-brand p-12 text-white">
          <p className="text-xs font-black uppercase tracking-wide">Limited Time Offer</p>
          <h2 className="mt-6 max-w-sm text-3xl font-black">Studio Setup Upgrade: Save up to 15%</h2>
          <p className="mt-5 max-w-md text-white/80">Bundle your studio monitors and audio interface for exclusive savings this month.</p>
          <Button className="mt-8 bg-white text-brand hover:bg-stone-100" onClick={handleBundle}>Shop Bundle</Button>
        </div>
        <div className="rounded-xl bg-ink p-12 text-white">
          <p className="text-xs font-black uppercase tracking-wide text-white/60">Join The Club</p>
          <h2 className="mt-6 max-w-sm text-3xl font-black">Expert Sound Consultations</h2>
          <p className="mt-5 max-w-md text-white/75">Unsure which gear fits your sound? Talk to our professional musicians today.</p>
          <Button className="mt-8 border-white text-white hover:bg-white hover:text-ink" to="/compare" variant="outline">Book a Session</Button>
        </div>
      </section>
    </main>
  );
}

export default Home;
