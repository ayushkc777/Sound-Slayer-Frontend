import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Button from "../components/common/Button";
import ProductCard from "../components/product/ProductCard";
import { useApp } from "../context/AppContext";
import { categorySlugMap, products } from "../data/products";

function ProductListing() {
  const { categorySlug } = useParams();
  const { compareIds, products: apiProducts, searchProducts } = useApp();
  const categoryName = categorySlug ? categorySlugMap[categorySlug] || "Electric Guitar" : "Electric Guitar";
  const [categoryProducts, setCategoryProducts] = useState([]);
  const [page, setPage] = useState(1);
  const pageSize = 4;
  const fallbackProducts = (apiProducts.length ? apiProducts : products).filter((product) => product.category === categoryName || product.category === `${categoryName}s`);
  const productList = categoryProducts.length ? categoryProducts : fallbackProducts;
  const totalPages = Math.max(1, Math.ceil(productList.length / pageSize));
  const visibleProducts = productList.slice((page - 1) * pageSize, page * pageSize);

  useEffect(() => {
    searchProducts({ category: categoryName, sort: "newest" })
      .then((items) => {
        setCategoryProducts(items);
        setPage(1);
      })
      .catch(() => setCategoryProducts([]));
  }, [categoryName, searchProducts]);

  return (
    <main className="page-shell section-space">
      <p className="mb-5 text-sm font-bold uppercase text-muted">Home <span className="mx-2">›</span> <span className="text-brand">{categoryName}</span></p>
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <h1 className="text-5xl font-black md:text-6xl">{categoryName}</h1>
          <p className="mt-6 max-w-3xl text-xl leading-8 text-muted">
            Discover precision-engineered {categoryName.toLowerCase()} gear selected for musicians, studios, and live performers in Nepal.
          </p>
        </div>
        <Button to="/compare" variant="outline">Compare Selected ({compareIds.length}/3)</Button>
      </div>

      {visibleProducts.length ? (
        <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {visibleProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <article className="mt-16 rounded-xl border border-stone-200 bg-white p-10">
          <h2 className="text-3xl font-black">No products found</h2>
          <p className="mt-3 text-muted">Try another category or search all instruments.</p>
          <Button className="mt-6" to="/search">Search Gear</Button>
        </article>
      )}

      <div className="mt-20 flex flex-col justify-between gap-6 border-t border-stone-200 pt-10 md:flex-row md:items-center">
        <p className="text-muted">Showing {productList.length ? (page - 1) * pageSize + 1 : 0} to {Math.min(page * pageSize, productList.length)} of {productList.length} instruments</p>
        <div className="flex items-center gap-3">
          <button className="grid h-10 w-10 place-items-center rounded-md border border-stone-200 bg-white" onClick={() => setPage((current) => Math.max(1, current - 1))} type="button"><ChevronLeft className="h-5 w-5" /></button>
          {Array.from({ length: totalPages }).map((_, index) => (
            <button className={`grid h-10 w-10 place-items-center rounded-md ${page === index + 1 ? "bg-brand font-bold text-white" : "border border-stone-200 bg-white"}`} key={index} onClick={() => setPage(index + 1)} type="button">{index + 1}</button>
          ))}
          <button className="grid h-10 w-10 place-items-center rounded-md border border-stone-200 bg-white" onClick={() => setPage((current) => Math.min(totalPages, current + 1))} type="button"><ChevronRight className="h-5 w-5" /></button>
        </div>
      </div>
    </main>
  );
}

export default ProductListing;
