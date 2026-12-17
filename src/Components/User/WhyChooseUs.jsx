import { CalendarCheck, HeartHandshake, ShieldCheck, Sparkles } from "lucide-react";

const pillars = [
  {
    icon: Sparkles,
    title: "Expert Professionals",
    desc: "Skilled beauty professionals dedicated to quality and exceptional care.",
  },
  {
    icon: HeartHandshake,
    title: "Personalised Care",
    desc: "Beauty treatments thoughtfully tailored to your individual needs.",
  },
  {
    icon: ShieldCheck,
    title: "Clean & Safe",
    desc: "A hygienic and comfortable environment for a relaxing experience.",
  },
  {
    icon: CalendarCheck,
    title: "Easy Booking",
    desc: "Convenient appointments that fit perfectly into your schedule.",
  },
];

export default function WhyChooseUs() {
  return (
    <>
      <section className="up-section elora-why" id="why-choose-us">
        <div className="up-container elora-why-grid">
          <div className="elora-why-photo">
            <img
              src="/images/spa.jpg"
              alt="Elora Beauty Academy luxury treatment suite"
              loading="lazy"
            />
            <span className="elora-why-tag">The Elora Experience</span>
          </div>

          <div className="elora-why-content">
            <span className="up-eyebrow">
              <span className="up-eyebrow-line" />
              Why Choose Us
            </span>

            <h2 className="up-heading elora-why-title">
              Beauty Begins With <em>the Right Care.</em>
            </h2>

            <p className="up-subtitle elora-why-intro">
              At Elora, every detail is thoughtfully designed to make you feel
              confident, cared for and beautiful. Experience professional
              treatments with a personal touch.
            </p>

            <div className="elora-why-cards">
              {pillars.map(({ icon: Icon, title, desc }) => (
                <article key={title} className="up-card elora-why-card">
                  <div className="elora-why-icon">
                    <Icon size={20} />
                  </div>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <style>{`
        .elora-why {
          background: var(--up-bg);
        }

        .elora-why-grid {
          display: grid;
          grid-template-columns: 0.9fr 1.25fr;
          align-items: center;
          gap: clamp(30px, 5vw, 68px);
        }

        .elora-why-photo {
          position: relative;
          height: 490px;
          max-width: 440px;
          width: 100%;
          margin: 0 auto;
          overflow: hidden;
          border-radius: 220px 220px 24px 24px;
          border: 6px solid var(--ivory);
          box-shadow: var(--up-card-shadow);
          background: var(--champagne);
        }

        .elora-why-photo::after {
          content: "";
          position: absolute;
          inset: 12px;
          border: 1px solid rgba(255, 252, 247, 0.55);
          border-radius: inherit;
          pointer-events: none;
        }

        .elora-why-photo img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          transition: transform 0.75s ease;
        }

        .elora-why-photo:hover img {
          transform: scale(1.05);
        }

        .elora-why-tag {
          position: absolute;
          bottom: 22px;
          left: 22px;
          z-index: 2;
          padding: 9px 18px;
          border-radius: 999px;
          background: var(--up-surface-glass);
          backdrop-filter: blur(8px);
          border: 1px solid var(--border);
          color: var(--brown);
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 1.5px;
          text-transform: uppercase;
        }

        .elora-why-title {
          font-size: clamp(32px, 3.6vw, 46px);
        }

        .elora-why-intro {
          max-width: 540px;
          margin-bottom: 28px;
        }

        .elora-why-cards {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 16px;
        }

        .elora-why-card {
          padding: 22px;
          border-radius: 16px;
        }

        .elora-why-icon {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: var(--up-surface-soft);
          color: var(--primary);
          display: grid;
          place-items: center;
          margin-bottom: 14px;
          transition: transform 0.35s ease;
        }

        .elora-why-card:hover .elora-why-icon {
          transform: scale(1.08) rotate(8deg);
        }

        .elora-why-card h3 {
          font-family: var(--font-serif);
          color: var(--brown);
          font-size: 19.5px;
          font-weight: 600;
          margin: 0 0 8px;
        }

        .elora-why-card p {
          color: var(--muted);
          font-size: 15px;
          line-height: 1.7;
          margin: 0;
        }

        @media (max-width: 960px) {
          .elora-why-grid {
            grid-template-columns: 1fr;
          }

          .elora-why-photo {
            height: 390px;
          }
        }

        @media (max-width: 560px) {
          .elora-why-cards {
            grid-template-columns: 1fr;
          }

          .elora-why-photo {
            height: 330px;
          }
        }
      `}</style>
    </>
  );
}
