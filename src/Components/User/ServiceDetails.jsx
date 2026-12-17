import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { toast } from "react-toastify";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Heart,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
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

        if (res.data?.success || res.data?.status) {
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
      <div className="elora-sd-state">
        <div className="elora-sd-spinner" />
        <p>Preparing your beauty experience...</p>
        <style>{`
          .elora-sd-state {
            min-height: 68vh;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 14px;
            background: var(--up-bg);
            color: var(--muted);
          }
          .elora-sd-spinner {
            width: 36px;
            height: 36px;
            border: 2px solid var(--border);
            border-top-color: var(--primary);
            border-radius: 50%;
            animation: sdSpin 0.8s linear infinite;
          }
          @keyframes sdSpin { to { transform: rotate(360deg); } }
        `}</style>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="elora-sd-empty">
        <h2>Service Not Found</h2>
        <p>The service you are looking for is unavailable.</p>
        <Link to="/services" className="up-btn up-btn-primary">
          <ArrowLeft size={16} />
          <span>Back to Services</span>
        </Link>
        <style>{`
          .elora-sd-empty {
            min-height: 68vh;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 12px;
            padding: 40px 20px;
            text-align: center;
            background: var(--up-bg);
            color: var(--brown);
          }
          .elora-sd-empty h2 {
            font-family: var(--font-serif);
            font-size: 32px;
            margin: 0;
          }
          .elora-sd-empty p {
            color: var(--muted);
            margin: 0 0 8px;
          }
        `}</style>
      </div>
    );
  }

  const categoryLabel =
    typeof service.category === "object"
      ? service.category?.categoryName
      : service.category;

  return (
    <>
      <main className="elora-sd-page">
        <div className="up-container">
          {/* BREADCRUMB */}
          <nav className="elora-sd-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <Link to="/services">Services</Link>
            <span>/</span>
            <span>{service.serviceName}</span>
          </nav>

          {/* MAIN LAYOUT */}
          <section className="elora-sd-layout">
            {/* LEFT VISUAL */}
            <div className="elora-sd-visual">
              <div className="elora-sd-outline" aria-hidden="true" />
              <div className="elora-sd-photo">
                <img
                  src={service.image || "/images/bridalmakeup.jpg"}
                  alt={service.serviceName}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = "/images/bridalmakeup.jpg";
                  }}
                />
                <div className="elora-sd-shade" />
                {categoryLabel && (
                  <span className="elora-sd-top-pill">{categoryLabel}</span>
                )}
              </div>

              <div className="elora-sd-seal" aria-hidden="true">
                <Sparkles size={18} />
                <small>ELORA</small>
              </div>

              <div className="elora-sd-caption">
                <strong>Beauty, Refined.</strong>
                <p>A little care makes a beautiful difference.</p>
              </div>
            </div>

            {/* RIGHT INFO */}
            <div className="elora-sd-info">
              <span className="up-eyebrow">
                <span className="up-eyebrow-line" />
                Discover Your Experience
              </span>

              <h1 className="up-heading elora-sd-title">
                {service.serviceName}
              </h1>

              <p className="elora-sd-desc">{service.description}</p>

              {/* HIGHLIGHTS */}
              <div className="elora-sd-details-grid">
                <div className="elora-sd-detail-box">
                  <span className="elora-sd-icon">
                    <Sparkles size={17} />
                  </span>
                  <div>
                    <strong>Experience</strong>
                    <p>Professional Beauty Care</p>
                  </div>
                </div>

                {service.duration ? (
                  <div className="elora-sd-detail-box">
                    <span className="elora-sd-icon">
                      <Clock size={17} />
                    </span>
                    <div>
                      <strong>Duration</strong>
                      <p>{service.duration}</p>
                    </div>
                  </div>
                ) : (
                  <div className="elora-sd-detail-box">
                    <span className="elora-sd-icon">
                      <Heart size={17} />
                    </span>
                    <div>
                      <strong>Our Promise</strong>
                      <p>Care in Every Detail</p>
                    </div>
                  </div>
                )}

                <div className="elora-sd-detail-box">
                  <span className="elora-sd-icon">
                    <ShieldCheck size={17} />
                  </span>
                  <div>
                    <strong>Standards</strong>
                    <p>Hygienic Luxury Studio</p>
                  </div>
                </div>

                {categoryLabel && (
                  <div className="elora-sd-detail-box">
                    <span className="elora-sd-icon">
                      <Heart size={17} />
                    </span>
                    <div>
                      <strong>Category</strong>
                      <p>{categoryLabel}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* PRICE CARD */}
              <div className="elora-sd-price-box">
                <div>
                  <small>Service Investment</small>
                  <h2>
                    ₹{Number(service.price || 0).toLocaleString("en-IN")}
                    <span> / session</span>
                  </h2>
                </div>
              </div>

              {/* ACTIONS */}
              <div className="elora-sd-actions">
                <Link
                  to={`/bookappointment/${service._id}`}
                  state={{ service }}
                  className="up-btn up-btn-primary"
                >
                  <span>Book Your Appointment</span>
                  <ArrowRight size={16} />
                </Link>

                <Link to="/services" className="up-btn up-btn-outline">
                  <ArrowLeft size={16} />
                  <span>Back to Services</span>
                </Link>
              </div>
            </div>
          </section>
        </div>
      </main>

      <style>{`
        .elora-sd-page {
          background: var(--up-bg);
          padding: clamp(28px, 4vw, 52px) 0 clamp(56px, 6vw, 88px);
          min-height: 75vh;
        }

        .elora-sd-breadcrumb {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
          margin-bottom: 28px;
          font-size: 12.5px;
          color: var(--muted);
        }

        .elora-sd-breadcrumb a {
          color: var(--primary);
          text-decoration: none;
          font-weight: 600;
        }

        .elora-sd-breadcrumb a:hover {
          color: var(--brown);
        }

        .elora-sd-layout {
          display: grid;
          grid-template-columns: 1fr 1fr;
          align-items: center;
          gap: clamp(32px, 5vw, 72px);
        }

        .elora-sd-visual {
          position: relative;
          height: 510px;
          padding-right: 20px;
        }

        .elora-sd-outline {
          position: absolute;
          inset: 14px 4px 4px 16px;
          border: 1px solid var(--gold);
          border-radius: 170px 170px 20px 20px;
          pointer-events: none;
        }

        .elora-sd-photo {
          position: relative;
          width: 100%;
          height: 100%;
          border-radius: 170px 170px 20px 20px;
          overflow: hidden;
          background: var(--champagne);
          border: 6px solid var(--ivory);
          box-shadow: var(--up-card-shadow);
        }

        .elora-sd-photo img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          transition: transform 0.75s ease;
        }

        .elora-sd-visual:hover .elora-sd-photo img {
          transform: scale(1.05);
        }

        .elora-sd-shade {
          position: absolute;
          inset: 0;
          background: linear-gradient(to top, rgba(43, 23, 13, 0.42), transparent 45%);
          pointer-events: none;
        }

        .elora-sd-top-pill {
          position: absolute;
          top: 24px;
          left: 24px;
          padding: 7px 15px;
          border-radius: 999px;
          background: var(--up-surface-glass);
          border: 1px solid var(--border);
          color: var(--brown);
          font-size: 11.5px;
          font-weight: 700;
          letter-spacing: 0.6px;
        }

        .elora-sd-seal {
          position: absolute;
          top: 32px;
          right: -6px;
          z-index: 3;
          width: 82px;
          height: 82px;
          border-radius: 50%;
          background: var(--up-surface);
          border: 1px solid var(--gold);
          box-shadow: var(--up-card-shadow);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 4px;
          color: var(--primary);
        }

        .elora-sd-seal small {
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 1.5px;
          color: var(--brown);
        }

        .elora-sd-caption {
          position: absolute;
          right: -8px;
          bottom: 42px;
          z-index: 3;
          width: 210px;
          padding: 16px 18px;
          background: var(--up-surface);
          border: 1px solid var(--border);
          border-left: 3px solid var(--gold);
          border-radius: 12px;
          box-shadow: var(--up-card-shadow);
        }

        .elora-sd-caption strong {
          display: block;
          font-family: var(--font-serif);
          color: var(--brown);
          font-size: 16px;
          margin-bottom: 4px;
        }

        .elora-sd-caption p {
          margin: 0;
          color: var(--muted);
          font-size: 12px;
          line-height: 1.5;
        }

        .elora-sd-title {
          font-size: clamp(34px, 4.2vw, 52px);
        }

        .elora-sd-desc {
          color: var(--muted);
          font-size: 15.5px;
          line-height: 1.85;
          margin: 0 0 26px;
        }

        .elora-sd-details-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
          padding: 20px 0;
          border-top: 1px solid var(--border);
          border-bottom: 1px solid var(--border);
          margin-bottom: 24px;
        }

        .elora-sd-detail-box {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 12px;
          border-radius: 14px;
          background: var(--up-surface);
          border: 1px solid var(--border);
        }

        .elora-sd-icon {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: var(--up-surface-soft);
          color: var(--primary);
          display: grid;
          place-items: center;
          flex-shrink: 0;
        }

        .elora-sd-detail-box strong {
          display: block;
          font-size: 11px;
          letter-spacing: 1px;
          text-transform: uppercase;
          color: var(--primary);
          margin-bottom: 3px;
        }

        .elora-sd-detail-box p {
          margin: 0;
          font-size: 13.5px;
          color: var(--brown);
          font-weight: 500;
        }

        .elora-sd-price-box {
          padding: 18px 22px;
          border-radius: 16px;
          background: var(--up-surface-soft);
          border: 1px solid var(--border);
          margin-bottom: 24px;
        }

        .elora-sd-price-box small {
          display: block;
          color: var(--primary);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 1.6px;
          text-transform: uppercase;
          margin-bottom: 4px;
        }

        .elora-sd-price-box h2 {
          margin: 0;
          font-family: var(--font-serif);
          color: var(--brown);
          font-size: 34px;
          font-weight: 700;
        }

        .elora-sd-price-box h2 span {
          font-family: var(--font-sans);
          font-size: 13px;
          font-weight: 500;
          color: var(--muted);
        }

        .elora-sd-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 14px;
        }

        @media (max-width: 900px) {
          .elora-sd-layout {
            grid-template-columns: 1fr;
          }

          .elora-sd-visual {
            height: 410px;
            max-width: 480px;
            width: 100%;
            margin: 0 auto;
          }
        }

        @media (max-width: 560px) {
          .elora-sd-visual {
            height: 350px;
            padding-right: 10px;
          }

          .elora-sd-caption {
            right: 0;
            bottom: 20px;
            width: 175px;
            padding: 12px 14px;
          }

          .elora-sd-details-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </>
  );
}
