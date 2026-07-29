import { Mail, MapPin, Play, Share2, Users } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../../context/AppContext";

function Footer() {
  const { subscribeNewsletter } = useApp();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubscribe(event) {
    event.preventDefault();
    setMessage("");
    try {
      const data = await subscribeNewsletter(email);
      setMessage(data.message);
      setEmail("");
    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <footer className="mt-20 bg-[#eeeeee]">
      <div className="page-shell grid gap-12 py-16 md:grid-cols-4">
        <div>
          <h2 className="text-2xl font-black text-brand">SoundSlayer Nepal</h2>
          <p className="mt-6 max-w-xs leading-7 text-muted">
            Nepal's premium destination for professional musical instruments and studio gear.
          </p>
          <div className="mt-7 flex gap-3">
            {[
              { Icon: Share2, href: "mailto:support@soundslayernepal.com", label: "Email Support" },
              { Icon: Play, href: "https://maps.google.com/?q=Lazimpat%20Kathmandu%20Nepal", label: "Visit Store" },
              { Icon: Users, href: "tel:+977-1-4XXXXX", label: "Call Support" },
            ].map((item) => {
              const Icon = item.Icon;
              return (
                <a className="grid h-10 w-10 place-items-center rounded-md bg-white text-ink transition hover:text-brand" href={item.href} key={item.label} rel="noreferrer" target="_blank" aria-label={item.label}>
                  <Icon className="h-5 w-5" />
                </a>
              );
            })}
          </div>
        </div>

        <div>
          <h3 className="mb-5 text-sm font-black uppercase tracking-wide text-ink">Customer Care</h3>
          <ul className="grid gap-3 text-muted">
            <li><Link className="transition hover:text-brand" to="/products/electric-guitars">Warranty Info</Link></li>
            <li><Link className="transition hover:text-brand" to="/orders">Customer Service</Link></li>
            <li><Link className="transition hover:text-brand" to="/search">Shipping Policy</Link></li>
            <li><Link className="transition hover:text-brand" to="/profile">Privacy Policy</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-5 text-sm font-black uppercase tracking-wide text-ink">Company</h3>
          <ul className="grid gap-3 text-muted">
            <li><Link className="transition hover:text-brand" to="/">About Us</Link></li>
            <li><a className="transition hover:text-brand" href="mailto:support@soundslayernepal.com">Contact Us</a></li>
            <li><Link className="transition hover:text-brand" to="/search">Store Locator</Link></li>
            <li className="flex items-center gap-2"><MapPin className="h-4 w-4 text-brand" /> Lazimpat, Kathmandu</li>
          </ul>
        </div>

        <div>
          <h3 className="mb-5 text-sm font-black uppercase tracking-wide text-ink">Newsletter</h3>
          <p className="mb-4 leading-6 text-muted">Get updates on new gear and exclusive offers.</p>
          <form className="flex" onSubmit={handleSubscribe}>
            <input className="min-h-11 min-w-0 flex-1 rounded-l-md border border-stone-300 px-4 outline-none focus:border-brand" onChange={(event) => setEmail(event.target.value)} placeholder="Email Address" required type="email" value={email} />
            <button className="grid min-h-11 w-14 place-items-center rounded-r-md bg-brand text-white" type="submit">
              <Mail className="h-5 w-5" />
            </button>
          </form>
          {message ? <p className="mt-3 text-sm font-bold text-brand">{message}</p> : null}
          <div className="mt-7 flex gap-4 text-sm font-bold text-muted">
            <span>KHALTI</span>
            <span>ESEWA</span>
            <span>VISA</span>
          </div>
        </div>
      </div>
      <div className="page-shell border-t border-stone-300 py-8 text-center text-sm text-muted">
        © 2024 SoundSlayer Nepal. All Rights Reserved.
      </div>
    </footer>
  );
}

export default Footer;
