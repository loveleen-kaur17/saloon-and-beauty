import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart, Mail, MapPin, Phone } from "lucide-react";

const FacebookIcon = ({ size = 17 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

const InstagramIcon = ({ size = 17 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);
import { AllServices } from "../../services/AdminService";

export default function UserFooter() {
  const [services, setServices] = useState([]);

  useEffect(() => {
    let mounted = true;
    const loadServices = async () => {
      try {
        const res = await AllServices();
        if (
          mounted &&
          (res?.data?.success || res?.data?.status) &&
          Array.isArray(res?.data?.data)
        ) {
          setServices(
            res.data.data.filter((item) => item.isDelete !== true).slice(0, 5)
          );
        }
      } catch (err) {
        // Silently keep explore fallback links
      }
    };
    loadServices();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <>
      <footer className="elora-footer">
        <div className="elora-footer-curve" aria-hidden="true" />

        <div className="elora-footer-inner">
          <div className="elora-footer-grid">
            {/* BRAND COLUMN */}
            <div className="elora-footer-brand">
              <Link to="/" className="elora-footer-logo">
                <img
                  src="/images/Logo.png"
                  alt="Elora Beauty Academy"
                  className="elora-footer-logo-img"
                />
              </Link>

              <p className="elora-footer-tagline">
                Be Beautiful. Be Confident.
              </p>

              <p className="elora-footer-desc">
                A welcoming destination for beauty, self-care, and professional
                beauty education. Discover your confidence and celebrate your
                natural glow.
              </p>
            </div>

            {/* QUICK LINKS */}
            <div className="elora-footer-col">
              <h3>Quick Links</h3>
              <ul>
                <li>
                  <Link to="/">Home</Link>
                </li>
                <li>
                  <Link to="/about">About</Link>
                </li>
                <li>
                  <Link to="/services">Services</Link>
                </li>
                <li>
                  <Link to="/beauty">Beauty Academy</Link>
                </li>
                <li>
                  <Link to="/contact">Contact</Link>
                </li>
              </ul>
            </div>

            {/* SERVICES / EXPLORE */}
            <div className="elora-footer-col">
              <h3>{services.length > 0 ? "Our Services" : "Explore"}</h3>
              <ul>
                {services.length > 0 ? (
                  services.map((srv) => (
                    <li key={srv._id}>
                      <Link to={`/servicedetail/${srv._id}`}>
                        {srv.serviceName}
                      </Link>
                    </li>
                  ))
                ) : (
                  <>
                    <li>
                      <Link to="/services">Salon Services</Link>
                    </li>
                    <li>
                      <Link to="/beauty">Academy Courses</Link>
                    </li>
                    <li>
                      <Link to="/bookappointment">Book Appointment</Link>
                    </li>
                    <li>
                      <Link to="/review">Client Reviews</Link>
                    </li>
                    <li>
                      <Link to="/login">Customer Login</Link>
                    </li>
                  </>
                )}
              </ul>
            </div>

            {/* CONTACT & SOCIALS */}
            <div className="elora-footer-col">
              <h3>Contact Us</h3>

              <div className="elora-footer-contact-list">
                <a href="tel:9115761290" className="elora-footer-contact-item">
                  <Phone size={15} />
                  <span>9115761290, 9056672498</span>
                </a>

                <a
                  href="mailto:kaur17loveleen@gmail.com"
                  className="elora-footer-contact-item"
                >
                  <Mail size={15} />
                  <span>kaur17loveleen@gmail.com</span>
                </a>

                <a
                  href="mailto:sumitirani17@gmail.com"
                  className="elora-footer-contact-item"
                >
                  <Mail size={15} />
                  <span>sumitirani17@gmail.com</span>
                </a>

                <div className="elora-footer-contact-item">
                  <MapPin size={15} />
                  <span>Elora Beauty Salon &amp; Academy Studio</span>
                </div>
              </div>

              <h4 className="elora-footer-follow-title">Follow Us</h4>
              <div className="elora-footer-socials">
                <a
                  href="https://www.facebook.com/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook"
                >
                  <FacebookIcon size={17} />
                </a>
                <a
                  href="https://www.instagram.com/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                >
                  <InstagramIcon size={17} />
                </a>
              </div>
            </div>
          </div>

          <div className="elora-footer-bottom">
            <p>
              © {new Date().getFullYear()} Elora Beauty Academy. All Rights
              Reserved.
            </p>
            <p className="elora-footer-love">
              Crafted with <Heart size={13} fill="#D6A354" color="#D6A354" /> for
              Beauty Lovers
            </p>
          </div>
        </div>
      </footer>

      <style>{`
        .elora-footer {
          position: relative;
          margin-top: auto;
          flex-shrink: 0;
          width: 100%;
          background: var(--up-footer-bg);
          color: var(--up-footer-text);
          font-family: var(--font-sans);
          overflow: hidden;
          border-top: 2px solid rgba(214, 163, 84, 0.35);
        }

        .elora-footer-curve {
          position: absolute;
          top: -90px;
          right: -8%;
          width: 380px;
          height: 380px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(214, 163, 84, 0.14) 0%, transparent 68%);
          pointer-events: none;
        }

        .elora-footer-inner {
          position: relative;
          z-index: 1;
          width: min(95%, 1540px);
          max-width: 1540px;
          margin: 0 auto;
          padding: 58px clamp(14px, 1.8vw, 24px) 24px;
        }

        .elora-footer-grid {
          display: grid;
          grid-template-columns: 1.45fr 0.9fr 1fr 1.25fr;
          gap: 38px;
          padding-bottom: 42px;
        }

        .elora-footer-logo {
          display: inline-block;
          text-decoration: none;
        }

        .elora-footer-logo-img {
          height: 62px;
          width: auto;
          object-fit: contain;
          filter: brightness(1.18) contrast(1.05);
        }

        .elora-footer-tagline {
          margin: 10px 0 0;
          color: #E4BA75;
          font-family: var(--font-serif);
          font-style: italic;
          font-size: 16px;
        }

        .elora-footer-desc {
          margin: 16px 0 0;
          max-width: 310px;
          color: var(--up-footer-muted);
          font-size: 14.5px;
          line-height: 1.8;
        }

        .elora-footer-col h3 {
          margin: 0 0 18px;
          color: #E4BA75;
          font-family: var(--font-serif);
          font-size: 21px;
          font-weight: 500;
        }

        .elora-footer-col ul {
          list-style: none;
          margin: 0;
          padding: 0;
          display: flex;
          flex-direction: column;
          gap: 11px;
        }

        .elora-footer-col ul a {
          color: var(--up-footer-muted);
          text-decoration: none;
          font-size: 14.5px;
          display: inline-flex;
          align-items: center;
          gap: 7px;
          transition: all 0.25s ease;
        }

        .elora-footer-col ul a::before {
          content: "•";
          color: #D6A354;
          font-size: 14px;
        }

        .elora-footer-col ul a:hover {
          color: #FFF8EF;
          transform: translateX(4px);
        }

        .elora-footer-contact-list {
          display: flex;
          flex-direction: column;
          gap: 11px;
        }

        .elora-footer-contact-item {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          color: var(--up-footer-muted);
          font-size: 14.5px;
          line-height: 1.55;
          text-decoration: none;
          overflow-wrap: anywhere;
          transition: color 0.25s ease;
        }

        .elora-footer-contact-item svg {
          color: #D6A354;
          flex-shrink: 0;
          margin-top: 2px;
        }

        a.elora-footer-contact-item:hover {
          color: #FFF8EF;
        }

        .elora-footer-follow-title {
          margin: 22px 0 12px;
          color: #E4BA75;
          font-family: var(--font-serif);
          font-size: 16px;
          font-weight: 500;
        }

        .elora-footer-socials {
          display: flex;
          gap: 10px;
        }

        .elora-footer-socials a {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: rgba(255, 248, 239, 0.12);
          border: 1px solid rgba(214, 163, 84, 0.35);
          color: #FFF8EF;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          text-decoration: none;
          transition: all 0.3s ease;
        }

        .elora-footer-socials a:hover {
          background: #D6A354;
          color: #2A160B;
          transform: translateY(-2px);
        }

        .elora-footer-bottom {
          padding-top: 20px;
          border-top: 1px solid rgba(214, 163, 84, 0.22);
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
        }

        .elora-footer-bottom p {
          margin: 0;
          color: var(--up-footer-muted);
          font-size: 13.5px;
        }

        .elora-footer-love {
          display: inline-flex;
          align-items: center;
          gap: 5px;
        }

        @media (max-width: 960px) {
          .elora-footer-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 560px) {
          .elora-footer-inner {
            padding: 44px 20px 22px;
          }

          .elora-footer-grid {
            grid-template-columns: 1fr;
            gap: 28px;
          }
        }
      `}</style>
    </>
  );
}
