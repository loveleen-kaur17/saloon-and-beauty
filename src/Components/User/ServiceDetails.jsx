
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { SingleService } from "../../services/AdminService";

export default function ServiceDetails() {
  const { id } = useParams();

  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchService = async () => {
      try {
        setLoading(true);

        const res = await SingleService({ _id: id });

        if (res.data.success || res.data.status) {
          setService(res.data.data);
        } else {
          toast.error("Service not found");
        }
      } catch (error) {
        console.log(error);
        toast.error("Unable to load service details");
      } finally {
        setLoading(false);
      }
    };

    fetchService();
  }, [id]);

  if (loading) {
    return (
      <div className="elora-detail-loading">
        <div className="elora-loader"></div>
        <p>Preparing your beauty experience...</p>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="elora-detail-empty">
        <h2>Service Not Found</h2>
        <Link to="/services">Back to Services</Link>
      </div>
    );
  }

  return (
    <>
      <style>{`

/* =========================================
   ELORA SERVICE DETAILS
   LUXURY EDITORIAL DESIGN
========================================= */

.elora-detail {
  --cream: #F8F3EB;
  --ivory: #FBF8F2;
  --champagne: #EDE1D1;
  --sand: #E7D8C6;
  --gold: #B89462;
  --gold-light: #D9BD91;
  --mocha: #574438;
  --brown: #786351;
  --muted: #88796B;
  --line: #DCCDB9;

  width: 100%;
  min-height: 80vh;
  overflow: hidden;
  background: var(--cream);
  color: var(--mocha);
  font-family: Georgia, "Times New Roman", serif;
}

.elora-detail *,
.elora-detail *::before,
.elora-detail *::after {
  box-sizing: border-box;
}

.elora-detail a {
  text-decoration: none;
}

/* =========================================
   MAIN WRAPPER
========================================= */

.elora-detail-inner {
  max-width: 1450px;
  margin: auto;
  padding: 20px 7% 65px;
}

/* =========================================
   BREADCRUMB
========================================= */

.elora-breadcrumb {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 27px;

  font: 10px Arial, sans-serif;
  letter-spacing: 1.5px;
  color: var(--muted);
  text-transform: uppercase;
}

.elora-breadcrumb a {
  color: var(--gold);
  transition: color .3s ease;
}

.elora-breadcrumb a:hover {
  color: var(--mocha);
}

.elora-breadcrumb span:last-child {
  color: var(--mocha);
}

/* =========================================
   EDITORIAL MAIN GRID
========================================= */

.editorial-layout {
  display: grid;
  grid-template-columns: 1.04fr .96fr;
  align-items: center;
  gap: 85px;
}

/* =========================================
   IMAGE COMPOSITION
========================================= */

.editorial-visual {
  position: relative;
  width: 100%;
  height: 540px;
  padding: 0 25px 20px 0;
}

/* Outer frame */

.visual-outline {
  position: absolute;
  inset: 13px 12px 5px 12px;
  border: 1px solid var(--gold);
  transform: translate(12px, 12px);
}

/* Main image */

.visual-photo {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  z-index: 1;

  background: var(--champagne);
  border-radius: 150px 150px 3px 3px;
}

.visual-photo img {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
  object-position: center 15%;
}

.editorial-visual:hover .visual-photo img {
  transform: scale(1.055);
}

/* Image overlay */

.photo-shade {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to top,
    rgba(45, 31, 23, .40),
    transparent 40%
  );
  pointer-events: none;
}

/* Top image label */

.photo-top-label {
  position: absolute;
  top: 25px;
  left: 25px;
  z-index: 2;

  color: white;
  font: 9px Arial, sans-serif;
  letter-spacing: 2.5px;
}

/* Bottom image text */

.photo-bottom-text {
  position: absolute;
  bottom: 32px;
  left: 30px;
  z-index: 2;

  color: #fff;
  font: 9px Arial, sans-serif;
  letter-spacing: 3px;
}

/* Round ELORA seal */

.elora-seal {
  position: absolute;
  top: 35px;
  right: -25px;
  z-index: 3;

  width: 88px;
  height: 88px;
  border-radius: 50%;

  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  background: var(--ivory);
  border: 1px solid var(--gold);

  box-shadow: 0 8px 25px rgba(87,68,56,.10);
}

.elora-seal span {
  color: var(--gold);
  font-size: 24px;
  line-height: 1;
}

.elora-seal small {
  margin-top: 5px;
  font: 8px Arial, sans-serif;
  letter-spacing: 1.5px;
  color: var(--mocha);
}

/* Floating caption */

.floating-caption {
  position: absolute;
  right: -28px;
  bottom: 55px;
  z-index: 3;

  width: 195px;
  padding: 18px 20px;

  background: var(--ivory);
  border-left: 2px solid var(--gold);

  box-shadow: 0 12px 35px rgba(87,68,56,.12);
}

.floating-caption strong {
  display: block;
  font: 400 16px Georgia, serif;
  color: var(--mocha);
  margin-bottom: 6px;
}

.floating-caption p {
  margin: 0;
  font: 11px/1.6 Arial, sans-serif;
  color: var(--muted);
}

/* Vertical text */

.visual-vertical-text {
  position: absolute;
  left: -23px;
  bottom: 70px;
  z-index: 2;

  writing-mode: vertical-rl;
  transform: rotate(180deg);

  font: 9px Arial, sans-serif;
  letter-spacing: 3px;
  color: var(--gold);
}

/* =========================================
   RIGHT CONTENT
========================================= */

.editorial-info {
  padding: 15px 0;
  max-width: 490px;
}

/* Overline */

.info-overline {
  display: inline-flex;
  align-items: center;
  gap: 12px;

  font: 600 10px Arial, sans-serif;
  letter-spacing: 2.8px;
  color: var(--gold);
  text-transform: uppercase;
}

.info-overline::before {
  content: "";
  width: 30px;
  height: 1px;
  background: var(--gold);
}

/* Service title */

.editorial-info h1 {
  font-family: Georgia, "Times New Roman", serif;
  font-size: clamp(42px, 4.5vw, 58px);
  line-height: 1.12;
  font-weight: 400;
  letter-spacing: -1px;

  color: var(--mocha);
  margin: 23px 0 20px;

  overflow-wrap: anywhere;
}

.editorial-info h1 em {
  color: var(--gold);
  font-weight: 400;
  font-style: italic;
}

/* Description */

.info-description {
  max-width: 440px;
  font: 14px/1.9 Arial, sans-serif;
  color: var(--muted);
  margin: 0;
}

/* =========================================
   DETAILS ROW
========================================= */

.info-details {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 25px;

  margin-top: 34px;
  padding: 22px 0;

  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
}

.info-detail-item {
  display: flex;
  align-items: flex-start;
  gap: 13px;
}

.detail-icon {
  width: 34px;
  height: 34px;
  flex-shrink: 0;

  display: flex;
  align-items: center;
  justify-content: center;

  border: 1px solid rgba(184,148,98,.5);
  border-radius: 50%;

  color: var(--gold);
  font-size: 15px;
}

.info-detail-item strong {
  display: block;
  font: 600 10px Arial, sans-serif;
  letter-spacing: 1.5px;
  color: var(--mocha);
  margin: 2px 0 6px;
}

.info-detail-item p {
  margin: 0;
  font: 12px/1.7 Arial, sans-serif;
  color: var(--muted);
}

/* =========================================
   PRICE
========================================= */

.info-price {
  margin-top: 27px;
}

.info-price small {
  display: block;
  font: 600 9px Arial, sans-serif;
  letter-spacing: 2.5px;
  color: var(--gold);
  margin-bottom: 8px;
  text-transform: uppercase;
}

.info-price h2 {
  margin: 0;
  font: 400 38px Georgia, serif;
  color: var(--mocha);
}

.info-price h2 span {
  font: 12px Arial, sans-serif;
  color: var(--muted);
}

/* =========================================
   BUTTONS
========================================= */

.info-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 25px;
  margin-top: 29px;
}

.editorial-book-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 22px;

  padding: 16px 24px;

  background: var(--mocha);
  border: 1px solid var(--mocha);

  color: var(--cream);

  font: 600 10px Arial, sans-serif;
  letter-spacing: 2px;
  text-transform: uppercase;

  transition: all .35s ease;
}

.editorial-book-btn span {
  font-size: 16px;
  transition: transform .3s ease;
}

.editorial-book-btn:hover {
  background: transparent;
  color: var(--mocha);
}

.editorial-book-btn:hover span {
  transform: translate(4px, -3px);
}

.editorial-back {
  display: inline-flex;
  align-items: center;
  gap: 9px;

  color: var(--muted);
  font: 10px Arial, sans-serif;
  letter-spacing: 1px;
  text-transform: uppercase;

  transition: color .3s ease;
}

.editorial-back:hover {
  color: var(--gold);
}

/* =========================================
   BOTTOM FOOTER
========================================= */

.editorial-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;

  margin-top: 55px;
  padding-top: 18px;

  border-top: 1px solid var(--line);

  color: var(--muted);
  font: 9px Arial, sans-serif;
  letter-spacing: 2px;
}

/* =========================================
   LOADING
========================================= */

.elora-detail-loading,
.elora-detail-empty {
  min-height: 65vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 15px;

  background: var(--cream);
  color: var(--mocha);
  font-family: Georgia, serif;
}

.elora-detail-loading p {
  font: 12px Arial, sans-serif;
  letter-spacing: 1px;
  color: var(--muted);
}

.elora-loader {
  width: 35px;
  height: 35px;
  border: 2px solid var(--champagne);
  border-top-color: var(--gold);
  border-radius: 50%;
  animation: eloraSpin .8s linear infinite;
}

@keyframes eloraSpin {
  to {
    transform: rotate(360deg);
  }
}

.elora-detail-empty h2 {
  font-size: 32px;
  font-weight: 400;
}

.elora-detail-empty a {
  color: var(--gold);
  font: 12px Arial, sans-serif;
}

/* =========================================
   TABLET
========================================= */

@media (max-width: 1000px) {

  .elora-detail-inner {
    padding: 25px 5% 55px;
  }

  .editorial-layout {
    gap: 45px;
  }

  .editorial-visual {
    height: 480px;
  }

  .editorial-info h1 {
    font-size: 45px;
  }

  .floating-caption {
    right: -15px;
  }

}

/* =========================================
   MOBILE
========================================= */

@media (max-width: 700px) {

  .elora-detail-inner {
    padding: 18px 6% 45px;
  }

  .elora-breadcrumb {
    margin-bottom: 23px;
    font-size: 9px;
  }

  .editorial-layout {
    grid-template-columns: 1fr;
    gap: 38px;
  }

  .editorial-visual {
    height: 410px;
    margin: 0 10px 0 8px;
    padding-right: 15px;
  }

  .visual-photo {
    border-radius: 120px 120px 3px 3px;
  }

  .visual-outline {
    inset: 10px 5px 0 5px;
    transform: translate(9px, 10px);
  }

  .elora-seal {
    width: 75px;
    height: 75px;
    right: -10px;
    top: 25px;
  }

  .elora-seal span {
    font-size: 20px;
  }

  .floating-caption {
    width: 165px;
    right: -8px;
    bottom: 35px;
    padding: 14px 16px;
  }

  .floating-caption strong {
    font-size: 14px;
  }

  .floating-caption p {
    font-size: 10px;
  }

  .visual-vertical-text {
    left: -17px;
    font-size: 8px;
  }

  .editorial-info {
    max-width: 100%;
    padding: 0;
  }

  .editorial-info h1 {
    font-size: 35px;
    line-height: 1.2;
    margin: 17px 0 14px;
  }

  .info-overline {
    font-size: 9px;
  }

  .info-description {
    font-size: 13px;
    line-height: 1.8;
  }

  .info-details {
    margin-top: 25px;
    gap: 15px;
    padding: 18px 0;
  }

  .info-detail-item {
    gap: 9px;
  }

  .detail-icon {
    width: 30px;
    height: 30px;
    font-size: 13px;
  }

  .info-detail-item strong {
    font-size: 9px;
  }

  .info-detail-item p {
    font-size: 11px;
  }

  .info-price {
    margin-top: 23px;
  }

  .info-price h2 {
    font-size: 31px;
  }

  .info-actions {
    gap: 18px;
    margin-top: 24px;
  }

  .editorial-book-btn {
    padding: 14px 17px;
    font-size: 9px;
  }

  .editorial-back {
    font-size: 9px;
  }

  .editorial-footer {
    margin-top: 38px;
    font-size: 8px;
    letter-spacing: 1px;
  }

}



/* =========================================
   SMALL MOBILE
========================================= */

@media (max-width: 380px) {

  .editorial-visual {
    height: 340px;
  }

  .editorial-info h1 {
    font-size: 32px;
  }

  .info-details {
    grid-template-columns: 1fr;
    gap: 17px;
  }

  .info-actions {
    align-items: flex-start;
    flex-direction: column;
  }

  .floating-caption {
    width: 150px;
  }

}

/* =========================================
   REDUCED MOTION
========================================= */

@media (prefers-reduced-motion: reduce) {
  .elora-detail *,
  .elora-detail *::before,
  .elora-detail *::after {
    animation-duration: .01ms !important;
    transition-duration: .01ms !important;
  }
}

      `}</style>

      <main className="elora-detail">
        <div className="elora-detail-inner">

          {/* BREADCRUMB */}

          <div className="elora-breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <Link to="/services">Services</Link>
            <span>/</span>
            <span>{service.serviceName}</span>
          </div>

          {/* MAIN EDITORIAL CONTENT */}

          <section className="editorial-layout">

            {/* IMAGE SECTION */}

            <div className="editorial-visual">

              <div className="visual-outline"></div>

              <div className="visual-photo">

                <img
                  src={
                    service.image ||
                    "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1000&q=85"
                  }
                  alt={service.serviceName}
                />

                <div className="photo-shade"></div>

                <span className="photo-top-label">
                  ELORA BEAUTY ACADEMY
                </span>

                <span className="photo-bottom-text">
                  BEAUTY · CARE · CONFIDENCE
                </span>

              </div>

              <div className="elora-seal">
                <span>✳</span>
                <small>ELORA</small>
              </div>

              <div className="floating-caption">
                <strong>Beauty, Refined.</strong>
                <p>A little care makes a beautiful difference.</p>
              </div>

              <span className="visual-vertical-text">
                THE ELORA EXPERIENCE
              </span>

            </div>

            {/* SERVICE INFORMATION */}

            <div className="editorial-info">

              <span className="info-overline">
                DISCOVER YOUR EXPERIENCE
              </span>

              <h1>
                {service.serviceName}
              </h1>

              <p className="info-description">
                {service.description}
              </p>

              {/* DETAILS */}

              <div className="info-details">

                <div className="info-detail-item">

                  <div className="detail-icon">
                    ✧
                  </div>

                  <div>
                    <strong>EXPERIENCE</strong>
                    <p>Professional Beauty Care</p>
                  </div>

                </div>

                <div className="info-detail-item">

                  <div className="detail-icon">
                    ♡
                  </div>

                  <div>
                    <strong>OUR PROMISE</strong>
                    <p>Care in Every Detail</p>
                  </div>

                </div>

              </div>

              {/* PRICE */}

              <div className="info-price">

                <small>Service Investment</small>

                <h2>
                  ₹{service.price}
                  <span> / session</span>
                </h2>

              </div>

              {/* ACTIONS */}

              <div className="info-actions">

                <Link
                  to={`/bookappointment/${service._id}`}
                  state={{ service }}
                  className="editorial-book-btn"
                >
                  BOOK YOUR APPOINTMENT
                  <span>↗</span>
                </Link>

                <Link
                  to="/services"
                  className="editorial-back"
                >
                  ← Back to Services
                </Link>

              </div>

            </div>

          </section>

          {/* FOOTER */}

          <div className="editorial-footer">
            <span>ELORA BEAUTY ACADEMY</span>
            <span>BEAUTY · CARE · CONFIDENCE</span>
            <span>MADE WITH ELEGANCE</span>
          </div>

        </div>
      </main>
    </>
  );
}
