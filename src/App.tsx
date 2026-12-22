
import { useEffect, useState } from "react";
import WalletPanel from "./components/WalletPanel";
import AdvertisePanel from "./components/AdvertisePanel";
import {
  Search,
  ShoppingCart,
  Menu,
  Sun,
  Moon,
  MapPin,
  ArrowRight,
  ShieldCheck,
  Store,
  Megaphone,
  Package,
  ChevronRight,
  Sparkles,
  Wallet
} from "lucide-react";

const categories = [
  { name: "Phones & Tablets", icon: "📱" },
  { name: "Electronics", icon: "💻" },
  { name: "Fashion", icon: "👗" },
  { name: "Home & Living", icon: "🏠" },
  { name: "Vehicles", icon: "🚗" },
  { name: "Property", icon: "🏡" },
  { name: "Beauty", icon: "✨" },
  { name: "Services", icon: "🛠️" }
];

const features = [
  {
    icon: ShieldCheck,
    title: "Safer connections",
    description: "Seller verification and smarter trust features."
  },
  {
    icon: Store,
    title: "Business growth",
    description: "Tools that help sellers reach more customers."
  },
  {
    icon: Megaphone,
    title: "Advertising made simple",
    description: "Promote your business with flexible ad campaigns."
  }
];

export default function App() {
  const [darkMode, setDarkMode] = useState(() => { try { return (localStorage.getItem("sunnet-theme") || "dark") === "dark"; } catch { return true; } });
  const [search, setSearch] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [walletOpen, setWalletOpen] = useState(false);
  const [advertiseOpen, setAdvertiseOpen] = useState(false);

  useEffect(() => {
    const theme = darkMode ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("sunnet-theme", theme); } catch {}
  }, [darkMode]);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("wallet") === "1") setWalletOpen(true);
  }, []);

  return (
    <div className={darkMode ? "app dark" : "app"}>
      <header className="topbar">
        <a className="brand" href="/">
          <span className="brand-s">S</span>
          <span>SUNNET</span>
        </a>

        <nav className={mobileMenu ? "nav open" : "nav"}>
          <a href="#marketplace">Marketplace</a>
          <a href="#categories">Categories</a>
          <a href="#business">For Business</a>
          <a href="#advertise">Advertise</a>
        </nav>

        <div className="header-actions">
          <button
            className="icon-button theme-button"
            onClick={() => setDarkMode(!darkMode)}
            aria-label="Toggle theme"
          >
            {darkMode ? <Sun size={19} /> : <Moon size={19} />}
          </button>

          <button className="wallet-nav-button" onClick={() => setWalletOpen(true)}><Wallet size={17} /> Wallet</button>

          <button className="cart-button" aria-label="Shopping cart">
            <ShoppingCart size={19} />
            <span>Cart</span>
          </button>

          <button className="login-button" onClick={() => setWalletOpen(true)}>Log in</button>

          <button
            className="icon-button menu-button"
            onClick={() => setMobileMenu(!mobileMenu)}
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-content">
            <div className="eyebrow">
              <Sparkles size={15} />
              <span>A smarter way to discover and grow</span>
            </div>

            <h1>
              Everything you need.
              <br />
              <span>All in one place.</span>
            </h1>

            <p>
              Discover products, connect with trusted sellers, grow your
              business and reach more people with SUNNET.
            </p>

            <div className="search-box">
              <Search size={21} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="What are you looking for today?"
              />
              <button onClick={() => {
                document.getElementById("marketplace")?.scrollIntoView({
                  behavior: "smooth"
                });
              }}>
                Search
              </button>
            </div>

            <div className="hero-meta">
              <span><ShieldCheck size={16} /> Trusted discovery</span>
              <span><MapPin size={16} /> Nigeria first</span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="visual-glow"></div>
            <div className="visual-card main-visual-card">
              <div className="visual-top">
                <span className="live-dot"></span>
                SUNNET MARKETPLACE
              </div>
              <div className="visual-art">🛍️</div>
              <h3>Discover more.</h3>
              <p>Shop, sell and grow without limits.</p>
              <div className="visual-tags">
                <span>Buy</span>
                <span>Sell</span>
                <span>Grow</span>
              </div>
            </div>
            <div className="floating-card floating-one">
              <ShieldCheck size={20} />
              <span>Trusted sellers</span>
            </div>
            <div className="floating-card floating-two">
              <Sparkles size={20} />
              <span>Smart discovery</span>
            </div>
          </div>
        </section>

        <section className="category-section" id="categories">
          <div className="section-heading">
            <div>
              <span className="section-kicker">EXPLORE SUNNET</span>
              <h2>Browse by category</h2>
              <p>Find what you need, faster.</p>
            </div>
            <a href="#marketplace" className="text-link">
              Explore all <ArrowRight size={17} />
            </a>
          </div>

          <div className="category-grid">
            {categories.map((category) => (
              <a
                href="#marketplace"
                className="category-card"
                key={category.name}
              >
                <span className="category-icon">{category.icon}</span>
                <span>{category.name}</span>
                <ChevronRight size={16} />
              </a>
            ))}
          </div>
        </section>

        <section className="marketplace-section" id="marketplace">
          <div className="section-heading">
            <div>
              <span className="section-kicker">THE MARKETPLACE</span>
              <h2>Discover on SUNNET</h2>
              <p>Explore products and opportunities in one place.</p>
            </div>
            <span className="coming-label">Marketplace foundation</span>
          </div>

          <div className="marketplace-empty">
            <div className="empty-icon"><Package size={32} /></div>
            <h3>Your next discovery starts here.</h3>
            <p>
              Product listings will appear here when the marketplace
              database is connected.
            </p>
          </div>
        </section>

        <section className="business-section" id="business">
          <div className="business-copy">
            <span className="section-kicker">BUILT FOR GROWTH</span>
            <h2>Your business deserves more visibility.</h2>
            <p>
              SUNNET brings sellers, advertisers and customers together
              with tools designed to help businesses grow.
            </p>
            <a href="#advertise" className="primary-link">
              Explore business tools <ArrowRight size={17} />
            </a>
          </div>

          <div className="feature-grid">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div className="feature-card" key={feature.title}>
                  <div className="feature-icon"><Icon size={23} /></div>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="advertise-section" id="advertise">
          <div>
            <span className="section-kicker">GROW YOUR REACH</span>
            <h2>Put your business in the spotlight.</h2>
            <p>
              Create advertising campaigns and connect with the right
              audience.
            </p>
          </div>
          <button type="button" className="advertise-button" onClick={() => setAdvertiseOpen(true)}>
            Get started <ArrowRight size={18} />
          </button>
        </section>
      </main>

      {walletOpen && <WalletPanel onClose={() => setWalletOpen(false)} />}
      {advertiseOpen && <AdvertisePanel onClose={() => setAdvertiseOpen(false)} onOpenWallet={() => { setAdvertiseOpen(false); setWalletOpen(true); }} />}

      <footer className="footer">
        <a className="brand" href="/">
          <span className="brand-s">S</span>
          <span>SUNNET</span>
        </a>
        <p>Buy. Sell. Advertise. Grow.</p>
        <span>© {new Date().getFullYear()} SUNNET. All rights reserved.</span>
      </footer>
    </div>
  );
}
