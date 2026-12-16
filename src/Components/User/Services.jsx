
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { AllServices } from "../../services/AdminService";

export default function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  const fallbackImages = [
    "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=900&q=85",
    "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=900&q=85",
    "https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?w=900&q=85",
  ];

  useEffect(() => {
    fetchServices();
  }, []);

  // Reveal animation also observes cards after API data loads
  useEffect(() => {
    const elements = document.querySelectorAll(
      ".elora-services .service-reveal"
    );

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
  }, [services, loading]);

  const fetchServices = async () => {
    try {
      const res = await AllServices();

      if (
        res.data.status === true ||
        res.data.success === true
      ) {
        setServices(res.data.data || []);
      }
    } catch (error) {
      toast.error("Unable to load services");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`

/* =========================================
   ELORA SERVICES - GLOBAL
========================================= */

.elora-services {
  --cream: #F8F3EB;
  --ivory: #FBF8F2;
  --champagne: #EDE1D1;
  --gold: #B89462;
  --gold-light: #D9BD91;
  --mocha: #574438;
  --brown: #786351;
  --muted: #88796B;
  --line: #DCCDB9;

  width: 100%;
  overflow: hidden;
  background: var(--cream);
  color: var(--mocha);
  font-family: Arial, sans-serif;
}

.elora-services *,
.elora-services *::before,
.elora-services *::after {
  box-sizing: border-box;
}

/* =========================================
   HERO SECTION
========================================= */

.elora-services .service-intro {
  position: relative;
  padding: 65px 7% 0;
  background: var(--cream);
}

.elora-services .service-intro-grid {
  display: grid;
  grid-template-columns: 0.9fr 1.1fr;
  align-items: center;
  gap: 65px;
  max-width: 1450px;
  min-height: 475px;
  margin: auto;
}

/* HERO CONTENT */

.elora-services .service-intro-content {
  max-width: 510px;
  padding: 15px 0 30px;
  position: relative;
  z-index: 2;
}

.elora-services .service-eyebrow {
  display: flex;
  align-items: center;
  gap: 11px;
  color: var(--gold);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 3px;
  text-transform: uppercase;
  margin-bottom: 22px;
}

.elora-services .service-eyebrow::before {
  content: "";
  width: 32px;
  height: 1px;
  background: var(--gold);
  flex-shrink: 0;
}

.elora-services .service-intro-content h1 {
  font-family: Georgia, serif;
  font-size: clamp(52px, 5.5vw, 77px);
  line-height: 1.02;
  letter-spacing: -2.5px;
  font-weight: 400;
  color: var(--mocha);
  margin: 0 0 17px;
}

.elora-services .service-intro-content h1 em {
  color: var(--gold);
  font-weight: 400;
  font-style: italic;
}

.elora-services .service-intro-subtitle {
  font-family: Georgia, serif;
  font-size: 23px;
  color: var(--brown);
  margin-bottom: 15px;
}

.elora-services .service-intro-description {
  max-width: 420px;
  font-size: 13px;
  line-height: 1.9;
  color: var(--muted);
  margin: 0;
}

.elora-services .service-intro-bottom {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 24px;
  margin-top: 27px;
}

.elora-services .service-explore-link {
  display: inline-flex;
  align-items: center;
  gap: 17px;
  padding: 13px 20px;
  border: 1px solid var(--gold);
  color: var(--mocha);
  font-size: 10px;
  letter-spacing: 1.5px;
  text-decoration: none;
  transition: 0.3s ease;
}

.elora-services .service-explore-link span {
  font-size: 15px;
  transition: transform 0.3s ease;
}

.elora-services .service-explore-link:hover {
  background: var(--mocha);
  border-color: var(--mocha);
  color: var(--ivory);
}

.elora-services .service-explore-link:hover span {
  transform: translate(3px, -3px);
}

.elora-services .service-intro-note {
  color: var(--muted);
  font-size: 9px;
  letter-spacing: 1.5px;
}

/* =========================================
   HERO IMAGE COMPOSITION
========================================= */

.elora-services .service-intro-visual {
  position: relative;
  width: 100%;
  height: 445px;
  max-width: 600px;
  margin-left: auto;
}

.elora-services .service-visual-main {
  position: absolute;
  width: 72%;
  height: 405px;
  top: 0;
  right: 5%;
  overflow: hidden;
  border-radius: 48% 48% 0 0;
  background: var(--champagne);
}

.elora-services .service-visual-main img,
.elora-services .service-visual-small img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.8s ease;
}

.elora-services .service-visual-main img {
  object-position: center;
}

.elora-services .service-visual-small {
  position: absolute;
  z-index: 2;
  overflow: hidden;
  border: 7px solid var(--cream);
  background: var(--champagne);
}

.elora-services .service-visual-one {
  width: 35%;
  height: 190px;
  left: 0;
  bottom: 4px;
}

.elora-services .service-visual-two {
  width: 29%;
  height: 145px;
  right: 0;
  bottom: 35px;
  border-width: 6px;
}

.elora-services .service-intro-visual:hover img {
  transform: scale(1.045);
}

.elora-services .service-visual-caption {
  position: absolute;
  z-index: 3;
  right: 0;
  top: 0;
  padding: 11px 14px;
  background: var(--ivory);
  color: var(--gold);
  font-family: Georgia, serif;
  font-size: 10px;
  letter-spacing: 2px;
}

/* HERO DIVIDER */

.elora-services .service-intro-divider {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  max-width: 1450px;
  margin: 28px auto 0;
  padding: 17px 0;
  border-top: 1px solid var(--line);
  color: var(--muted);
  font-size: 9px;
  letter-spacing: 1.8px;
}

/* =========================================
   SERVICE LISTING
========================================= */

.elora-services .service-listing {
  padding: 43px 7% 90px;
  background: var(--ivory);
}

.elora-services .service-listing-heading {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 25px;
  max-width: 1450px;
  margin: 0 auto 30px;
  padding-bottom: 19px;
  border-bottom: 1px solid var(--line);
}

.elora-services .service-listing-heading .service-eyebrow {
  margin-bottom: 12px;
}

.elora-services .service-listing-heading h2 {
  font-family: Georgia, serif;
  font-weight: 400;
  font-size: clamp(32px, 3.5vw, 44px);
  line-height: 1.15;
  color: var(--mocha);
  margin: 0;
}

.elora-services .service-listing-heading h2 em {
  color: var(--gold);
  font-weight: 400;
}

.elora-services .service-listing-heading > p {
  max-width: 280px;
  color: var(--muted);
  font-size: 12px;
  line-height: 1.8;
  margin: 0 0 4px;
}

/* =========================================
   SERVICE CARDS GRID
========================================= */

.elora-services .service-cards-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 25px;
  max-width: 1450px;
  margin: auto;
  align-items: stretch;
}

/* =========================================
   SERVICE CARD
========================================= */

.elora-services .service-item-card {
  position: relative;
  min-width: 0;
  padding: 9px;
  background: #FBF8F2;
  border: 1px solid #E7DCCB;
  overflow: hidden;
  transition:
    transform 0.4s ease,
    box-shadow 0.4s ease,
    border-color 0.4s ease;
}

.elora-services .service-item-card:hover {
  transform: translateY(-6px);
  border-color: var(--gold-light);
  box-shadow: 0 16px 35px rgba(87, 68, 56, 0.11);
}

/* CARD IMAGE */

.elora-services .service-item-image {
  position: relative;
  width: 100%;
  height: 238px;
  overflow: hidden;
  background: var(--champagne);
}

.elora-services .service-item-image img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  transition: transform 0.7s ease;
}

.elora-services .service-item-card:hover .service-item-image img {
  transform: scale(1.06);
}

/* IMAGE NUMBER */

.elora-services .service-item-number {
  position: absolute;
  top: 13px;
  left: 13px;
  z-index: 2;
  width: 35px;
  height: 35px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: var(--ivory);
  color: var(--mocha);
  font-family: Georgia, serif;
  font-size: 12px;
}

/* CARD BODY */

.elora-services .service-item-body {
  padding: 17px 14px 13px;
}

.elora-services .service-item-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 11px;
}

.elora-services .service-item-category {
  color: var(--gold);
  font-size: 9px;
  letter-spacing: 1.8px;
  text-transform: uppercase;
}

.elora-services .service-item-price {
  color: var(--brown);
  font-size: 12px;
  white-space: nowrap;
}

.elora-services .service-item-body h3 {
  font-family: Georgia, serif;
  font-size: 23px;
  font-weight: 400;
  line-height: 1.3;
  color: var(--mocha);
  margin: 0 0 9px;
}

.elora-services .service-item-description {
  color: var(--muted);
  font-size: 12px;
  line-height: 1.75;
  margin: 0;
  min-height: 63px;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* CARD LINK */

.elora-services .service-item-link {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin-top: 16px;
  padding-bottom: 5px;
  border-bottom: 1px solid var(--gold);
  color: var(--mocha);
  text-decoration: none;
  font-size: 10px;
  letter-spacing: 1.2px;
  transition: color 0.3s ease, gap 0.3s ease;
}

.elora-services .service-item-link span:last-child {
  font-size: 14px;
}

.elora-services .service-item-link:hover {
  color: var(--gold);
  gap: 16px;
}

/* =========================================
   EMPTY / LOADING
========================================= */

.elora-services .service-empty {
  min-height: 190px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  color: var(--muted);
  font-family: Georgia, serif;
  font-size: 17px;
}

.elora-services .service-empty h3 {
  font-size: 28px;
  font-weight: 400;
  color: var(--mocha);
  margin: 0 0 8px;
}

/* =========================================
   SCROLL REVEAL
========================================= */

.elora-services .service-reveal {
  opacity: 0;
  transform: translateY(22px);
  transition:
    opacity 0.7s ease,
    transform 0.7s ease;
}

.elora-services .service-reveal.is-visible {
  opacity: 1;
  transform: translateY(0);
}

/* =========================================
   TABLET
========================================= */

@media (max-width: 1000px) {
  .elora-services .service-intro {
    padding-left: 5%;
    padding-right: 5%;
  }

  .elora-services .service-intro-grid {
    gap: 35px;
    min-height: 430px;
  }

  .elora-services .service-intro-visual {
    height: 380px;
  }

  .elora-services .service-visual-main {
    height: 345px;
  }

  .elora-services .service-visual-one {
    height: 160px;
  }

  .elora-services .service-visual-two {
    height: 125px;
  }

  .elora-services .service-listing {
    padding-left: 5%;
    padding-right: 5%;
  }

  .elora-services .service-cards-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 21px;
  }
}

/* =========================================
   MOBILE
========================================= */

@media (max-width: 650px) {
  .elora-services .service-intro {
    padding: 42px 6% 0;
  }

  .elora-services .service-intro-grid {
    grid-template-columns: 1fr;
    gap: 28px;
    min-height: auto;
  }

  .elora-services .service-intro-content {
    max-width: 100%;
    padding: 10px 0 0;
  }

  .elora-services .service-eyebrow {
    font-size: 9px;
    letter-spacing: 2px;
    margin-bottom: 17px;
  }

  .elora-services .service-intro-content h1 {
    font-size: clamp(43px, 12vw, 59px);
    letter-spacing: -1.8px;
  }

  .elora-services .service-intro-subtitle {
    font-size: 20px;
  }

  .elora-services .service-intro-description {
    font-size: 12px;
    line-height: 1.85;
  }

  .elora-services .service-intro-bottom {
    gap: 15px;
    margin-top: 22px;
  }

  .elora-services .service-intro-note {
    font-size: 8px;
  }

  .elora-services .service-intro-visual {
    width: 100%;
    height: 340px;
    margin: 0 auto;
  }

  .elora-services .service-visual-main {
    width: 76%;
    height: 310px;
    right: 4%;
  }

  .elora-services .service-visual-one {
    width: 37%;
    height: 145px;
    bottom: 0;
  }

  .elora-services .service-visual-two {
    width: 29%;
    height: 115px;
    bottom: 20px;
  }

  .elora-services .service-intro-divider {
    margin-top: 20px;
    padding: 14px 0;
    font-size: 7px;
    letter-spacing: 1px;
  }

  .elora-services .service-listing {
    padding: 35px 6% 60px;
  }

  .elora-services .service-listing-heading {
    display: block;
    margin-bottom: 23px;
  }

  .elora-services .service-listing-heading h2 {
    font-size: 33px;
  }

  .elora-services .service-listing-heading > p {
    margin-top: 12px;
    font-size: 11px;
  }

  .elora-services .service-cards-grid {
    grid-template-columns: 1fr;
    gap: 19px;
  }

  .elora-services .service-item-image {
    height: 235px;
  }

  .elora-services .service-item-body {
    padding: 16px 12px 13px;
  }

  .elora-services .service-item-body h3 {
    font-size: 21px;
  }

  .elora-services .service-item-description {
    font-size: 12px;
    min-height: auto;
  }
}

/* =========================================
   SMALL MOBILE
========================================= */

@media (max-width: 380px) {
  .elora-services .service-intro-visual {
    height: 295px;
  }

  .elora-services .service-visual-main {
    height: 270px;
  }

  .elora-services .service-visual-one {
    height: 125px;
  }

  .elora-services .service-visual-two {
    height: 100px;
  }

  .elora-services .service-intro-divider {
    font-size: 6px;
  }

  .elora-services .service-item-image {
    height: 215px;
  }
}

/* ACCESSIBILITY */

@media (prefers-reduced-motion: reduce) {
  .elora-services .service-reveal {
    opacity: 1;
    transform: none;
    transition: none;
  }

  .elora-services * {
    scroll-behavior: auto !important;
    transition-duration: 0.01ms !important;
  }
}

      `}</style>

      <main className="elora-services">

        {/* HERO SECTION */}

        <section className="service-intro">

          <div className="service-intro-grid">

            <div className="service-intro-content service-reveal">

              <span className="service-eyebrow">
                THE ELORA EXPERIENCE
              </span>

              <h1>
                THE ART
                <br />
                OF <em>BEAUTY.</em>
              </h1>

              <div className="service-intro-subtitle">
                Beauty that feels like you.
              </div>

              <p className="service-intro-description">
                Every detail matters when it comes to feeling your best.
                Explore our beauty services, thoughtfully designed to
                bring out your natural elegance and confidence.
              </p>

              <div className="service-intro-bottom">

                <a
                  href="#our-services"
                  className="service-explore-link"
                >
                  EXPLORE SERVICES <span>↗</span>
                </a>

                <span className="service-intro-note">
                  BEAUTY · CARE · CONFIDENCE
                </span>

              </div>

            </div>

            {/* HERO IMAGES */}

            <div className="service-intro-visual service-reveal">

              <div className="service-visual-main">
                <img
                  src="https://images.unsplash.com/photo-1560750588-73207b1ef5b8?w=1200&q=90"
                  alt="Luxury beauty treatment"
                />
              </div>

              <div className="service-visual-small service-visual-one">
                <img
                  src="https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=700&q=85"
                  alt="Skincare and beauty"
                />
              </div>

              <div className="service-visual-small service-visual-two">
                <img
                  src="https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=700&q=85"
                  alt="Beauty care"
                />
              </div>

              <span className="service-visual-caption">
                ELORA / BEAUTY
              </span>

            </div>

          </div>

          <div className="service-intro-divider">
            <span>ELORA BEAUTY ACADEMY</span>
            <span>YOUR BEAUTY, OUR PASSION</span>
            <span>01 — SERVICES</span>
          </div>

        </section>

        {/* SERVICES */}

        <section className="service-listing" id="our-services">

          <div className="service-listing-heading service-reveal">

            <div>

              <span className="service-eyebrow">
                FIND YOUR PERFECT TREATMENT
              </span>

              <h2>
                Explore Our <em>Services.</em>
              </h2>

            </div>

            <p>
              A collection of beauty experiences,
              created with care and attention to detail.
            </p>

          </div>

          {loading ? (

            <div className="service-empty">
              Loading services...
            </div>

          ) : services.length === 0 ? (

            <div className="service-empty">
              <h3>Coming Soon</h3>
              Our services will be available shortly.
            </div>

          ) : (

            <div className="service-cards-grid">

              {services.map((item, index) => (

                <article
                  className="service-item-card service-reveal"
                  key={item._id}
                >

                  <div className="service-item-image">

                    <img
                      src={
                        item.image ||
                        fallbackImages[index % fallbackImages.length]
                      }
                      alt={item.serviceName}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src =
                          fallbackImages[index % fallbackImages.length];
                      }}
                    />

                    <span className="service-item-number">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                  </div>

                  <div className="service-item-body">

                    <div className="service-item-top">

                      <span className="service-item-category">
                        ELORA BEAUTY
                      </span>

                      <span className="service-item-price">
                        {item.price !== undefined &&
                        item.price !== null &&
                        item.price !== ""
                          ? `₹ ${item.price}`
                          : ""}
                      </span>

                    </div>

                    <h3>{item.serviceName}</h3>

                    <p className="service-item-description">
                      {item.description}
                    </p>

                    <Link
                      to={`/servicedetail/${item._id}`}
                      className="service-item-link"
                    >
                      <span>VIEW SERVICE DETAILS</span>
                      <span>↗</span>
                    </Link>

                  </div>

                </article>

              ))}

            </div>

          )}

        </section>

      </main>
    </>
  );
}
