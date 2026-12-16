import React, {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createClient } from "@supabase/supabase-js";
import {
  BrowserRouter,
  NavLink,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import "./app.css";

// ==========================================
// VEHICLE COLLECTION
// ==========================================

const DEFAULT_VEHICLES = [
  {
    id: 1,
    name: "Lamborghini Revuelto",
    category: "Cars",
    type: "SUPERCAR",
    year: "2025",
    power: "1001 HP",
    speed: "350 KM/H",
    price: "$608,000",
    image:
      "https://images.unsplash.com/photo-1544829099-b9a0c07fad1a?auto=format&fit=crop&w=1400&q=90",
    tag: "EXCLUSIVE",
    description: "Italian engineering. Unmatched performance.",
  },
  {
    id: 2,
    name: "McLaren 750S",
    category: "Cars",
    type: "SUPERCAR",
    year: "2025",
    power: "740 HP",
    speed: "332 KM/H",
    price: "$324,000",
    image:
      "https://images.unsplash.com/photo-1621135802920-133df287f89c?auto=format&fit=crop&w=1400&q=90",
    tag: "BEST SELLER",
    description: "Pure adrenaline engineered for the road.",
  },
  {
    id: 3,
    name: "Porsche 911 GT3 RS",
    category: "Cars",
    type: "SPORTS CAR",
    year: "2025",
    power: "518 HP",
    speed: "296 KM/H",
    price: "$241,000",
    image:
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1400&q=90",
    tag: "TRACK EDITION",
    description: "Track performance meets road perfection.",
  },
  {
    id: 4,
    name: "Ferrari SF90 Stradale",
    category: "Cars",
    type: "HYBRID SUPERCAR",
    year: "2024",
    power: "986 HP",
    speed: "340 KM/H",
    price: "$525,000",
    image:
      "https://images.unsplash.com/photo-1592198084033-aade902d1aae?auto=format&fit=crop&w=1400&q=90",
    tag: "LIMITED",
    description: "The future of Italian supercar performance.",
  },
  {
    id: 5,
    name: "Kawasaki Ninja H2R",
    category: "Bikes",
    type: "HYPERSPORT",
    year: "2025",
    power: "310 HP",
    speed: "400 KM/H",
    price: "$58,000",
    image:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRb5T_3MmoGd33ttUlz4IQc0iHiKCIeqUBlOupW7KXJ6A&s=10",
    tag: "HYPERSPORT",
    description: "Supercharged engineering without compromise.",
  },
  {
    id: 6,
    name: "Ducati Panigale V4",
    category: "Bikes",
    type: "SUPERBIKE",
    year: "2025",
    power: "216 HP",
    speed: "300 KM/H",
    price: "$30,000",
    image:
      "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=1400&q=90",
    tag: "RACING DNA",
    description: "Italian racing heritage in every detail.",
  },
  {
    id: 7,
    name: "BMW S1000RR",
    category: "Bikes",
    type: "SUPERBIKE",
    year: "2025",
    power: "205 HP",
    speed: "303 KM/H",
    price: "$18,000",
    image:
      "https://images.unsplash.com/photo-1609630875171-b1321377ee65?auto=format&fit=crop&w=1400&q=90",
    tag: "PERFORMANCE",
    description: "Precision, technology and speed combined.",
  },
  {
    id: 8,
    name: "Yamaha YZF-R1",
    category: "Bikes",
    type: "SUPERSPORT",
    year: "2024",
    power: "200 HP",
    speed: "299 KM/H",
    price: "$18,500",
    image:
      "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1400&q=90",
    tag: "RACE INSPIRED",
    description: "Born on the track. Built for performance.",
  },
];

const VEHICLES_STORAGE_KEY = "trs_vehicle_collection_v1";
const ADMIN_SESSION_KEY = "trs_admin_session";
const CART_STORAGE_KEY = "trs_pending_cart_item";

const navItems = [
  { label: "HOME", to: "/" },
  { label: "COLLECTION", to: "/collection" },
  { label: "CARS", to: "/cars" },
  { label: "BIKES", to: "/bikes" },
  { label: "EXPERIENCE", to: "/experience" },
  { label: "ABOUT", to: "/about" },
  { label: "CONTACT", to: "/contact" },
];

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

const supabase =
  SUPABASE_URL && SUPABASE_ANON_KEY
    ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

// ==========================================
// PRICE HELPERS
// ==========================================

function getNumericPrice(price) {
  if (typeof price === "number") {
    return Number.isFinite(price) ? price : 0;
  }

  const numericPrice = Number(
    String(price || "").replace(/[^0-9.-]/g, "")
  );

  return Number.isFinite(numericPrice) ? numericPrice : 0;
}

function formatPrice(price) {
  return `$${getNumericPrice(price).toLocaleString("en-US", {
    maximumFractionDigits: 2,
  })}`;
}

// ==========================================
// LOCAL STORAGE
// ==========================================

function readSavedVehicles() {
  try {
    const saved = localStorage.getItem(VEHICLES_STORAGE_KEY);

    if (!saved) return DEFAULT_VEHICLES;

    const parsed = JSON.parse(saved);

    return Array.isArray(parsed) ? parsed : DEFAULT_VEHICLES;
  } catch {
    return DEFAULT_VEHICLES;
  }
}

// ==========================================
// SCROLL MANAGER
// ==========================================

function ScrollManager() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  return null;
}

// ==========================================
 // CUSTOMER DISPLAY NAME
// ==========================================

function getCustomerDisplayName(user) {
  const metadata = user?.user_metadata || {};
  const fullName =
    metadata.full_name ||
    metadata.name ||
    metadata.display_name ||
    "";

  if (String(fullName).trim()) {
    return String(fullName).trim();
  }

  const emailName = String(user?.email || "").split("@")[0];
  if (!emailName) return "MY ACCOUNT";

  return emailName
    .replace(/[._-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

// ==========================================
// NAVBAR
// ==========================================

function Navbar({ user, cartCount, onLogout }) {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountBubbleOpen, setAccountBubbleOpen] = useState(false);
  const [profileDetailsOpen, setProfileDetailsOpen] = useState(false);
  const navRef = useRef(null);
  const linkRefs = useRef({});

  const [indicator, setIndicator] = useState({
    left: 0,
    width: 0,
    visible: false,
  });

  const activeItem =
    navItems.find((item) =>
      item.to === "/"
        ? location.pathname === "/"
        : location.pathname.startsWith(item.to)
    ) || navItems[0];

  const updateIndicator = () => {
    const nav = navRef.current;
    const link = linkRefs.current[activeItem.to];

    if (!nav || !link) return;

    const navRect = nav.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();

    setIndicator({
      left: linkRect.left - navRect.left,
      width: linkRect.width,
      visible: true,
    });
  };

  useLayoutEffect(() => {
    updateIndicator();

    window.addEventListener("resize", updateIndicator);

    return () => {
      window.removeEventListener("resize", updateIndicator);
    };
  }, [location.pathname]);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  return (
    <header className="site-header">
      <div className="header-light-sweep" />
      <div className="header-top-line" />

      <nav className="navbar-shell">
        <NavLink
          to="/admin"
          className="brand"
          aria-label="Open Admin Panel"
        >
          <span className="brand-mark">
            T<span>R</span>
          </span>

          <span className="brand-copy">
            <strong>
              TALHA <em>ROYAL SPORTS</em>
            </strong>
            <small>PREMIUM AUTOMOTIVE EXPERIENCE</small>
          </span>
        </NavLink>

        <div
          className={`nav-links ${menuOpen ? "nav-links-open" : ""}`}
          ref={navRef}
        >
          <span
            className={`nav-active-indicator ${
              indicator.visible ? "indicator-visible" : ""
            }`}
            style={{
              transform: `translateX(${indicator.left}px)`,
              width: indicator.width,
            }}
          />

          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              ref={(node) => {
                linkRefs.current[item.to] = node;
              }}
              className={({ isActive }) =>
                `nav-link ${isActive ? "nav-link-active" : ""}`
              }
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
        </div>

        <div className="header-account-actions">
          <NavLink
            to="/cart"
            className="header-icon-link bubble-action"
            aria-label="Shopping cart"
          >
            <span className="header-icon">🛒</span>
            <span>CART</span>
            <b>{cartCount}</b>
          </NavLink>

          {user ? (
            <div className="header-account-wrap">
              <button
                type="button"
                className="header-login-link header-user-link bubble-action"
                title="Open your account menu"
                aria-expanded={accountBubbleOpen}
                onClick={() => {
                  setAccountBubbleOpen((open) => !open);
                  setProfileDetailsOpen(false);
                }}
              >
                <span className="account-live-dot" />
                <span className="account-button-label">
                  {getCustomerDisplayName(user)}
                </span>
                <span className="account-button-caret">
                  {accountBubbleOpen ? "×" : "⌄"}
                </span>
              </button>
              {accountBubbleOpen && (
                <>
                  <button
                    type="button"
                    className="account-drawer-backdrop"
                    aria-label="Close account menu"
                    onClick={() => setAccountBubbleOpen(false)}
                  />
                  <aside className="account-bubble-drawer" aria-label="Account menu">
                    <div className="account-drawer-top">
                      <span className="account-mini-eyebrow">ROYAL MEMBER</span>
                      <button
                        type="button"
                        className="account-drawer-close"
                        aria-label="Close menu"
                        onClick={() => setAccountBubbleOpen(false)}
                      >
                        ×
                      </button>
                    </div>
                    <div className="account-drawer-profile">
                      <span className="account-drawer-avatar">
                        {getCustomerDisplayName(user).slice(0, 1).toUpperCase()}
                      </span>
                      <div>
                        <strong>{getCustomerDisplayName(user)}</strong>
                        <small>{user.email}</small>
                      </div>
                    </div>
                    <div className="account-drawer-bubbles">
                      <button
                        type="button"
                        className="account-menu-bubble account-profile-bubble"
                        aria-expanded={profileDetailsOpen}
                        onClick={() => setProfileDetailsOpen((open) => !open)}
                      >
                        <span className="account-menu-bubble-icon">👤</span>
                        <span>
                          <strong>MY ACCOUNT</strong>
                          <small>{profileDetailsOpen ? "Hide profile details" : "View your profile details"}</small>
                        </span>
                        <span className="account-menu-arrow">{profileDetailsOpen ? "−" : "+"}</span>
                      </button>
                      {profileDetailsOpen && (
                        <div className="account-profile-details">
                          <span>FULL NAME<strong>{getCustomerDisplayName(user)}</strong></span>
                          <span>EMAIL ADDRESS<strong>{user.email}</strong></span>
                          <span>ACCOUNT STATUS<strong className="account-profile-active">ACTIVE</strong></span>
                        </div>
                      )}
                      <NavLink
                        to="/cart"
                        className="account-menu-bubble"
                        onClick={() => setAccountBubbleOpen(false)}
                      >
                        <span className="account-menu-bubble-icon">🛒</span>
                        <span>
                          <strong>MY CART</strong>
                          <small>{cartCount} item{cartCount === 1 ? "" : "s"} in your cart</small>
                        </span>
                        <span className="account-menu-arrow">↗</span>
                      </NavLink>
                      <button
                        type="button"
                        className="account-menu-bubble account-menu-logout"
                        onClick={() => {
                          setAccountBubbleOpen(false);
                          onLogout?.();
                        }}
                      >
                        <span className="account-menu-bubble-icon">⇥</span>
                        <span>
                          <strong>LOG OUT</strong>
                          <small>Sign out of your account</small>
                        </span>
                        <span className="account-menu-arrow">↗</span>
                      </button>
                    </div>
                    <div className="account-drawer-footer">
                      TALHA ROYAL SPORTS <span>•</span> PREMIUM MEMBER
                    </div>
                  </aside>
                </>
              )}
            </div>
          ) : (
            <NavLink to="/login" className="header-login-link">LOGIN</NavLink>
          )}

          <NavLink to="/contact" className="header-cta">
            LET'S TALK <span />
          </NavLink>
        </div>

        <button
          type="button"
          className={`menu-toggle ${
            menuOpen ? "menu-toggle-open" : ""
          }`}
          onClick={() => setMenuOpen((open) => !open)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          <span />
          <span />
        </button>
      </nav>
    </header>
  );
}

// ==========================================
// GLOBAL TOAST NOTIFICATION
// ==========================================

function ToastNotification({ notification, onClose }) {
  useEffect(() => {
    if (!notification) return;

    const timer = window.setTimeout(() => {
      onClose();
    }, 4000);

    return () => {
      window.clearTimeout(timer);
    };
  }, [notification?.id]);

  if (!notification) return null;

  const colors = {
    success: "#22c55e",
    error: "#ef4444",
    info: "#a78bfa",
    warning: "#f59e0b",
  };

  const icons = {
    success: "✓",
    error: "✕",
    info: "i",
    warning: "!",
  };

  const color = colors[notification.type] || colors.info;

  return (
    <div
      role={notification.type === "error" ? "alert" : "status"}
      style={{
        position: "fixed",
        top: "25px",
        right: "25px",
        zIndex: 999999,
        width: "min(390px, calc(100vw - 30px))",
        padding: "17px",
        display: "flex",
        alignItems: "center",
        gap: "13px",
        background: "#17131f",
        border: `1px solid ${color}66`,
        borderLeft: `4px solid ${color}`,
        borderRadius: "10px",
        boxShadow: "0 15px 50px #0009",
        color: "#fff",
        animation: "trsToastIn .35s ease",
      }}
    >
      <div
        style={{
          width: "36px",
          height: "36px",
          flexShrink: 0,
          display: "grid",
          placeItems: "center",
          borderRadius: "50%",
          background: `${color}20`,
          color,
          fontSize: "19px",
          fontWeight: 900,
        }}
      >
        {icons[notification.type] || "i"}
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <strong
          style={{
            display: "block",
            fontSize: "12px",
            letterSpacing: ".5px",
            marginBottom: "5px",
          }}
        >
          {notification.title}
        </strong>

        <p
          style={{
            margin: 0,
            color: "#c5bdce",
            fontSize: "11px",
            lineHeight: 1.6,
            overflowWrap: "anywhere",
          }}
        >
          {notification.message}
        </p>
      </div>

      <button
        type="button"
        onClick={onClose}
        aria-label="Close notification"
        style={{
          border: 0,
          background: "transparent",
          color: "#aaa",
          fontSize: "20px",
          cursor: "pointer",
        }}
      >
        ×
      </button>

      <style>{`
        @keyframes trsToastIn {
          from {
            opacity: 0;
            transform: translateX(35px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
      `}</style>
    </div>
  );
}

// ==========================================
// COMMON COMPONENTS
// ==========================================

function SectionEyebrow({ children }) {
  return (
    <div className="eyebrow">
      <i />
      {children}
    </div>
  );
}

function PageIntro({ eyebrow, title, description }) {
  return (
    <div className="page-intro">
      <SectionEyebrow>{eyebrow}</SectionEyebrow>
      <h1>{title}</h1>
      {description && <p>{description}</p>}
    </div>
  );
}

// ==========================================
// VEHICLE CARD
// ==========================================

function VehicleCard({ vehicle, index, onSelect, onAddToCart }) {
  return (
    <article
      className="vehicle-card"
      style={{ "--delay": `${index * 75}ms` }}
    >
      <button
        type="button"
        className="vehicle-image-button"
        onClick={() => onSelect(vehicle)}
        aria-label={`View ${vehicle.name}`}
      >
        <img
          src={vehicle.image}
          alt={vehicle.name}
          loading="lazy"
        />

        <span className="vehicle-tag">{vehicle.tag}</span>
        <span className="vehicle-card-number">
          {String(vehicle.id).padStart(2, "0")}
        </span>
        <span className="vehicle-image-action">↗</span>
      </button>

      <div className="vehicle-card-body">
        <div className="vehicle-meta">
          <span>{vehicle.type}</span>
          <span>{vehicle.year}</span>
        </div>

        <h3>{vehicle.name}</h3>
        <p>{vehicle.description}</p>

        <div className="vehicle-specs">
          <div>
            <small>POWER</small>
            <strong>{vehicle.power}</strong>
          </div>

          <div>
            <small>TOP SPEED</small>
            <strong>{vehicle.speed}</strong>
          </div>
        </div>

        <div className="vehicle-card-footer">
          <div>
            <small>STARTING FROM</small>
            <strong>{vehicle.price}</strong>
          </div>

          <div className="vehicle-card-actions">
            <button
              type="button"
              onClick={() => onSelect(vehicle)}
            >
              DETAILS <span />
            </button>

            <button
              type="button"
              className="add-cart-button"
              onClick={() => onAddToCart(vehicle)}
            >
              ADD TO CART +
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

// ==========================================
// VEHICLE DETAILS MODAL
// ==========================================

function VehicleModal({ vehicle, onClose, onAddToCart }) {
  useEffect(() => {
    if (!vehicle) return;

    const handleEscape = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [vehicle, onClose]);

  if (!vehicle) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="vehicle-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Close details"
        >
          ×
        </button>

        <div className="modal-image">
          <img src={vehicle.image} alt={vehicle.name} />
        </div>

        <div className="modal-content">
          <SectionEyebrow>{vehicle.type}</SectionEyebrow>
          <h2>{vehicle.name}</h2>
          <p>{vehicle.description}</p>

          <div className="modal-specs">
            <div>
              <small>MODEL YEAR</small>
              <strong>{vehicle.year}</strong>
            </div>

            <div>
              <small>POWER</small>
              <strong>{vehicle.power}</strong>
            </div>

            <div>
              <small>TOP SPEED</small>
              <strong>{vehicle.speed}</strong>
            </div>
          </div>

          <div className="modal-price">
            <small>STARTING PRICE</small>
            <strong>{vehicle.price}</strong>
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="primary-button"
              onClick={() => onAddToCart(vehicle)}
            >
              ADD TO CART <span>+</span>
            </button>

            <NavLink
              to="/contact"
              className="outline-button"
              onClick={onClose}
            >
              ENQUIRE NOW <span>↗</span>
            </NavLink>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// HOME PAGE
// ==========================================

function HomePage({ vehicles, onSelect, onAddToCart }) {
  const featuredVehicles = vehicles.slice(0, 4);

  return (
    <>
      <section className="hero-section">
        <div className="hero-background hero-animated-scene" aria-hidden="true">
          <div className="energy-grid" />
          <div className="energy-glow energy-glow-one" />
          <div className="energy-glow energy-glow-two" />

          <div className="orbit-system">
            <div className="orbit-ring orbit-ring-one" />
            <div className="orbit-ring orbit-ring-two" />
            <div className="orbit-ring orbit-ring-three" />

            <div className="energy-core">
              <div className="core-inner" />
              <div className="core-light" />
            </div>

            <div className="orbit-dot orbit-dot-one" />
            <div className="orbit-dot orbit-dot-two" />
            <div className="orbit-dot orbit-dot-three" />
          </div>

          <div className="floating-particle particle-one" />
          <div className="floating-particle particle-two" />
          <div className="floating-particle particle-three" />
          <div className="floating-particle particle-four" />
          <div className="floating-particle particle-five" />
          <div className="floating-particle particle-six" />
        </div>

        <div className="hero-overlay" />
        <div className="hero-grid" />

        <div className="hero-content">
          <SectionEyebrow>
            WELCOME TO THE WORLD OF PERFORMANCE
          </SectionEyebrow>

          <h1>
            DRIVE
            <br />
            <span>BEYOND</span>
            <br />
            ORDINARY.
          </h1>

          <p>
            Discover an exceptional collection of premium cars and
            performance motorcycles, selected for those who appreciate
            extraordinary engineering.
          </p>

          <div className="hero-actions">
            <NavLink to="/collection" className="primary-button">
              EXPLORE COLLECTION <span>↗</span>
            </NavLink>

            <NavLink to="/about" className="text-button">
              DISCOVER OUR STORY <span>→</span>
            </NavLink>
          </div>
        </div>

        <div className="hero-bottom">
          <span>01 — PREMIUM COLLECTION</span>
          <span>EST. FOR AUTOMOTIVE ENTHUSIASTS</span>
          <span>SCROLL TO EXPLORE ↓</span>
        </div>

        <div className="hero-side-text">TALHA ROYAL SPORTS</div>
      </section>

      <section className="stats-section">
        <div className="stat-item">
          <strong>
            08<span>+</span>
          </strong>
          <small>FEATURED VEHICLES</small>
        </div>

        <div className="stat-item">
          <strong>02</strong>
          <small>PREMIUM CATEGORIES</small>
        </div>

        <div className="stat-item">
          <strong>
            100<span>%</span>
          </strong>
          <small>PASSION FOR PERFORMANCE</small>
        </div>

        <div className="stat-item">
          <strong>01</strong>
          <small>EXCEPTIONAL EXPERIENCE</small>
        </div>
      </section>

      <section className="section collection-preview">
        <div className="section-heading">
          <div>
            <SectionEyebrow>THE COLLECTION</SectionEyebrow>
            <h2>
              ENGINEERED
              <br />
              <span>TO EXCITE.</span>
            </h2>
          </div>

          <NavLink to="/collection" className="outline-button">
            VIEW ALL VEHICLES <span>↗</span>
          </NavLink>
        </div>

        <div className="vehicle-grid">
          {featuredVehicles.map((vehicle, index) => (
            <VehicleCard
              key={vehicle.id}
              vehicle={vehicle}
              index={index}
              onSelect={onSelect}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      </section>

      <section className="experience-banner">
        <div className="experience-banner-image">
          <img
            src="https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1800&q=90"
            alt="Performance motorcycle"
            loading="lazy"
          />
        </div>

        <div className="experience-banner-content">
          <SectionEyebrow>MORE THAN MACHINES</SectionEyebrow>

          <h2>
            A PASSION
            <br />
            <span>WITHOUT LIMITS.</span>
          </h2>

          <p>
            Every vehicle tells a story of innovation, craftsmanship
            and performance. Find the machine that inspires you.
          </p>

          <NavLink to="/experience" className="primary-button">
            EXPLORE THE EXPERIENCE <span>↗</span>
          </NavLink>
        </div>
      </section>

      <section className="section categories-section">
        <div className="section-heading">
          <div>
            <SectionEyebrow>CHOOSE YOUR WORLD</SectionEyebrow>
            <h2>
              TWO WORLDS.
              <br />
              <span>ONE PASSION.</span>
            </h2>
          </div>
        </div>

        <div className="category-grid">
          <NavLink to="/cars" className="category-card">
            <img
              src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1400&q=90"
              alt="Sports cars"
              loading="lazy"
            />

            <div className="category-overlay" />

            <div className="category-content">
              <small>01 / AUTOMOTIVE</small>
              <h3>SUPERCARS</h3>
              <span>EXPLORE CARS ↗</span>
            </div>
          </NavLink>

          <NavLink to="/bikes" className="category-card">
            <img
              src="https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=1400&q=90"
              alt="Performance motorcycles"
              loading="lazy"
            />

            <div className="category-overlay" />

            <div className="category-content">
              <small>02 / MOTORCYCLES</small>
              <h3>SUPERBIKES</h3>
              <span>EXPLORE BIKES ↗</span>
            </div>
          </NavLink>
        </div>
      </section>
    </>
  );
}

// ==========================================
// COLLECTION PAGE
// ==========================================

function CollectionPage({
  vehicles,
  onSelect,
  onAddToCart,
  category = "All",
}) {
  const [filter, setFilter] = useState(category);

  useEffect(() => {
    setFilter(category);
  }, [category]);

  const filteredVehicles = useMemo(() => {
    if (filter === "All") return vehicles;

    return vehicles.filter(
      (vehicle) => vehicle.category === filter
    );
  }, [filter, vehicles]);

  return (
    <main className="inner-page">
      <section className="section collection-page">
        <PageIntro
          eyebrow="THE ROYAL COLLECTION"
          title={
            <>
              FIND YOUR
              <br />
              <span>PERFORMANCE.</span>
            </>
          }
          description="Explore our curated selection of premium sports cars and performance motorcycles."
        />

        <div className="collection-toolbar">
          <div className="filter-buttons">
            {["All", "Cars", "Bikes"].map((item) => (
              <button
                type="button"
                key={item}
                className={filter === item ? "filter-active" : ""}
                onClick={() => setFilter(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <span>
            SHOWING{" "}
            {filteredVehicles.length.toString().padStart(2, "0")}{" "}
            VEHICLES
          </span>
        </div>

        <div className="vehicle-grid">
          {filteredVehicles.map((vehicle, index) => (
            <VehicleCard
              key={vehicle.id}
              vehicle={vehicle}
              index={index}
              onSelect={onSelect}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      </section>
    </main>
  );
}

// ==========================================
// ABOUT PAGE
// ==========================================

function AboutPage() {
  return (
    <main className="inner-page">
      <section className="section about-page">
        <PageIntro
          eyebrow="OUR STORY"
          title={
            <>
              BUILT AROUND
              <br />
              <span>PASSION.</span>
            </>
          }
          description="Talha Royal Sports celebrates automotive excellence, premium design and the excitement of performance machines."
        />

        <div className="about-feature">
          <div className="about-feature-image">
            <img
              src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1600&q=90"
              alt="Luxury sports car"
              loading="lazy"
            />
          </div>

          <div className="about-feature-content">
            <SectionEyebrow>OUR PHILOSOPHY</SectionEyebrow>

            <h2>
              PERFORMANCE
              <br />
              IS AN <span>ART.</span>
            </h2>

            <p>
              We believe a great vehicle is more than a way to travel.
              It represents design, engineering, innovation and a
              passion for excellence.
            </p>

            <p>
              Our collection brings together remarkable cars and
              motorcycles for enthusiasts who appreciate the details
              that make every machine special.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

// ==========================================
// EXPERIENCE PAGE
// ==========================================

function ExperiencePage() {
  const features = [
    {
      number: "01",
      title: "DESIGN EXCELLENCE",
      description:
        "Explore machines where every detail reflects thoughtful design and exceptional craftsmanship.",
    },
    {
      number: "02",
      title: "ENGINEERING",
      description:
        "Discover innovative engineering and technology developed to deliver remarkable performance.",
    },
    {
      number: "03",
      title: "PURE PASSION",
      description:
        "A collection created for people who appreciate automotive culture and extraordinary machines.",
    },
  ];

  return (
    <main className="inner-page">
      <section className="section experience-page">
        <PageIntro
          eyebrow="THE EXPERIENCE"
          title={
            <>
              BEYOND THE
              <br />
              <span>ORDINARY.</span>
            </>
          }
          description="Discover what makes the world of premium automotive performance so special."
        />

        <div className="experience-image">
          <img
            src="https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1800&q=90"
            alt="Automotive experience"
            loading="lazy"
          />
        </div>

        <div className="feature-list">
          {features.map((feature) => (
            <article key={feature.number}>
              <span>{feature.number}</span>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

// ==========================================
// CONTACT PAGE
// ==========================================

function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    interest: "Cars",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const updateForm = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const submitEnquiry = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess(false);

    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.message.trim()
    ) {
      setError("Please complete all required fields.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/api/contact/submit`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: form.name.trim(),
            email: form.email.trim(),
            interest: form.interest,
            message: form.message.trim(),
          }),
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Unable to submit your enquiry. Please try again."
        );
      }

      setSuccess(true);

      setForm({
        name: "",
        email: "",
        interest: "Cars",
        message: "",
      });
    } catch (err) {
      setError(
        err.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="inner-page">
      <section className="section contact-page">
        <PageIntro
          eyebrow="GET IN TOUCH"
          title={
            <>
              LET'S START
              <br />
              <span>A CONVERSATION.</span>
            </>
          }
          description="Interested in a vehicle? Send us your enquiry and our team will get in touch."
        />

        <div className="contact-layout">
          <div className="contact-information">
            <SectionEyebrow>
              CONTACT INFORMATION
            </SectionEyebrow>

            <h2>WE'RE HERE TO HELP.</h2>

            <p>
              Have a question about our collection? Send us a message.
              We look forward to hearing from you.
            </p>

            <div className="contact-detail">
              <small>EMAIL</small>
              <strong>Contact through our enquiry form</strong>
            </div>

            <div className="contact-detail">
              <small>COLLECTION</small>
              <strong>Premium Cars & Motorcycles</strong>
            </div>

            <div className="contact-detail">
              <small>RESPONSE</small>
              <strong>Our team will contact you</strong>
            </div>
          </div>

          <div className="contact-form">
            {!success ? (
              <form onSubmit={submitEnquiry}>
                <div className="form-heading">
                  <span>01 / YOUR DETAILS</span>
                  <h2>SEND AN ENQUIRY</h2>
                </div>

                <label>
                  FULL NAME *
                  <input
                    type="text"
                    name="name"
                    placeholder="Enter your name"
                    value={form.name}
                    onChange={updateForm}
                    required
                  />
                </label>

                <label>
                  EMAIL ADDRESS *
                  <input
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    value={form.email}
                    onChange={updateForm}
                    required
                  />
                </label>

                <label>
                  INTERESTED IN
                  <select
                    name="interest"
                    value={form.interest}
                    onChange={updateForm}
                  >
                    <option value="Cars">Cars</option>
                    <option value="Bikes">Bikes</option>
                    <option value="Both">Both</option>
                    <option value="General Enquiry">
                      General Enquiry
                    </option>
                  </select>
                </label>

                <label>
                  YOUR MESSAGE *
                  <textarea
                    name="message"
                    placeholder="Tell us what you're looking for..."
                    value={form.message}
                    onChange={updateForm}
                    rows="5"
                    required
                  />
                </label>

                {error && (
                  <p className="form-error">{error}</p>
                )}

                <button
                  className="primary-button form-submit"
                  type="submit"
                  disabled={loading}
                >
                  {loading
                    ? "SUBMITTING..."
                    : "SUBMIT ENQUIRY"}
                  <span>↗</span>
                </button>
              </form>
            ) : (
              <div className="success-screen">
                <div className="success-icon">✓</div>

                <SectionEyebrow>
                  ENQUIRY RECEIVED
                </SectionEyebrow>

                <h2>THANK YOU!</h2>

                <p>
                  Your enquiry has been submitted successfully.
                  Our team will get in touch with you soon.
                </p>

                <button
                  type="button"
                  className="primary-button"
                  onClick={() => {
                    setSuccess(false);
                    setError("");
                  }}
                >
                  SEND ANOTHER ENQUIRY <span>↗</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

// ==========================================
// CUSTOMER AUTHENTICATION
// LOGIN + SIGNUP + EMAIL OTP + PASSWORD RESET
// ==========================================

function CustomerAuthPage({ onSignedIn, notify }) {
  const [mode, setMode] = useState("login");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const clearMessages = () => {
    setMessage("");
    setError("");
  };

  const submit = async (event) => {
    event.preventDefault();
    clearMessages();

    if (!supabase) {
      setError(
        "Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your frontend .env file."
      );
      return;
    }

    setBusy(true);

    try {
      if (mode === "signup") {
        const { error: signUpError } =
          await supabase.auth.signUp({
            email: email.trim(),
            password,
            options: {
              data: {
                full_name: name.trim(),
              },
            },
          });

        if (signUpError) throw signUpError;

        setMode("verify-signup");

        setMessage(
          "A verification code has been sent to your email. Enter the code to activate your account."
        );
      } else if (mode === "verify-signup") {
        const { error: verifyError } =
          await supabase.auth.verifyOtp({
            email: email.trim(),
            token: otp.trim(),
            type: "signup",
          });

        if (verifyError) throw verifyError;

        setMessage(
          "Your email is verified. Your account is ready."
        );

        notify?.({
          type: "success",
          title: "ACCOUNT VERIFIED",
          message: "Your email has been verified successfully. Welcome to Talha Royal Sports!",
        });

        onSignedIn();
      } else if (mode === "login") {
        const { error: loginError } =
          await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          });

        if (loginError) throw loginError;

        notify?.({
          type: "success",
          title: "SIGNED IN SUCCESSFULLY",
          message: "Welcome back! You are now logged in.",
        });

        onSignedIn();
      } else if (mode === "forgot") {
        const { error: resetError } =
          await supabase.auth.resetPasswordForEmail(
            email.trim()
          );

        if (resetError) throw resetError;

        setMode("verify-reset");

        setMessage(
          "A password reset code has been sent to your email. Check your inbox."
        );
      } else if (mode === "verify-reset") {
        const { error: verifyError } =
          await supabase.auth.verifyOtp({
            email: email.trim(),
            token: otp.trim(),
            type: "recovery",
          });

        if (verifyError) throw verifyError;

        setMode("reset-password");

        setMessage(
          "Email verified. Set your new password below."
        );
      } else if (mode === "reset-password") {
        const { error: updateError } =
          await supabase.auth.updateUser({
            password: newPassword,
          });

        if (updateError) throw updateError;

        setMode("login");
        setPassword("");
        setNewPassword("");
        setOtp("");

        setMessage(
          "Password updated successfully. You can now log in."
        );
      }
    } catch (err) {
      setError(
        err.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setBusy(false);
    }
  };

  const title =
    mode === "signup"
      ? "CREATE ACCOUNT"
      : mode === "verify-signup"
      ? "VERIFY EMAIL"
      : mode === "forgot"
      ? "RESET PASSWORD"
      : mode === "verify-reset"
      ? "VERIFY RESET CODE"
      : mode === "reset-password"
      ? "NEW PASSWORD"
      : "WELCOME BACK";

  return (
    <main className="customer-auth-page">
      <div className="customer-auth-glow" />

      <section className="customer-auth-card">
        <div className="customer-auth-brand">TR</div>

        <span className="auth-kicker">
          TALHA ROYAL SPORTS / CUSTOMER AREA
        </span>

        <h1>{title}</h1>

        <p className="auth-description">
          {mode === "login" &&
            "Sign in to manage your account and access your saved cart."}

          {mode === "signup" &&
            "Create your customer account. We will verify your email before activation."}

          {mode === "verify-signup" &&
            "Enter the verification code sent to your email address."}

          {mode === "forgot" &&
            "Enter your registered email to receive a password reset code."}

          {mode === "verify-reset" &&
            "Enter the recovery code sent to your email address."}

          {mode === "reset-password" &&
            "Choose a new password for your account."}
        </p>

        <form
          onSubmit={submit}
          className="customer-auth-form"
        >
          {mode === "signup" && (
            <label>
              FULL NAME

              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                required
              />
            </label>
          )}

          {mode !== "reset-password" && (
            <label>
              EMAIL ADDRESS

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                autoComplete="email"
                required
                disabled={
                  mode === "verify-signup" ||
                  mode === "verify-reset"
                }
              />
            </label>
          )}

          {(mode === "login" || mode === "signup") && (
            <label>
              PASSWORD

              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                minLength={6}
                autoComplete={
                  mode === "login"
                    ? "current-password"
                    : "new-password"
                }
                required
              />
            </label>
          )}

          {(mode === "verify-signup" ||
            mode === "verify-reset") && (
            <label>
              EMAIL VERIFICATION CODE

              <input
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="Enter code from email"
                inputMode="numeric"
                autoComplete="one-time-code"
                required
              />
            </label>
          )}

          {mode === "reset-password" && (
            <label>
              NEW PASSWORD

              <input
                type="password"
                value={newPassword}
                onChange={(e) =>
                  setNewPassword(e.target.value)
                }
                placeholder="Create a new password"
                minLength={6}
                required
              />
            </label>
          )}

          {error && (
            <div className="auth-message auth-error">
              {error}
            </div>
          )}

          {message && (
            <div className="auth-message auth-success">
              {message}
            </div>
          )}

          <button
            className="primary-button auth-submit"
            type="submit"
            disabled={busy}
          >
            {busy
              ? "PLEASE WAIT..."
              : mode === "signup"
              ? "CREATE ACCOUNT"
              : mode === "verify-signup"
              ? "VERIFY & CONTINUE"
              : mode === "forgot"
              ? "SEND RESET CODE"
              : mode === "verify-reset"
              ? "VERIFY CODE"
              : mode === "reset-password"
              ? "UPDATE PASSWORD"
              : "SIGN IN"}

            <span>↗</span>
          </button>
        </form>

        <div className="auth-switches">
          {mode === "login" && (
            <>
              <button
                type="button"
                onClick={() => {
                  clearMessages();
                  setMode("signup");
                }}
              >
                Create a new account
              </button>

              <button
                type="button"
                onClick={() => {
                  clearMessages();
                  setMode("forgot");
                }}
              >
                Forgot password?
              </button>
            </>
          )}

          {mode === "signup" && (
            <button
              type="button"
              onClick={() => {
                clearMessages();
                setMode("login");
              }}
            >
              Already have an account? Sign in
            </button>
          )}

          {(mode === "verify-signup" ||
            mode === "verify-reset") && (
            <button
              type="button"
              onClick={() => {
                clearMessages();

                setMode(
                  mode === "verify-signup"
                    ? "signup"
                    : "forgot"
                );
              }}
            >
              Change email address
            </button>
          )}

          {(mode === "forgot" ||
            mode === "reset-password") && (
            <button
              type="button"
              onClick={() => {
                clearMessages();
                setMode("login");
              }}
            >
              Back to sign in
            </button>
          )}
        </div>

        <NavLink className="auth-back-link" to="/">
          ← BACK TO SHOWROOM
        </NavLink>
      </section>
    </main>
  );
}

// ==========================================
// CUSTOMER CART PAGE
// ==========================================

function CustomerCartPage({
  cart,
  onChangeQuantity,
  onRemove,
  user,
}) {
  const total = cart.reduce((sum, item) => {
    const amount =
      Number(
        String(item.price || "").replace(/[^0-9.]/g, "")
      ) || 0;

    return sum + amount * item.quantity;
  }, 0);

  return (
    <main className="inner-page cart-page">
      <section className="section">
        <PageIntro
          eyebrow="YOUR ROYAL CART"
          title={
            <>
              YOUR SELECTED
              <br />
              <span>MACHINES.</span>
            </>
          }
          description="Review your selected vehicles and update quantities before contacting our team."
        />

        {cart.length === 0 ? (
          <div className="cart-empty">
            <div className="cart-empty-icon">🛒</div>

            <h2>YOUR CART IS EMPTY</h2>

            <p>
              Explore the collection and add a vehicle to your cart.
            </p>

            <NavLink
              to="/collection"
              className="primary-button"
            >
              EXPLORE COLLECTION <span>↗</span>
            </NavLink>
          </div>
        ) : (
          <div className="cart-layout">
            <div className="cart-items">
              {cart.map((item) => (
                <article
                  className="cart-item"
                  key={item.id}
                >
                  <img
                    src={item.image_url}
                    alt={item.product_name}
                  />

                  <div className="cart-item-info">
                    <span>{item.category}</span>

                    <h3>{item.product_name}</h3>

                    <strong>{formatPrice(item.price)}</strong>

                    <div className="cart-quantity">
                      <button
                        type="button"
                        onClick={() =>
                          onChangeQuantity(
                            item,
                            item.quantity - 1
                          )
                        }
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>

                      <b>{item.quantity}</b>

                      <button
                        type="button"
                        onClick={() =>
                          onChangeQuantity(
                            item,
                            item.quantity + 1
                          )
                        }
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="cart-remove"
                    onClick={() => onRemove(item)}
                  >
                    REMOVE
                  </button>
                </article>
              ))}
            </div>

            <aside className="cart-summary">
              <span>ORDER OVERVIEW</span>

              <h2>YOUR SUMMARY</h2>

              <div>
                <span>ITEMS</span>

                <strong>
                  {cart.reduce(
                    (sum, item) => sum + item.quantity,
                    0
                  )}
                </strong>
              </div>

              <div>
                <span>ESTIMATED TOTAL</span>

                <strong>
                  {`$${total.toLocaleString("en-US", {
                    maximumFractionDigits: 2,
                  })}`}
                </strong>
              </div>

              <p>
                Final pricing and availability will be confirmed
                by our team.
              </p>

              <NavLink
                to="/contact"
                className="primary-button"
              >
                CONTINUE TO ENQUIRY <span>↗</span>
              </NavLink>
            </aside>
          </div>
        )}
      </section>
    </main>
  );
}

// ==========================================
// WEBSITE FOOTER
// ==========================================

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <NavLink
            to="/admin"
            className="brand"
            aria-label="Open Admin Panel"
          >
            <span className="brand-mark">
              T<span>R</span>
            </span>

            <span className="brand-copy">
              <strong>
                TALHA <em>ROYAL SPORTS</em>
              </strong>

              <small>
                PREMIUM AUTOMOTIVE EXPERIENCE
              </small>
            </span>
          </NavLink>

          <p>
            Celebrating premium automotive design, engineering
            and performance.
          </p>
        </div>

        <div className="footer-column">
          <h4>EXPLORE</h4>

          <NavLink to="/">Home</NavLink>
          <NavLink to="/collection">Collection</NavLink>
          <NavLink to="/cars">Cars</NavLink>
          <NavLink to="/bikes">Bikes</NavLink>
        </div>

        <div className="footer-column">
          <h4>COMPANY</h4>

          <NavLink to="/about">About Us</NavLink>
          <NavLink to="/experience">Experience</NavLink>
          <NavLink to="/contact">Contact</NavLink>
        </div>

        <div className="footer-column footer-contact">
          <h4>GET IN TOUCH</h4>

          <p>Have a vehicle in mind?</p>

          <NavLink
            to="/contact"
            className="footer-contact-link"
          >
            SEND AN ENQUIRY ↗
          </NavLink>
        </div>
      </div>

      <div className="footer-bottom">
        <span>
          © {new Date().getFullYear()} TALHA ROYAL SPORTS
        </span>

        <span>
          DESIGNED FOR AUTOMOTIVE ENTHUSIASTS
        </span>

        <NavLink to="/">
          BACK TO TOP ↑
        </NavLink>
      </div>
    </footer>
  );
}

// ==========================================
// CUSTOMER CART STORAGE
// ==========================================

const CUSTOMER_CART_STORAGE_KEY = "trs_customer_cart_v2";
const GUEST_CART_STORAGE_KEY = `${CUSTOMER_CART_STORAGE_KEY}_guest`;

function getCartStorageKey(userId) {
  return userId
    ? `${CUSTOMER_CART_STORAGE_KEY}_${userId}`
    : GUEST_CART_STORAGE_KEY;
}

function readCartForUser(userId) {
  try {
    const savedCart = localStorage.getItem(getCartStorageKey(userId));
    if (!savedCart) return [];

    const parsedCart = JSON.parse(savedCart);
    if (!Array.isArray(parsedCart)) return [];

    return parsedCart.map((item) => ({
      ...item,
      id: item.id,
      product_name: item.product_name || item.name || "Vehicle",
      category: item.category || "Vehicle",
      price: getNumericPrice(item.price),
      image_url: item.image_url || item.image || "",
      quantity: Math.max(1, Number(item.quantity) || 1),
    }));
  } catch (error) {
    console.error("Unable to read saved cart:", error);
    return [];
  }
}

function mergeCartItems(...cartLists) {
  const merged = new Map();

  cartLists.flat().forEach((item) => {
    const key = String(item.id);
    const existing = merged.get(key);

    if (existing) {
      merged.set(key, {
        ...existing,
        ...item,
        quantity: Number(existing.quantity || 1) + Number(item.quantity || 1),
      });
    } else {
      merged.set(key, { ...item, quantity: Math.max(1, Number(item.quantity) || 1) });
    }
  });

  return Array.from(merged.values());
}

// ==========================================
// ADMIN PANEL
// ==========================================

function AdminSetupPage({ vehicles, setVehicles }) {
  const [adminToken, setAdminToken] = useState(
    sessionStorage.getItem("trs_admin_token") || ""
  );
  const [unlocked, setUnlocked] = useState(
    sessionStorage.getItem(ADMIN_SESSION_KEY) === "active" &&
    Boolean(sessionStorage.getItem("trs_admin_token"))
  );
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [activeTab, setActiveTab] = useState("products");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState("");
  const [deletingUserId, setDeletingUserId] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const emptyForm = {
    name: "", category: "Cars", type: "", year: "", power: "",
    speed: "", price: "", image: "", tag: "", description: "",
  };
  const [form, setForm] = useState(emptyForm);

  const adminStyles = `
    .trs-admin-login{min-height:calc(100vh - 40px);display:grid;place-items:center;padding:30px;background:#09070d}
    .trs-admin-login-card{width:min(440px,100%);padding:42px;border:1px solid rgba(181,139,255,.3);background:linear-gradient(145deg,#1b1425,#100d16);box-shadow:0 25px 80px #0008}
    .trs-admin-mark{width:58px;height:58px;display:grid;place-items:center;margin-bottom:25px;border:1px solid #d6b36a;color:#d6b36a;font:900 19px Orbitron,sans-serif}
    .trs-admin-eyebrow{color:#b58bff;font-size:9px;font-weight:800;letter-spacing:2px}
    .trs-admin-login-card h1{margin:14px 0;font:800 27px Orbitron,sans-serif;color:#fff}
    .trs-admin-login-card p{margin:0 0 25px;color:#aaa2b5;font-size:12px;line-height:1.8}
    .trs-admin-login-card label,.trs-admin-form label{display:flex;flex-direction:column;gap:8px;color:#c8b9d9;font-size:9px;font-weight:800;letter-spacing:1px}
    .trs-admin-login-card input,.trs-admin-form input,.trs-admin-form select,.trs-admin-form textarea,.trs-admin-search{width:100%;min-height:44px;padding:12px;border:1px solid rgba(181,139,255,.22);outline:none;background:#0d0a12;color:#fff;font-size:12px}
    .trs-admin-login-card input:focus,.trs-admin-form input:focus,.trs-admin-form textarea:focus,.trs-admin-search:focus{border-color:#b58bff}
    .trs-admin-primary{min-height:43px;padding:0 18px;border:0;background:linear-gradient(110deg,#7138b8,#9b62dc);color:#fff;font-size:9px;font-weight:900;letter-spacing:1px;cursor:pointer}
    .trs-admin-primary:disabled{opacity:.55;cursor:not-allowed}
    .trs-admin-login-card .trs-admin-primary{width:100%;margin-top:20px}
    .trs-admin-back{display:block;margin-top:22px;color:#aaa2b5;text-align:center;font-size:10px}
    .trs-admin-error{margin-top:12px!important;color:#ff929e!important;font-size:11px!important}
    .trs-admin-layout{min-height:calc(100vh - 10px);display:grid;grid-template-columns:245px minmax(0,1fr);background:#0b0910;color:#fff}
    .trs-admin-sidebar{position:sticky;top:0;height:100vh;display:flex;flex-direction:column;padding:22px 14px;border-right:1px solid rgba(181,139,255,.15);background:#100d16;overflow:hidden}
    .trs-admin-sidebar.collapsed{width:76px;padding-inline:10px}
    .trs-admin-brand{display:flex;align-items:center;gap:11px;padding:8px 4px 25px;border-bottom:1px solid rgba(181,139,255,.15);color:#fff;text-decoration:none;white-space:nowrap}
    .trs-admin-brand-mark{width:42px;height:42px;flex:0 0 42px;display:grid;place-items:center;border:1px solid #d6b36a;color:#d6b36a;font:800 14px Orbitron,sans-serif}
    .trs-admin-brand-copy{display:flex;flex-direction:column;gap:5px}.trs-admin-brand-copy strong{font-size:10px;letter-spacing:1px}.trs-admin-brand-copy small{font-size:8px;letter-spacing:1px;color:#aaa2b5}
    .trs-admin-collapse{margin:15px 0 20px;min-height:34px;border:1px solid rgba(181,139,255,.2);background:transparent;color:#b58bff;cursor:pointer}
    .trs-admin-side-label{margin:0 10px 12px;color:#81788c;font-size:8px;font-weight:800;letter-spacing:2px;white-space:nowrap}
    .trs-admin-nav{width:100%;min-height:46px;display:flex;align-items:center;gap:13px;padding:0 13px;border:0;background:transparent;color:#aaa2b5;text-align:left;font-size:11px;cursor:pointer;white-space:nowrap}
    .trs-admin-nav span{width:19px;flex:0 0 19px;color:#b58bff;font-size:17px;text-align:center}
    .trs-admin-nav:hover,.trs-admin-nav.active{background:rgba(139,82,214,.16);color:#fff}.trs-admin-nav.active{border-left:2px solid #b58bff}
    .trs-admin-side-bottom{margin-top:auto}.trs-admin-side-bottom a{text-decoration:none}
    .trs-admin-main{min-width:0;padding:32px}
    .trs-admin-topbar,.trs-admin-section-head{display:flex;align-items:center;justify-content:space-between;gap:18px}
    .trs-admin-topbar{margin-bottom:28px;padding-bottom:23px;border-bottom:1px solid rgba(181,139,255,.15)}
    .trs-admin-topbar h1{margin-top:8px;font:800 25px Orbitron,sans-serif}
    .trs-admin-status{padding:9px 12px;border:1px solid rgba(214,179,106,.25);color:#d6b36a;font-size:8px;letter-spacing:1px}
    .trs-admin-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-bottom:22px}
    .trs-admin-stat,.trs-admin-card{border:1px solid rgba(181,139,255,.15);background:#121019}
    .trs-admin-stat{padding:20px}.trs-admin-stat span{color:#aaa2b5;font-size:8px;letter-spacing:1.5px}.trs-admin-stat strong{display:block;margin-top:12px;font:800 26px Orbitron,sans-serif}
    .trs-admin-card{padding:24px}.trs-admin-section-head{margin-bottom:20px}.trs-admin-section-head h2{margin-top:7px;font:700 18px Orbitron,sans-serif}
    .trs-admin-search{max-width:360px;margin-bottom:18px}
    .trs-admin-form{margin:14px 0 24px;padding:20px;border:1px solid rgba(181,139,255,.2);background:#0e0b13}
    .trs-admin-form h3{margin:0 0 18px;color:#d6b36a;font:700 14px Orbitron,sans-serif}
    .trs-admin-form-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:15px}.trs-admin-full{grid-column:1/-1}
    .trs-admin-form-actions{display:flex;gap:10px;margin-top:18px}.trs-admin-cancel{padding:0 17px;border:1px solid rgba(181,139,255,.25);background:transparent;color:#fff;font-size:9px;cursor:pointer}
    .trs-admin-product-row,.trs-admin-user-row{display:flex;align-items:center;gap:15px;padding:13px 0;border-bottom:1px solid rgba(181,139,255,.12)}
    .trs-admin-product-row img{width:94px;height:68px;object-fit:cover;background:#211a2a}
    .trs-admin-product-info,.trs-admin-user-info{min-width:0;display:flex;flex:1;flex-direction:column;gap:6px}.trs-admin-product-info strong,.trs-admin-user-info strong{font-size:12px;color:#fff}.trs-admin-product-info span,.trs-admin-user-info span,.trs-admin-user-info small{color:#aaa2b5;font-size:10px}.trs-admin-product-info b{color:#d6b36a;font-size:11px}
    .trs-admin-actions{display:flex;gap:7px}.trs-admin-actions button{padding:9px 10px;border:1px solid rgba(181,139,255,.3);background:transparent;color:#b58bff;font-size:8px;font-weight:800;cursor:pointer}.trs-admin-actions button.delete{border-color:#ff929e55;color:#ff929e}.trs-admin-actions button:disabled{opacity:.5;cursor:not-allowed}
    .trs-admin-avatar{width:42px;height:42px;flex:0 0 42px;display:grid;place-items:center;border-radius:50%;background:#8b52d633;color:#b58bff;font-weight:800}
    .trs-admin-empty{padding:28px 10px;color:#aaa2b5;text-align:center;font-size:12px}
    @media(max-width:800px){.trs-admin-layout{grid-template-columns:1fr}.trs-admin-sidebar{position:relative;width:auto!important;height:auto;padding:13px}.trs-admin-sidebar.collapsed{width:auto!important}.trs-admin-brand{padding-bottom:13px}.trs-admin-collapse{margin:10px 0}.trs-admin-side-label{margin-top:8px}.trs-admin-side-bottom{display:flex;margin-top:10px}.trs-admin-main{padding:18px 13px}.trs-admin-stats{grid-template-columns:1fr}}
    @media(max-width:520px){.trs-admin-login-card{padding:25px}.trs-admin-topbar,.trs-admin-section-head{align-items:flex-start;flex-direction:column}.trs-admin-form-grid{grid-template-columns:1fr}.trs-admin-full{grid-column:auto}.trs-admin-product-row{flex-wrap:wrap}.trs-admin-actions{width:100%}}
  `;

  const login = async (event) => {
    event.preventDefault();
    setPasswordError("");

    try {
      const response = await fetch(`${API_URL}/api/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok || !result.token) {
        setPasswordError(result.message || "Incorrect admin password.");
        return;
      }

      sessionStorage.setItem(ADMIN_SESSION_KEY, "active");
      sessionStorage.setItem("trs_admin_token", result.token);
      setAdminToken(result.token);
      setUnlocked(true);
      setPassword("");
    } catch (error) {
      setPasswordError("Cannot connect to the backend. Please start your backend server.");
    }
  };

  const logout = () => {
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    sessionStorage.removeItem("trs_admin_token");
    setAdminToken("");
    setUnlocked(false);
    setUsers([]);
    setPassword("");
  };

  const loadUsers = async () => {
    if (!adminToken) {
      setUsersError("Admin session expired. Please log in again.");
      setUsers([]);
      setUnlocked(false);
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
      sessionStorage.removeItem("trs_admin_token");
      return;
    }

    setUsersLoading(true);
    setUsersError("");

    try {
      const response = await fetch(`${API_URL}/api/admin/users`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${adminToken}`,
          "Content-Type": "application/json",
        },
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          sessionStorage.removeItem(ADMIN_SESSION_KEY);
          sessionStorage.removeItem("trs_admin_token");
          setAdminToken("");
          setUnlocked(false);
        }
        throw new Error(result.message || "Unable to load registered users.");
      }

      setUsers(Array.isArray(result.users) ? result.users : []);
    } catch (error) {
      setUsersError(error.message || "Could not connect to the backend.");
      setUsers([]);
    } finally {
      setUsersLoading(false);
    }
  };

  useEffect(() => {
    if (unlocked && activeTab === "users") loadUsers();
  }, [unlocked, activeTab]);

  const deleteUser = async (customer) => {
    const email = customer.email || "this user";
    const confirmed = window.confirm(
      `Permanently delete ${email}? This removes the user's Supabase login account and linked profile/cart records where configured. This action cannot be undone.`
    );
    if (!confirmed) return;

    if (!adminToken) {
      setUsersError("Admin session expired. Please log in again.");
      setUnlocked(false);
      return;
    }

    setDeletingUserId(customer.id);
    setUsersError("");

    try {
      const response = await fetch(
        `${API_URL}/api/admin/users/${encodeURIComponent(customer.id)}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${adminToken}`,
            "Content-Type": "application/json",
          },
        }
      );
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          sessionStorage.removeItem(ADMIN_SESSION_KEY);
          sessionStorage.removeItem("trs_admin_token");
          setAdminToken("");
          setUnlocked(false);
        }
        throw new Error(result.message || "Could not delete this user.");
      }

      setUsers((previous) =>
        previous.filter((item) => item.id !== customer.id)
      );
    } catch (error) {
      setUsersError(error.message || "Could not connect to the backend.");
    } finally {
      setDeletingUserId("");
    }
  };

  const openNewProduct = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEditProduct = (vehicle) => {
    setEditingId(vehicle.id);
    setForm({ ...emptyForm, ...vehicle, image: vehicle.image || "" });
    setShowForm(true);
  };

  const saveProduct = (event) => {
    event.preventDefault();
    if (!form.name.trim() || !form.price.trim()) {
      window.alert("Product name and price are required.");
      return;
    }
    if (editingId !== null) {
      setVehicles((previous) => previous.map((item) =>
        String(item.id) === String(editingId) ? { ...form, id: editingId } : item
      ));
    } else {
      setVehicles((previous) => [...previous, { ...form, id: Date.now() }]);
    }
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const deleteProduct = (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    setVehicles((previous) => previous.filter((item) => String(item.id) !== String(id)));
  };

  const filteredProducts = vehicles.filter((item) =>
    `${item.name || ""} ${item.category || ""}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <style>{adminStyles}</style>
      {!unlocked ? (
        <main className="trs-admin-login">
          <form className="trs-admin-login-card" onSubmit={login}>
            <div className="trs-admin-mark">TR</div>
            <span className="trs-admin-eyebrow">TALHA ROYAL SPORTS</span>
            <h1>ADMIN ACCESS</h1>
            <p>Enter your administrator password to manage the showroom.</p>
            <label>ADMIN PASSWORD
              <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter password" autoComplete="current-password" required />
            </label>
            {passwordError && <p className="trs-admin-error">{passwordError}</p>}
            <button className="trs-admin-primary" type="submit">UNLOCK ADMIN PANEL →</button>
            <NavLink to="/" className="trs-admin-back">← Back to showroom</NavLink>
          </form>
        </main>
      ) : (
        <main className="trs-admin-layout">
          <aside className={`trs-admin-sidebar ${sidebarCollapsed ? "collapsed" : ""}`}>
            <NavLink to="/admin" className="trs-admin-brand">
              <span className="trs-admin-brand-mark">TR</span>
              {!sidebarCollapsed && <span className="trs-admin-brand-copy"><strong>TALHA ROYAL</strong><small>ADMINISTRATION</small></span>}
            </NavLink>
            <button className="trs-admin-collapse" onClick={() => setSidebarCollapsed((value) => !value)} title="Collapse sidebar">{sidebarCollapsed ? "→" : "← Collapse"}</button>
            {!sidebarCollapsed && <div className="trs-admin-side-label">MANAGEMENT</div>}
            <button title="Products" className={`trs-admin-nav ${activeTab === "products" ? "active" : ""}`} onClick={() => { setActiveTab("products"); setShowForm(false); }}><span>▦</span>{!sidebarCollapsed && "Products"}</button>
            <button title="Users" className={`trs-admin-nav ${activeTab === "users" ? "active" : ""}`} onClick={() => { setActiveTab("users"); setShowForm(false); }}><span>♙</span>{!sidebarCollapsed && "Users"}</button>
            <div className="trs-admin-side-bottom">
              <NavLink to="/" className="trs-admin-nav" title="View Website"><span>↗</span>{!sidebarCollapsed && "View Website"}</NavLink>
              <button className="trs-admin-nav" onClick={logout} title="Logout"><span>⇥</span>{!sidebarCollapsed && "Logout"}</button>
            </div>
          </aside>

          <section className="trs-admin-main">
            <header className="trs-admin-topbar">
              <div><span className="trs-admin-eyebrow">CONTROL CENTER</span><h1>{activeTab === "products" ? "Products" : "Users"}</h1></div>
              <span className="trs-admin-status">ADMIN SESSION ACTIVE</span>
            </header>

            {activeTab === "products" && <>
              <div className="trs-admin-stats">
                <div className="trs-admin-stat"><span>TOTAL PRODUCTS</span><strong>{vehicles.length}</strong></div>
                <div className="trs-admin-stat"><span>CARS</span><strong>{vehicles.filter((v) => v.category === "Cars").length}</strong></div>
                <div className="trs-admin-stat"><span>BIKES</span><strong>{vehicles.filter((v) => v.category === "Bikes").length}</strong></div>
              </div>
              <div className="trs-admin-card">
                <div className="trs-admin-section-head"><div><span className="trs-admin-eyebrow">COLLECTION MANAGEMENT</span><h2>All Products</h2></div><button className="trs-admin-primary" onClick={openNewProduct}>+ ADD PRODUCT</button></div>
                <input className="trs-admin-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search products..." />
                {showForm && <form className="trs-admin-form" onSubmit={saveProduct}>
                  <h3>{editingId !== null ? "UPDATE PRODUCT" : "NEW PRODUCT"}</h3>
                  <div className="trs-admin-form-grid">
                    <label>Product Name *<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
                    <label>Category<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}><option>Cars</option><option>Bikes</option></select></label>
                    <label>Type<input value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} /></label>
                    <label>Year<input value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} /></label>
                    <label>Price *<input value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="$100,000" required /></label>
                    <label>Power<input value={form.power} onChange={(e) => setForm({ ...form, power: e.target.value })} /></label>
                    <label>Top Speed<input value={form.speed} onChange={(e) => setForm({ ...form, speed: e.target.value })} /></label>
                    <label>Product Tag<input value={form.tag} onChange={(e) => setForm({ ...form, tag: e.target.value })} /></label>
                    <label className="trs-admin-full">Image URL<input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="https://..." /></label>
                    <label className="trs-admin-full">Description<textarea rows="3" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
                  </div>
                  <div className="trs-admin-form-actions"><button type="submit" className="trs-admin-primary">SAVE PRODUCT</button><button type="button" className="trs-admin-cancel" onClick={() => setShowForm(false)}>CANCEL</button></div>
                </form>}
                <div>
                  {filteredProducts.map((vehicle) => <article className="trs-admin-product-row" key={vehicle.id}>
                    <img src={vehicle.image || "https://placehold.co/120x90"} alt={vehicle.name} />
                    <div className="trs-admin-product-info"><strong>{vehicle.name}</strong><span>{vehicle.category} · {vehicle.year || "Year not set"}</span><b>{vehicle.price}</b></div>
                    <div className="trs-admin-actions"><button onClick={() => openEditProduct(vehicle)}>EDIT</button><button className="delete" onClick={() => deleteProduct(vehicle.id)}>DELETE</button></div>
                  </article>)}
                  {filteredProducts.length === 0 && <p className="trs-admin-empty">No products found.</p>}
                </div>
              </div>
            </>}

            {activeTab === "users" && <div className="trs-admin-card">
              <div className="trs-admin-section-head"><div><span className="trs-admin-eyebrow">CUSTOMER MANAGEMENT</span><h2>Registered Users</h2></div><button className="trs-admin-primary" onClick={loadUsers} disabled={usersLoading}>{usersLoading ? "LOADING..." : "↻ REFRESH"}</button></div>
              {usersError && <p className="trs-admin-error">Could not load users: {usersError}</p>}
              {usersLoading ? <p className="trs-admin-empty">Loading users...</p> : users.map((customer) => <article className="trs-admin-user-row" key={customer.id}>
                <div className="trs-admin-avatar">{(customer.full_name || customer.email || "U").charAt(0).toUpperCase()}</div>
                <div className="trs-admin-user-info"><strong>{customer.full_name || "Customer"}</strong><span>{customer.email || "Email not available"}</span><small>User ID: {customer.id}</small><small>Phone: {customer.phone || "Not provided"}</small><small>Joined: {customer.created_at ? new Date(customer.created_at).toLocaleDateString() : "Not available"}</small></div>
                <div className="trs-admin-actions"><button className="delete" onClick={() => deleteUser(customer)} disabled={deletingUserId === customer.id}>{deletingUserId === customer.id ? "DELETING..." : "DELETE USER"}</button></div>
              </article>)}
              {!usersLoading && users.length === 0 && !usersError && <p className="trs-admin-empty">No registered profiles found.</p>}
            </div>}
          </section>
        </main>
      )}
    </>
  );
}

// ==========================================
// MAIN APP
// ==========================================

function AppContent() {
  const [vehicles, setVehicles] = useState(readSavedVehicles);
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState([]);
  const [cartOwner, setCartOwner] = useState(null);
  const [selectedVehicle, setSelectedVehicle] = useState(null);

  // NEW: GLOBAL NOTIFICATION STATE
  const [notification, setNotification] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();

  // NEW: SHOW SIDE NOTIFICATION
  const showNotification = (data) => {
    setNotification({
      ...data,
      id: Date.now(),
    });
  };

  // Restore the current Supabase customer session.
  useEffect(() => {
    if (!supabase) return undefined;

    let isMounted = true;

    const loadSession = async () => {
      const { data, error } = await supabase.auth.getSession();

      if (!isMounted) return;

      if (error) {
        console.error("Unable to restore session:", error.message);
        return;
      }

      setUser(data.session?.user || null);
    };

    loadSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (isMounted) {
        setUser(session?.user || null);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Save showroom vehicles in this browser.
  useEffect(() => {
    try {
      localStorage.setItem(VEHICLES_STORAGE_KEY, JSON.stringify(vehicles));
    } catch (error) {
      console.error("Unable to save vehicles:", error);
    }
  }, [vehicles]);

  // Load a separate cart for each signed-in customer.
  // Guest items are merged into the account cart when the customer signs in.
  useEffect(() => {
    const ownerId = user?.id || null;
    const accountCart = readCartForUser(ownerId);

    if (ownerId) {
      const guestCart = readCartForUser(null);
      setCart(mergeCartItems(accountCart, guestCart));
      try {
        localStorage.removeItem(GUEST_CART_STORAGE_KEY);
      } catch (error) {
        console.error("Unable to clear guest cart:", error);
      }
    } else {
      setCart(accountCart);
    }

    setCartOwner(ownerId || "guest");
  }, [user?.id]);

  // Save only after the matching customer's cart has loaded.
  useEffect(() => {
    const ownerId = user?.id || null;
    const ownerKey = ownerId || "guest";

    if (cartOwner !== ownerKey) return;

    try {
      localStorage.setItem(
        getCartStorageKey(ownerId),
        JSON.stringify(cart)
      );
    } catch (error) {
      console.error("Unable to save cart:", error);
    }
  }, [cart, user?.id, cartOwner]);

  const handleAddToCart = (vehicle) => {
    setCart((previousCart) => {
      const existingItem = previousCart.find(
        (item) => String(item.id) === String(vehicle.id)
      );

      if (existingItem) {
        return previousCart.map((item) =>
          String(item.id) === String(vehicle.id)
            ? { ...item, quantity: Number(item.quantity || 1) + 1 }
            : item
        );
      }

      return [
        ...previousCart,
        {
          id: vehicle.id,
          product_name: vehicle.name,
          category: vehicle.category,
          price: getNumericPrice(vehicle.price),
          image_url: vehicle.image,
          quantity: 1,
        },
      ];
    });

    setSelectedVehicle(null);
    navigate("/cart");
  };

  const handleChangeQuantity = (item, quantity) => {
    const nextQuantity = Number(quantity);

    if (!Number.isFinite(nextQuantity) || nextQuantity <= 0) {
      setCart((previousCart) =>
        previousCart.filter(
          (cartItem) => String(cartItem.id) !== String(item.id)
        )
      );
      return;
    }

    setCart((previousCart) =>
      previousCart.map((cartItem) =>
        String(cartItem.id) === String(item.id)
          ? { ...cartItem, quantity: nextQuantity }
          : cartItem
      )
    );
  };

  const handleRemoveFromCart = (item) => {
    setCart((previousCart) =>
      previousCart.filter(
        (cartItem) => String(cartItem.id) !== String(item.id)
      )
    );
  };

  const handleSignedIn = async () => {
    if (!supabase) return;

    const { data, error } = await supabase.auth.getUser();

    if (error) {
      console.error("Unable to load signed-in customer:", error.message);
      return;
    }

    setUser(data.user || null);
    navigate("/");
  };

  const handleLogout = async () => {
    if (!supabase) return;

    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Unable to sign out:", error.message);
      return;
    }

    setUser(null);
    navigate("/");
  };

  const cartCount = cart.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  return (
    <>
      <ScrollManager />

      {/* NEW: GLOBAL SIDE NOTIFICATION */}
      <ToastNotification
        notification={notification}
        onClose={() => setNotification(null)}
      />

      <div className="app">
        {location.pathname !== "/admin" && (
          <Navbar user={user} cartCount={cartCount} onLogout={handleLogout} />
        )}

        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                vehicles={vehicles}
                onSelect={setSelectedVehicle}
                onAddToCart={handleAddToCart}
              />
            }
          />

          <Route
            path="/collection"
            element={
              <CollectionPage
                vehicles={vehicles}
                onSelect={setSelectedVehicle}
                onAddToCart={handleAddToCart}
              />
            }
          />

          <Route
            path="/cars"
            element={
              <CollectionPage
                vehicles={vehicles}
                category="Cars"
                onSelect={setSelectedVehicle}
                onAddToCart={handleAddToCart}
              />
            }
          />

          <Route
            path="/bikes"
            element={
              <CollectionPage
                vehicles={vehicles}
                category="Bikes"
                onSelect={setSelectedVehicle}
                onAddToCart={handleAddToCart}
              />
            }
          />

          <Route path="/experience" element={<ExperiencePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />

          <Route
            path="/login"
            element={
              <CustomerAuthPage
                onSignedIn={handleSignedIn}
                notify={showNotification}
              />
            }
          />

          <Route
            path="/cart"
            element={
              <CustomerCartPage
                cart={cart}
                user={user}
                onChangeQuantity={handleChangeQuantity}
                onRemove={handleRemoveFromCart}
              />
            }
          />

          <Route
            path="/admin"
            element={
              <AdminSetupPage vehicles={vehicles} setVehicles={setVehicles} />
            }
          />

          <Route
            path="*"
            element={
              <main className="inner-page">
                <section className="section">
                  <PageIntro
                    eyebrow="404 / PAGE NOT FOUND"
                    title={
                      <>
                        PAGE <span>NOT FOUND.</span>
                      </>
                    }
                    description="The page you are looking for does not exist."
                  />
                  <NavLink to="/" className="primary-button">
                    BACK TO HOME <span>↗</span>
                  </NavLink>
                </section>
              </main>
            }
          />
        </Routes>

        {location.pathname !== "/admin" && <Footer />}

        {location.pathname !== "/admin" && (
          <VehicleModal
            vehicle={selectedVehicle}
            onClose={() => setSelectedVehicle(null)}
            onAddToCart={handleAddToCart}
          />
        )}
      </div>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}