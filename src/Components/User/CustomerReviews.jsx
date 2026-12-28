import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
import { useScrollReveal } from "../../utils/scrollReveal";

export default function CustomerReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const sectionRef = useRef(null);

  useScrollReveal(sectionRef, ".elora-review-reveal", [reviews.length, loading]);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const response = await axios.get(
          "http://localhost:2000/api/reviews/approved"
        );

        const data = response.data;
        setReviews(
          Array.isArray(data)
            ? data
            : Array.isArray(data?.reviews)
              ? data.reviews
              : []
        );
      } catch (error) {
        console.error("Failed to load reviews:", error);
        setReviews([]);
      } finally {
        setLoading(false);
      }
    };

    fetchReviews();
  }, []);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? reviews.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev === reviews.length - 1 ? 0 : prev + 1));
  };

  const activeReview = reviews[activeIndex];
  const activeRating = activeReview
    ? Math.max(0, Math.min(5, Number(activeReview.rating) || 0))
    : 0;

  return (
    <>
      <section className="up-section up-section-alt elora-reviews" id="reviews" ref={sectionRef}>
        <div className="up-container">
          <div className="elora-reviews-header elora-review-reveal">
            <span className="up-eyebrow">
              <span className="up-eyebrow-line" />
              Kind Words
              <span className="up-eyebrow-line" />
            </span>

            <h2 className="up-heading elora-reviews-title">
              What Our Clients <em>Say</em>
            </h2>

            <p className="up-subtitle">
              Real stories and feedback shared by our clients about their Elora
              Beauty Academy experience.
            </p>
          </div>

          {loading ? (
            <div className="elora-reviews-state">
              <div className="elora-reviews-spinner" />
              <p>Loading customer reviews...</p>
            </div>
          ) : reviews.length === 0 ? (
            <div className="elora-reviews-empty">
              <Quote size={26} />
              <p>
                No approved reviews yet. Be the first to share your experience!
              </p>
            </div>
          ) : (
            <div className="elora-reviews-stage elora-review-reveal">
              {reviews.length > 1 && (
                <button
                  type="button"
                  className="elora-review-arrow"
                  onClick={handlePrev}
                  aria-label="Previous review"
                >
                  <ChevronLeft size={20} />
                </button>
              )}

              <article className="up-card elora-review-featured">
                <div className="elora-review-avatar">
                  <span>
                    {(
                      activeReview.user?.name ||
                      activeReview.userName ||
                      activeReview.name ||
                      "C"
                    )
                      .charAt(0)
                      .toUpperCase()}
                  </span>
                </div>

                <div className="elora-review-body">
                  <div className="elora-review-quote-icon" aria-hidden="true">
                    <Quote size={22} />
                  </div>

                  <p className="elora-review-quote">
                    “{activeReview.comment || activeReview.review || ""}”
                  </p>

                  <div className="elora-review-meta">
                    <div>
                      <strong className="elora-review-author">
                        —{" "}
                        {activeReview.user?.name ||
                          activeReview.userName ||
                          activeReview.name ||
                          "Customer"}
                      </strong>
                      <span className="elora-review-role">
                        Elora Beauty Client
                      </span>
                    </div>

                    <div
                      className="elora-review-stars"
                      aria-label={`${activeRating} out of 5 stars`}
                    >
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          size={15}
                          fill={i < activeRating ? "currentColor" : "none"}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </article>

              {reviews.length > 1 && (
                <button
                  type="button"
                  className="elora-review-arrow"
                  onClick={handleNext}
                  aria-label="Next review"
                >
                  <ChevronRight size={20} />
                </button>
              )}
            </div>
          )}

          {reviews.length > 1 && (
            <div className="elora-review-dots" role="tablist" aria-label="Review slides">
              {reviews.map((rev, idx) => (
                <button
                  key={rev._id || idx}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIndex}
                  aria-label={`View review ${idx + 1}`}
                  className={`elora-review-dot ${
                    idx === activeIndex ? "active" : ""
                  }`}
                  onClick={() => setActiveIndex(idx)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <style>{`
        .elora-reviews-header {
          max-width: 620px;
          margin: 0 auto 38px;
          text-align: center;
        }

        .elora-reviews-title {
          font-size: clamp(30px, 3.8vw, 44px);
        }

        .elora-reviews-stage {
          max-width: 1040px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          gap: 18px;
        }

        .elora-review-arrow {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          border: 1px solid var(--border);
          background: var(--up-surface);
          color: var(--primary);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          flex-shrink: 0;
          box-shadow: var(--up-card-shadow);
          transition: all 0.3s ease;
        }

        .elora-review-arrow:hover {
          background: var(--up-gold-grad);
          color: #FFFDF9;
          border-color: transparent;
          transform: scale(1.06);
        }

        .elora-review-featured {
          flex: 1;
          padding: 30px 34px;
          display: flex;
          align-items: center;
          gap: 26px;
        }

        .elora-review-featured:hover {
          transform: none;
        }

        .elora-review-avatar {
          width: 78px;
          height: 78px;
          border-radius: 50%;
          background: var(--up-gold-grad);
          border: 3px solid var(--champagne);
          color: #FFFDF9;
          display: grid;
          place-items: center;
          font-family: var(--font-serif);
          font-size: 30px;
          font-weight: 600;
          flex-shrink: 0;
          box-shadow: 0 10px 24px rgba(184, 121, 50, 0.22);
        }

        .elora-review-body {
          flex: 1;
          min-width: 0;
        }

        .elora-review-quote-icon {
          color: var(--gold);
          opacity: 0.6;
          margin-bottom: 6px;
        }

        .elora-review-quote {
          margin: 0 0 18px;
          color: var(--text);
          font-family: var(--font-serif);
          font-size: 19.5px;
          line-height: 1.72;
          overflow-wrap: anywhere;
        }

        .elora-review-meta {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
          padding-top: 14px;
          border-top: 1px solid var(--border);
        }

        .elora-review-author {
          display: block;
          color: var(--brown);
          font-size: 15.5px;
          font-weight: 700;
        }

        .elora-review-role {
          display: block;
          color: var(--muted);
          font-size: 13px;
          margin-top: 2px;
        }

        .elora-review-stars {
          display: inline-flex;
          gap: 4px;
          color: var(--gold);
        }

        .elora-review-dots {
          display: flex;
          justify-content: center;
          gap: 8px;
          margin-top: 22px;
        }

        .elora-review-dot {
          width: 9px;
          height: 9px;
          border-radius: 999px;
          border: none;
          padding: 0;
          background: var(--border);
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .elora-review-dot.active {
          width: 26px;
          background: var(--primary);
        }

        .elora-reviews-state,
        .elora-reviews-empty {
          max-width: 620px;
          margin: 0 auto;
          padding: 36px 24px;
          text-align: center;
          background: var(--up-surface);
          border: 1px solid var(--border);
          border-radius: 18px;
          color: var(--muted);
        }

        .elora-reviews-empty svg {
          color: var(--gold);
          margin-bottom: 10px;
        }

        .elora-reviews-empty p,
        .elora-reviews-state p {
          margin: 0;
          font-size: 15px;
        }

        .elora-reviews-spinner {
          width: 32px;
          height: 32px;
          margin: 0 auto 12px;
          border: 2px solid var(--border);
          border-top-color: var(--primary);
          border-radius: 50%;
          animation: reviewSpin 0.8s linear infinite;
        }

        @keyframes reviewSpin {
          to {
            transform: rotate(360deg);
          }
        }

        @media (max-width: 680px) {
          .elora-review-featured {
            flex-direction: column;
            text-align: center;
            padding: 24px 20px;
          }

          .elora-review-meta {
            justify-content: center;
          }

          .elora-review-arrow {
            width: 38px;
            height: 38px;
          }
        }
      `}</style>
    </>
  );
}
