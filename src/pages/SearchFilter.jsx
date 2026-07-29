import { ChevronDown, ChevronLeft, ChevronRight, ShoppingCart } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSearchParams } from "react-router-dom";
import Button from "../components/common/Button";
import SearchBar from "../components/common/SearchBar";
import PriceFormat from "../components/common/PriceFormat";
import { useApp } from "../context/AppContext";
import { categories, products } from "../data/products";

const filters = {
  categories,
  brands: ["Fender", "Gibson", "Ibanez", "Yamaha", "Taylor", "Roland", "PRS", "SoundSlayer"],
};

function CheckRow({ label, checked, onChange }) {
  return (
    <label className="flex items-center gap-3 text-lg">
      <input className="h-4 w-4 accent-brand" checked={checked} onChange={onChange} type="checkbox" />
      {label}
    </label>
  );
}

function SearchFilter() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { addToCart, compareIds, products: apiProducts, searchProducts, toggleCompare } = useApp();
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [selectedCategories, setSelectedCategories] = useState(searchParams.get("category") ? [searchParams.get("category")] : ["Electric Guitar"]);
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [availability, setAvailability] = useState("all");
  const [minRating, setMinRating] = useState("all");
  const [sort, setSort] = useState("newest");
  const [maxPrice, setMaxPrice] = useState(500000);
  const [results, setResults] = useState([]);
  const [page, setPage] = useState(1);
  const pageSize = 6;
  const productList = results.length || query || selectedBrands.length || availability !== "all" || sort
    ? results
    : apiProducts.length ? apiProducts : products;
  const totalPages = Math.max(1, Math.ceil(productList.length / pageSize));
  const visibleProducts = productList.slice((page - 1) * pageSize, page * pageSize);

  const searchPayload = useMemo(() => ({
    q: query,
    category: selectedCategories,
    brand: selectedBrands,
    availability: availability === "inStock" ? "In Stock" : availability === "preOrder" ? "Pre-Order" : availability === "out" ? "Out of Stock" : "all",
    maxPrice,
    minRating: minRating === "all" ? "" : minRating,
    sort,
  }), [availability, maxPrice, minRating, query, selectedBrands, selectedCategories, sort]);

  useEffect(() => {
    searchProducts(searchPayload)
      .then((items) => {
        setResults(items);
        setPage(1);
      })
      .catch(() => setResults([]));
  }, [searchPayload, searchProducts]);

  function toggleValue(value, currentValues, setter) {
    setter(currentValues.includes(value)
      ? currentValues.filter((item) => item !== value)
      : [...currentValues, value]);
  }

  async function handleAddToCart(product) {
    if (product.availability === "Out of Stock") return;
    await addToCart(product.id);
    navigate("/cart");
  }

  return (
    <main className="page-shell grid gap-10 py-14 lg:grid-cols-[280px_1fr]">
      <aside className="grid content-start gap-9">
        <div>
          <h2 className="mb-5 text-sm font-black uppercase tracking-wide text-muted">Categories</h2>
          <div className="grid gap-4">
            {filters.categories.map((item) => (
              <CheckRow
                checked={selectedCategories.includes(item)}
                key={item}
                label={item}
                onChange={() => toggleValue(item, selectedCategories, setSelectedCategories)}
              />
            ))}
          </div>
        </div>
        <div>
          <h2 className="mb-5 text-sm font-black uppercase tracking-wide text-muted">Price Range (NPR)</h2>
          <input className="w-full accent-brand" max="500000" min="10000" onChange={(event) => setMaxPrice(Number(event.target.value))} step="10000" type="range" value={maxPrice} />
          <div className="mt-4 flex justify-between text-sm font-bold text-muted">
            <span>Rs 10,000</span>
            <span>Rs {maxPrice.toLocaleString("en-IN")}</span>
          </div>
        </div>
        <div>
          <h2 className="mb-5 text-sm font-black uppercase tracking-wide text-muted">Brands</h2>
          <div className="grid gap-4">
            {filters.brands.map((item) => (
              <CheckRow
                checked={selectedBrands.includes(item)}
                key={item}
                label={item}
                onChange={() => toggleValue(item, selectedBrands, setSelectedBrands)}
              />
            ))}
          </div>
        </div>
        <div>
          <h2 className="mb-5 text-sm font-black uppercase tracking-wide text-muted">Availability</h2>
          <div className="grid gap-4 text-lg">
            <label><input className="mr-3 accent-brand" checked={availability === "all"} name="availability" onChange={() => setAvailability("all")} type="radio" /> All Items</label>
            <label><input className="mr-3 accent-brand" checked={availability === "inStock"} name="availability" onChange={() => setAvailability("inStock")} type="radio" /> In Stock</label>
            <label><input className="mr-3 accent-brand" checked={availability === "preOrder"} name="availability" onChange={() => setAvailability("preOrder")} type="radio" /> Pre-Order</label>
            <label><input className="mr-3 accent-brand" checked={availability === "out"} name="availability" onChange={() => setAvailability("out")} type="radio" /> Out of Stock</label>
          </div>
        </div>
        <div>
          <h2 className="mb-5 text-sm font-black uppercase tracking-wide text-muted">Rating</h2>
          <div className="grid gap-4 text-lg">
            {["all", "4", "4.5"].map((value) => (
              <label key={value}>
                <input className="mr-3 accent-brand" checked={minRating === value} name="rating" onChange={() => setMinRating(value)} type="radio" />
                {value === "all" ? "All Ratings" : `${value}+ Stars`}
              </label>
            ))}
          </div>
        </div>
      </aside>

      <section>
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <p className="mb-3 text-sm font-bold text-muted">Home / <span className="text-brand">Guitars</span></p>
            <h1 className="text-4xl font-black">Electric Guitars <span className="text-2xl font-normal text-muted">({productList.length} Results)</span></h1>
          </div>
          <div className="flex items-center gap-4">
            <SearchBar className="hidden w-64 md:flex" onChange={(event) => setQuery(event.target.value)} onSubmit={(event) => event.preventDefault()} placeholder="Search instruments..." value={query} />
            <span className="text-sm font-black uppercase text-muted">Sort By:</span>
            <label className="flex items-center gap-2 text-lg">
              <select className="bg-transparent outline-none" onChange={(event) => setSort(event.target.value)} value={sort}>
                <option value="popularity">Popularity</option>
                <option value="newest">Newest</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="highest-rated">Highest Rated</option>
              </select>
              <ChevronDown className="h-5 w-5" />
            </label>
            <Button to="/compare" variant="outline">Compare</Button>
          </div>
        </div>
        <div className="border-t border-stone-200 pt-8 grid gap-8 md:grid-cols-2 xl:grid-cols-3">
          {visibleProducts.map((product, index) => (
            <article className="rounded-lg border border-stone-200 bg-white p-7" key={`${product.id}-${index}`}>
              <Link className="relative block" to={`/products/${product.id}`}>
                <span className={`absolute left-0 top-0 rounded bg-sky-100 px-4 py-2 text-sm font-black uppercase ${product.availability === "Out of Stock" ? "bg-stone-200 text-muted" : "text-blue-700"}`}>
                  {index === 1 ? "Pre-Order" : product.availability}
                </span>
                <img className="h-64 w-full rounded-md object-cover" src={product.image} alt={product.name} />
              </Link>
              <p className="mt-8 text-sm font-black uppercase tracking-wide text-muted">{product.brand}</p>
              <h2 className="mt-5 min-h-[3.5rem] text-2xl">{product.name}</h2>
              <label className="mt-4 flex items-center gap-2 text-sm text-muted">
                <input checked={compareIds.includes(product.id)} className="h-4 w-4 accent-brand" onChange={() => toggleCompare(product.id)} type="checkbox" />
                Compare
              </label>
              <div className="mt-8 flex items-center justify-between">
                <PriceFormat amount={product.price} />
                <button className={`grid h-12 w-12 place-items-center rounded-full text-white ${product.availability === "Out of Stock" ? "bg-stone-300 text-muted" : "bg-brand"}`} onClick={() => handleAddToCart(product)} type="button">
                  <ShoppingCart className="h-6 w-6" />
                </button>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-20 flex justify-center gap-3">
          <button className="grid h-10 w-10 place-items-center rounded border bg-white" onClick={() => setPage((current) => Math.max(1, current - 1))} type="button"><ChevronLeft className="h-5 w-5" /></button>
          {Array.from({ length: totalPages }).map((_, index) => (
            <button className={`grid h-10 w-10 place-items-center rounded ${page === index + 1 ? "bg-brand font-bold text-white" : "border bg-white"}`} key={index} onClick={() => setPage(index + 1)} type="button">{index + 1}</button>
          ))}
          <button className="grid h-10 w-10 place-items-center rounded border bg-white" onClick={() => setPage((current) => Math.min(totalPages, current + 1))} type="button"><ChevronRight className="h-5 w-5" /></button>
        </div>
      </section>
    </main>
  );
}

export default SearchFilter;
