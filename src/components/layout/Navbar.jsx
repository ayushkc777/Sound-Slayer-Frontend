import { Heart, Menu, Search, ShoppingCart, UserRound } from "lucide-react";
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { navLinks } from "../../data/products";

function Navbar() {
  const navigate = useNavigate();
  const { cart, user } = useApp();
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  function handleSearch(event) {
    event.preventDefault();
    navigate(`/search${query ? `?q=${encodeURIComponent(query)}` : ""}`);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-stone-200 bg-white/95 backdrop-blur">
      <div className="page-shell flex min-h-[70px] items-center justify-between gap-5">
        <Link className="text-2xl font-black text-brand" to="/">
          SoundSlayer Nepal
        </Link>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary navigation">
          {navLinks.map((link) => (
            <NavLink
              className={({ isActive }) =>
                `pb-1 text-sm font-semibold transition ${
                  isActive ? "border-b-2 border-brand text-brand" : "text-ink hover:text-brand"
                }`
              }
              key={link.label}
              to={link.to}
            >
              {link.label}
            </NavLink>
          ))}
          {user?.role === "admin" ? (
            <NavLink className="pb-1 text-sm font-semibold text-brand transition hover:text-black" to="/admin">Admin</NavLink>
          ) : null}
        </nav>

        <div className="flex items-center gap-3">
          <form className="hidden min-h-10 w-56 items-center gap-2 rounded-full bg-[#eeeeee] px-4 xl:flex" onSubmit={handleSearch}>
            <Search className="h-5 w-5 text-muted" />
            <input className="w-full bg-transparent text-sm outline-none" onChange={(event) => setQuery(event.target.value)} placeholder="Search gear..." type="search" value={query} />
          </form>
          <Link className="text-brand transition hover:text-black" to="/wishlist" aria-label="Wishlist">
            <Heart className="h-6 w-6" />
          </Link>
          <Link className="relative text-brand transition hover:text-black" to="/cart" aria-label="Cart">
            <ShoppingCart className="h-6 w-6" />
            <span className="absolute -right-2 -top-2 grid h-5 w-5 place-items-center rounded-full bg-brand text-[10px] font-bold text-white">{cart.count}</span>
          </Link>
          <Link className="text-brand transition hover:text-black" to={user ? "/profile" : "/login"} aria-label={user ? `Account: ${user.name}` : "Account"}>
            <UserRound className="h-6 w-6" />
          </Link>
          <button className="lg:hidden" onClick={() => setMenuOpen((open) => !open)} type="button" aria-label="Open menu">
            <Menu className="h-6 w-6" />
          </button>
        </div>
      </div>
      {menuOpen ? (
        <nav className="page-shell grid gap-3 border-t border-stone-200 py-4 lg:hidden" aria-label="Mobile navigation">
          {navLinks.map((link) => (
            <NavLink className="py-2 font-semibold text-ink" key={link.label} onClick={() => setMenuOpen(false)} to={link.to}>
              {link.label}
            </NavLink>
          ))}
          {user?.role === "admin" ? <NavLink className="py-2 font-semibold text-brand" onClick={() => setMenuOpen(false)} to="/admin">Admin</NavLink> : null}
          <NavLink className="py-2 font-semibold text-ink" onClick={() => setMenuOpen(false)} to="/search">Search & Filter</NavLink>
        </nav>
      ) : null}
    </header>
  );
}

export default Navbar;
