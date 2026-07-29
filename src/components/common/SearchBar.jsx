import { Search } from "lucide-react";

function SearchBar({ placeholder = "Search gear...", className = "", value = "", onChange, onSubmit }) {
  return (
    <form className={`flex min-h-10 items-center gap-2 rounded-full bg-[#eeeeee] px-4 text-ink ${className}`} onSubmit={onSubmit}>
      <Search className="h-5 w-5 text-muted" aria-hidden="true" />
      <label className="sr-only" htmlFor="site-search">
        Search products
      </label>
      <input
        id="site-search"
        className="w-full bg-transparent text-sm outline-none placeholder:text-stone-500"
        onChange={onChange}
        type="search"
        placeholder={placeholder}
        value={value}
      />
    </form>
  );
}

export default SearchBar;
