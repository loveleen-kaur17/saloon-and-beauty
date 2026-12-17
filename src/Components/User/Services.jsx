import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { ArrowRight, Clock, Search, Sparkles } from "lucide-react";
import { AllServices } from "../../services/AdminService";

export default function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const fallbackImages = [
    "/images/facecare.jpg",
    "/images/haircare.jpg",
    "/images/bridalmakeup.jpg",
    "/images/nailss.jpg",
  ];

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      setLoading(true);
      const res = await AllServices();

      if (res.data?.status === true || res.data?.success === true) {
        const list = Array.isArray(res.data.data)
          ? res.data.data.filter((item) => item.isDelete !== true)
          : [];
        setServices(list);
      } else {
        setServices([]);
      }
    } catch (error) {
      toast.error("Unable to load services");
    } finally {
      setLoading(false);
    }
  };

  const getCategoryLabel = (cat) => {
    if (!cat) return "";
    return typeof cat === "object" ? cat.categoryName || "" : cat;
  };

  const categories = useMemo(() => {
    const unique = [
      ...new Set(
        services.map((item) => getCategoryLabel(item.category)).filter(Boolean)
      ),
    ];
    return ["All", ...unique];
  }, [services]);

  const filteredServices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return services.filter((item) => {
      const cat = getCategoryLabel(item.category);
      const matchesCat =
        selectedCategory === "All" || cat === selectedCategory;
      const matchesSearch =
        !q ||
        (item.serviceName || "").toLowerCase().includes(q) ||
        (item.description || "").toLowerCase().includes(q) ||
        cat.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [services, search, selectedCategory]);

  // Reveal animation observes cards after API data loads or filters change
  useEffect(() => {
    const elements = document.querySelectorAll(
      ".elora-services-page .srv-reveal"
    );
    if (!elements.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [filteredServices.length, loading]);

  return (
    <main className="elora-services-page">
      {/* HERO BANNER */}
      <section className="srv-hero">
        <div className="up-container srv-hero-grid">
          <div className="srv-hero-copy srv-reveal">
            <span className="up-eyebrow">
              <span className="up-eyebrow-line" />
              The Elora Experience
            </span>

            <h1 className="up-heading srv-hero-title">
              The Art of <em>Beauty.</em>
            </h1>

            <p className="srv-hero-tagline">Beauty that feels like you.</p>

            <p className="up-subtitle">
              Every detail matters when it comes to feeling your best. Explore
              our beauty services, thoughtfully designed to bring out your
              natural elegance and confidence.
            </p>

            <div className="srv-hero-actions">
              <a href="#our-services" className="up-btn up-btn-primary">
                <span>Explore Services</span>
                <ArrowRight size={16} />
              </a>
              <Link to="/bookappointment" className="up-btn up-btn-outline">
                <span>Book Appointment</span>
              </Link>
            </div>
          </div>

          <div className="srv-hero-visual srv-reveal">
            <div className="srv-visual-main">
              <img
                src="/images/bridalmakeup.jpg"
                alt="Luxury beauty treatment at Elora"
              />
            </div>

            <div className="srv-visual-card srv-visual-one">
              <img src="/images/facecare.jpg" alt="Skincare and glow care" />
            </div>

            <div className="srv-visual-card srv-visual-two">
              <img src="/images/haircare.jpg" alt="Hair styling artistry" />
            </div>

            <span className="srv-visual-badge">
              <Sparkles size={13} /> Elora Salon
            </span>
          </div>
        </div>
      </section>

      {/* SERVICE CATALOG */}
      <section className="up-section up-section-alt srv-listing" id="our-services">
        <div className="up-container">
          <div className="srv-listing-head srv-reveal">
            <div>
              <span className="up-eyebrow">
                <span className="up-eyebrow-line" />
                Find Your Perfect Treatment
              </span>
              <h2 className="up-heading">
                Explore Our <em>Services.</em>
              </h2>
            </div>

            <div className="srv-controls">
              <div className="srv-search-box">
                <Search size={16} />
                <input
                  type="search"
                  placeholder="Search services..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  aria-label="Search services"
                />
              </div>
              <span className="srv-count-pill">
                {filteredServices.length}{" "}
                {filteredServices.length === 1 ? "Service" : "Services"}
              </span>
            </div>
          </div>

          {/* DYNAMIC CATEGORIES FILTER */}
          {categories.length > 2 && (
            <div className="srv-category-bar srv-reveal">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`srv-cat-pill ${
                    selectedCategory === cat ? "active" : ""
                  }`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {loading ? (
            <div className="srv-empty-state">
              <div className="srv-spinner" />
              <p>Loading our beauty services...</p>
            </div>
          ) : services.length === 0 ? (
            <div className="srv-empty-state">
              <h3>Coming Soon</h3>
              <p>Our services will be available shortly.</p>
            </div>
          ) : filteredServices.length === 0 ? (
            <div className="srv-empty-state">
              <h3>No Matching Services</h3>
              <p>Try clearing your search or choosing another category.</p>
              <button
                type="button"
                className="up-btn up-btn-outline"
                onClick={() => {
                  setSearch("");
                  setSelectedCategory("All");
                }}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="srv-grid">
              {filteredServices.map((item, index) => {
                const catLabel = getCategoryLabel(item.category);
                return (
                  <article
                    className="up-card srv-card srv-reveal"
                    key={item._id || index}
                  >
                    <Link
                      to={`/servicedetail/${item._id}`}
                      className="srv-card-media"
                    >
                      <img
                        src={
                          item.image ||
                          fallbackImages[index % fallbackImages.length]
                        }
                        alt={item.serviceName}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src =
                            fallbackImages[index % fallbackImages.length];
                        }}
                      />
                      <span className="srv-card-num">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      {catLabel && (
                        <span className="srv-card-cat">{catLabel}</span>
                      )}
                    </Link>

                    <div className="srv-card-body">
                      <Link
                        to={`/servicedetail/${item._id}`}
                        className="srv-card-title-link"
                      >
                        <h3>{item.serviceName}</h3>
                      </Link>

                      <p className="srv-card-desc">
                        {item.description ||
                          "Personalized salon care crafted for natural beauty and relaxation."}
                      </p>

                      <div className="srv-card-meta">
                        <strong className="srv-card-price">
                          {item.price !== undefined &&
                          item.price !== null &&
                          item.price !== ""
                            ? `₹${Number(item.price).toLocaleString("en-IN")}`
                            : "Price on consultation"}
                        </strong>

                        {item.duration && (
                          <span className="srv-card-duration">
                            <Clock size={14} />
                            {item.duration}
                          </span>
                        )}
                      </div>

                      <div className="srv-card-actions">
                        <Link
                          to={`/bookappointment/${item._id}`}
                          className="up-btn up-btn-gold srv-book-btn"
                        >
                          <span>Book Now</span>
                          <ArrowRight size={14} />
                        </Link>
                        <Link
                          to={`/servicedetail/${item._id}`}
                          className="srv-detail-link"
                        >
                          Details
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <style>{`
        .elora-services-page {
          background: var(--up-bg);
          color: var(--text);
        }

        .srv-reveal {
          opacity: 0;
          transform: translateY(22px);
          transition: opacity 0.65s ease, transform 0.65s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .srv-reveal.is-visible {
          opacity: 1;
          transform: translateY(0);
        }

        .srv-hero {
          background: var(--up-hero-grad);
          padding: clamp(36px, 5vw, 68px) 0 clamp(40px, 5vw, 64px);
        }

        .srv-hero-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          align-items: center;
          gap: clamp(30px, 5vw, 64px);
        }

        .srv-hero-title {
          font-size: clamp(40px, 5vw, 62px);
        }

        .srv-hero-tagline {
          font-family: var(--font-serif);
          font-style: italic;
          font-size: 22px;
          color: var(--primary);
          margin: 0 0 14px;
        }

        .srv-hero-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 14px;
          margin-top: 26px;
        }

        .srv-hero-visual {
          position: relative;
          height: 430px;
          max-width: 540px;
          width: 100%;
          margin: 0 auto;
        }

        .srv-visual-main {
          position: absolute;
          top: 0;
          right: 6%;
          width: 72%;
          height: 390px;
          border-radius: 200px 200px 20px 20px;
          overflow: hidden;
          border: 6px solid var(--ivory);
          box-shadow: var(--up-card-shadow);
          background: var(--champagne);
        }

        .srv-visual-card {
          position: absolute;
          overflow: hidden;
          border: 5px solid var(--ivory);
          border-radius: 16px;
          box-shadow: var(--up-card-shadow);
          background: var(--champagne);
          z-index: 2;
        }

        .srv-visual-one {
          width: 34%;
          height: 170px;
          left: 0;
          bottom: 12px;
        }

        .srv-visual-two {
          width: 30%;
          height: 138px;
          right: 0;
          bottom: 28px;
        }

        .srv-visual-main img,
        .srv-visual-card img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          transition: transform 0.7s ease;
        }

        .srv-hero-visual:hover img {
          transform: scale(1.04);
        }

        .srv-visual-badge {
          position: absolute;
          top: 14px;
          right: 0;
          z-index: 3;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 9px 15px;
          border-radius: 999px;
          background: var(--up-surface-glass);
          border: 1px solid var(--border);
          color: var(--primary);
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.6px;
          box-shadow: var(--up-card-shadow);
        }

        /* LISTING */
        .srv-listing-head {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 20px;
          flex-wrap: wrap;
          padding-bottom: 22px;
          border-bottom: 1px solid var(--border);
          margin-bottom: 24px;
        }

        .srv-listing-head .up-heading {
          font-size: clamp(28px, 3.4vw, 42px);
          margin-bottom: 0;
        }

        .srv-controls {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }

        .srv-search-box {
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 10px 16px;
          border-radius: 999px;
          background: var(--up-surface);
          border: 1px solid var(--border);
          color: var(--muted);
          min-width: 240px;
          transition: border-color 0.25s ease;
        }

        .srv-search-box:focus-within {
          border-color: var(--gold);
        }

        .srv-search-box input {
          border: none;
          outline: none;
          background: transparent;
          color: var(--text);
          font-size: 15px;
          width: 100%;
        }

        .srv-count-pill {
          padding: 9px 16px;
          border-radius: 999px;
          background: var(--up-surface-soft);
          border: 1px solid var(--border);
          color: var(--brown);
          font-size: 14px;
          font-weight: 600;
        }

        .srv-category-bar {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-bottom: 28px;
        }

        .srv-cat-pill {
          padding: 9px 19px;
          border-radius: 999px;
          border: 1px solid var(--border);
          background: var(--up-surface);
          color: var(--text);
          font-size: 14.5px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.25s ease;
        }

        .srv-cat-pill:hover {
          border-color: var(--gold);
          color: var(--primary);
        }

        .srv-cat-pill.active {
          background: var(--up-coffee-grad);
          color: #FFF8EF;
          border-color: transparent;
        }

        html[data-theme="dark"] .srv-cat-pill.active {
          background: var(--up-gold-grad);
          color: #1F140D;
        }

        .srv-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 28px;
        }

        .srv-card {
          display: flex;
          flex-direction: column;
        }

        .srv-card-media {
          position: relative;
          height: 250px;
          overflow: hidden;
          display: block;
          background: var(--champagne);
        }

        .srv-card-media img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          transition: transform 0.65s ease;
        }

        .srv-card:hover .srv-card-media img {
          transform: scale(1.06);
        }

        .srv-card-num {
          position: absolute;
          top: 12px;
          left: 12px;
          width: 34px;
          height: 34px;
          border-radius: 50%;
          background: var(--up-surface-glass);
          border: 1px solid var(--border);
          color: var(--brown);
          font-family: var(--font-serif);
          font-size: 12.5px;
          font-weight: 600;
          display: grid;
          place-items: center;
        }

        .srv-card-cat {
          position: absolute;
          top: 12px;
          right: 12px;
          padding: 5px 12px;
          border-radius: 999px;
          background: var(--up-surface-glass);
          border: 1px solid var(--border);
          color: var(--primary);
          font-size: 11px;
          font-weight: 600;
        }

        .srv-card-body {
          padding: 22px 24px 24px;
          display: flex;
          flex-direction: column;
          flex: 1;
        }

        .srv-card-title-link {
          text-decoration: none;
        }

        .srv-card-body h3 {
          font-family: var(--font-serif);
          color: var(--brown);
          font-size: 23.5px;
          font-weight: 600;
          margin: 0 0 8px;
          line-height: 1.3;
        }

        .srv-card-desc {
          color: var(--muted);
          font-size: 14.5px;
          line-height: 1.65;
          margin: 0 0 16px;
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .srv-card-meta {
          margin-top: auto;
          padding-top: 14px;
          border-top: 1px solid var(--border);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 18px;
        }

        .srv-card-price {
          font-family: var(--font-serif);
          color: var(--primary);
          font-size: 22px;
          font-weight: 700;
        }

        .srv-card-duration {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: var(--muted);
          font-size: 14px;
        }

        .srv-card-actions {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .srv-book-btn {
          flex: 1;
          padding: 11px 20px;
          font-size: 14.5px;
        }

        .srv-detail-link {
          padding: 11px 18px;
          border-radius: 999px;
          border: 1px solid var(--border);
          color: var(--brown);
          font-size: 14.5px;
          font-weight: 600;
          text-decoration: none;
          transition: all 0.25s ease;
        }

        .srv-detail-link:hover {
          border-color: var(--gold);
          background: var(--champagne);
        }

        .srv-empty-state {
          text-align: center;
          padding: 54px 24px;
          background: var(--up-surface);
          border: 1px solid var(--border);
          border-radius: 20px;
          color: var(--muted);
        }

        .srv-empty-state h3 {
          font-family: var(--font-serif);
          color: var(--brown);
          font-size: 26px;
          margin: 0 0 8px;
        }

        .srv-empty-state p {
          margin: 0 0 18px;
        }

        .srv-spinner {
          width: 34px;
          height: 34px;
          margin: 0 auto 12px;
          border: 2px solid var(--border);
          border-top-color: var(--primary);
          border-radius: 50%;
          animation: srvSpin 0.8s linear infinite;
        }

        @keyframes srvSpin {
          to {
            transform: rotate(360deg);
          }
        }

        @media (max-width: 1024px) {
          .srv-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 22px;
          }
        }

        @media (max-width: 900px) {
          .srv-hero-grid {
            grid-template-columns: 1fr;
          }

          .srv-hero-visual {
            height: 360px;
          }

          .srv-visual-main {
            height: 330px;
          }
        }

        @media (max-width: 640px) {
          .srv-search-box {
            min-width: 100%;
          }

          .srv-grid {
            grid-template-columns: 1fr;
            gap: 20px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .srv-reveal {
            opacity: 1;
            transform: none;
            transition: none;
          }
        }
      `}</style>
    </main>
  );
}
