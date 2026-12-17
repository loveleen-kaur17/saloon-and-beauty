import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import {
  ArrowRight,
  Award,
  CalendarCheck,
  Flower2,
  Gem,
  GraduationCap,
  Heart,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

const heroPillars = [
  { icon: Gem, label: "Premium Services" },
  { icon: GraduationCap, label: "Expert Trainers" },
  { icon: ShieldCheck, label: "Trusted & Safe" },
  { icon: Flower2, label: "Personalized Care" },
  { icon: CalendarCheck, label: "Easy Booking" },
];

export default function HeroSection() {
  const heroRef = useRef(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (prefersReduced) return undefined;

    const ctx = gsap.context(() => {
      gsap.from(".elora-hero-stagger", {
        y: 26,
        opacity: 0,
        duration: 0.85,
        stagger: 0.11,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });

      gsap.from(".elora-hero-visual-anim", {
        scale: 0.94,
        opacity: 0,
        duration: 1,
        stagger: 0.14,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });

      gsap.to(".elora-hero-float", {
        y: -8,
        duration: 2.8,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <>
      <section className="elora-hero" ref={heroRef}>
        <div className="elora-hero-glow elora-hero-glow-1" aria-hidden="true" />
        <div className="elora-hero-glow elora-hero-glow-2" aria-hidden="true" />

        <div className="up-container elora-hero-grid">
          {/* LEFT COPY */}
          <div className="elora-hero-content">
            <div className="elora-hero-eyebrow elora-hero-stagger">
              <Sparkles size={15} />
              <span>Welcome to Elora</span>
              <span className="elora-hero-eyebrow-line" />
            </div>

            <h1 className="elora-hero-title elora-hero-stagger">
              Discover Your Natural Beauty With <em>Elegance.</em>
            </h1>

            <p className="elora-hero-desc elora-hero-stagger">
              Experience the perfect blend of beauty, care and confidence.
              Discover premium beauty services and professional beauty courses
              designed just for you.
            </p>

            <div className="elora-hero-actions elora-hero-stagger">
              <Link to="/services" className="up-btn up-btn-primary">
                <span>Explore Services</span>
                <ArrowRight size={16} />
              </Link>

              <Link to="/beauty" className="up-btn up-btn-outline">
                <GraduationCap size={17} />
                <span>Join Our Academy</span>
              </Link>

              <Link to="/bookappointment" className="elora-hero-text-link">
                <span>Book Appointment</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>

          {/* RIGHT LUXURY VISUAL */}
          <div className="elora-hero-visual">
            <div className="elora-hero-halo elora-hero-visual-anim" aria-hidden="true" />

            <div className="elora-hero-main-frame elora-hero-visual-anim">
              <img
                src="/images/imghome1.jpg"
                alt="Elora Beauty Academy luxury bridal and beauty look"
              />
            </div>

            <div className="elora-hero-sub-frame elora-hero-sub-top elora-hero-visual-anim elora-hero-float">
              <img
                src="/images/imghome2.jpg"
                alt="Natural beauty care at Elora"
              />
            </div>

            <div className="elora-hero-sub-frame elora-hero-sub-bottom elora-hero-visual-anim elora-hero-float">
              <img
                src="/images/imghome3.jpg"
                alt="Luxury skincare and salon artistry"
              />
            </div>

            <div className="elora-hero-ribbon elora-hero-visual-anim elora-hero-float">
              <div className="elora-hero-ribbon-icon">
                <Award size={18} />
              </div>
              <div>
                <strong>Look Beautiful</strong>
                <span>
                  Feel Confident <Heart size={11} fill="currentColor" />
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* FEATURE PILL STRIP */}
        <div className="up-container elora-hero-pillars-wrap elora-hero-stagger">
          <div className="elora-hero-pillars">
            {heroPillars.map(({ icon: Icon, label }) => (
              <div key={label} className="elora-hero-pillar-item">
                <span className="elora-pillar-icon">
                  <Icon size={17} />
                </span>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <style>{`
        .elora-hero {
          position: relative;
          background: var(--up-hero-grad);
          padding: clamp(36px, 5vw, 68px) 0 clamp(32px, 4vw, 48px);
          overflow: hidden;
        }

        .elora-hero-glow {
          position: absolute;
          border-radius: 50%;
          pointer-events: none;
          filter: blur(48px);
        }

        .elora-hero-glow-1 {
          width: 420px;
          height: 420px;
          top: -80px;
          right: 8%;
          background: radial-gradient(circle, rgba(214, 163, 84, 0.34), transparent 70%);
        }

        .elora-hero-glow-2 {
          width: 300px;
          height: 300px;
          bottom: 40px;
          left: -60px;
          background: radial-gradient(circle, rgba(184, 121, 50, 0.16), transparent 70%);
        }

        .elora-hero-grid {
          position: relative;
          z-index: 2;
          display: grid;
          grid-template-columns: 1.05fr 0.95fr;
          align-items: center;
          gap: clamp(32px, 5vw, 64px);
        }

        .elora-hero-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          color: var(--primary);
          font-family: var(--font-serif);
          font-style: italic;
          font-size: 19px;
          font-weight: 500;
          margin-bottom: 16px;
        }

        .elora-hero-eyebrow-line {
          width: 52px;
          height: 1px;
          background: linear-gradient(90deg, var(--gold), transparent);
        }

        .elora-hero-title {
          font-family: var(--font-serif);
          color: var(--brown);
          font-size: clamp(40px, 4.8vw, 68px);
          line-height: 1.1;
          font-weight: 600;
          letter-spacing: -0.025em;
          margin: 0 0 20px;
        }

        .elora-hero-title em {
          color: var(--primary);
          font-style: italic;
          font-weight: 500;
          display: inline-block;
        }

        .elora-hero-desc {
          max-width: 510px;
          color: var(--text);
          opacity: 0.88;
          font-size: 17.5px;
          line-height: 1.8;
          margin: 0 0 28px;
        }

        .elora-hero-actions {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 14px;
        }

        .elora-hero-text-link {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 10px 6px;
          color: var(--primary);
          font-size: 15.5px;
          font-weight: 600;
          text-decoration: none;
          border-bottom: 1px solid rgba(214, 163, 84, 0.45);
          transition: all 0.3s ease;
        }

        .elora-hero-text-link:hover {
          color: var(--brown);
          border-bottom-color: var(--brown);
          gap: 11px;
        }

        /* RIGHT VISUAL */
        .elora-hero-visual {
          position: relative;
          width: 100%;
          max-width: 540px;
          height: 490px;
          margin: 0 auto;
        }

        .elora-hero-halo {
          position: absolute;
          top: 22px;
          left: 50%;
          transform: translateX(-50%);
          width: 390px;
          height: 390px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(255, 248, 232, 0.92) 0%, rgba(214, 163, 84, 0.32) 62%, transparent 74%);
          border: 1px solid rgba(214, 163, 84, 0.35);
          z-index: 0;
        }

        html[data-theme="dark"] .elora-hero-halo {
          background: radial-gradient(circle, rgba(214, 163, 84, 0.25) 0%, rgba(184, 121, 50, 0.14) 62%, transparent 74%);
        }

        .elora-hero-main-frame {
          position: absolute;
          top: 28px;
          left: 14%;
          width: 72%;
          height: 425px;
          border-radius: 210px 210px 28px 28px;
          overflow: hidden;
          border: 6px solid var(--ivory);
          box-shadow: 0 24px 55px rgba(59, 33, 20, 0.18);
          z-index: 1;
        }

        .elora-hero-main-frame img,
        .elora-hero-sub-frame img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          transition: transform 0.7s ease;
        }

        .elora-hero-visual:hover .elora-hero-main-frame img {
          transform: scale(1.04);
        }

        .elora-hero-sub-frame {
          position: absolute;
          overflow: hidden;
          border: 5px solid var(--ivory);
          box-shadow: 0 16px 36px rgba(59, 33, 20, 0.16);
          z-index: 2;
        }

        .elora-hero-sub-top {
          top: 6px;
          right: 2%;
          width: 32%;
          height: 155px;
          border-radius: 90px 90px 18px 18px;
        }

        .elora-hero-sub-bottom {
          bottom: 24px;
          left: 0;
          width: 35%;
          height: 165px;
          border-radius: 18px 80px 18px 80px;
        }

        .elora-hero-ribbon {
          position: absolute;
          right: 0;
          bottom: 42px;
          z-index: 3;
          background: var(--up-coffee-grad);
          color: #FFF8EF;
          padding: 13px 18px;
          border-radius: 18px;
          border: 1px solid rgba(214, 163, 84, 0.45);
          box-shadow: 0 16px 34px rgba(59, 33, 20, 0.28);
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .elora-hero-ribbon-icon {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: rgba(214, 163, 84, 0.2);
          color: #E4BA75;
          display: grid;
          place-items: center;
          flex-shrink: 0;
        }

        .elora-hero-ribbon strong {
          display: block;
          font-family: var(--font-serif);
          font-style: italic;
          font-size: 16px;
          font-weight: 500;
          color: #FFF8EF;
        }

        .elora-hero-ribbon span {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 12px;
          color: #E4BA75;
        }

        /* PILLAR BAR */
        .elora-hero-pillars-wrap {
          position: relative;
          z-index: 2;
          margin-top: clamp(28px, 4vw, 44px);
        }

        .elora-hero-pillars {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 12px;
          padding: 14px 20px;
          background: var(--up-surface);
          border: 1px solid var(--border);
          border-radius: 18px;
          box-shadow: var(--up-card-shadow);
        }

        .elora-hero-pillar-item {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 6px 8px;
          color: var(--brown);
          font-size: 13.5px;
          font-weight: 600;
          position: relative;
        }

        .elora-hero-pillar-item:not(:last-child)::after {
          content: "";
          position: absolute;
          right: -6px;
          top: 20%;
          height: 60%;
          width: 1px;
          background: var(--border);
        }

        .elora-pillar-icon {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          background: var(--up-surface-soft);
          color: var(--primary);
          display: grid;
          place-items: center;
          flex-shrink: 0;
        }

        @media (max-width: 1024px) {
          .elora-hero-grid {
            grid-template-columns: 1fr;
            text-align: center;
          }

          .elora-hero-eyebrow,
          .elora-hero-actions {
            justify-content: center;
          }

          .elora-hero-desc {
            margin-inline: auto;
          }

          .elora-hero-pillars {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }

          .elora-hero-pillar-item::after {
            display: none;
          }
        }

        @media (max-width: 640px) {
          .elora-hero-visual {
            height: 370px;
            max-width: 380px;
          }

          .elora-hero-halo {
            width: 280px;
            height: 280px;
          }

          .elora-hero-main-frame {
            height: 320px;
            left: 12%;
            width: 76%;
          }

          .elora-hero-sub-top {
            height: 118px;
          }

          .elora-hero-sub-bottom {
            height: 125px;
            bottom: 18px;
          }

          .elora-hero-ribbon {
            padding: 10px 14px;
            bottom: 24px;
          }

          .elora-hero-ribbon strong {
            font-size: 14px;
          }

          .elora-hero-pillars {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 10px;
            padding: 12px;
          }

          .elora-hero-pillar-item {
            justify-content: flex-start;
            font-size: 12.5px;
          }
        }
      `}</style>
    </>
  );
}
