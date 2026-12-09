
export default function WhyChooseUs() {
  return (
    <>
      <style>{`
        .bg-why {
          --why-cream: #F8F3EB;
          --why-ivory: #FBF8F2;
          --why-gold: #B89462;
          --why-mocha: #574438;
          --why-muted: #88796B;
          --why-line: #E5D8C7;

          display: grid;
          grid-template-columns: 0.9fr 1.35fr;
          align-items: center;
          gap: clamp(35px, 5vw, 75px);
          padding: 90px 7%;
          background: var(--why-cream);
          color: var(--why-mocha);
          font-family: Georgia, "Times New Roman", serif;
          overflow: hidden;
        }

        .bg-why * {
          box-sizing: border-box;
        }

        /* IMAGE */

        .bg-why-photo {
          position: relative;
          height: 490px;
          max-width: 440px;
          width: 100%;
          overflow: hidden;
          border-radius: 220px 220px 8px 8px;
          background: #E9DDCC;
          isolation: isolate;
        }

        .bg-why-photo::after {
          content: "";
          position: absolute;
          inset: 12px;
          border: 1px solid rgba(255,255,255,.65);
          border-radius: inherit;
          pointer-events: none;
        }

        .bg-why-photo img {
          width: 100%;
          height: 100%;
          display: block;
          object-fit: cover;
          object-position: center;
          transition: transform .8s ease;
        }

        .bg-why-photo:hover img {
          transform: scale(1.055);
        }

        .bg-why-photo-tag {
          position: absolute;
          bottom: 24px;
          left: 24px;
          z-index: 1;
          padding: 11px 17px;
          background: rgba(251,248,242,.92);
          color: var(--why-mocha);
          font-family: Arial, sans-serif;
          font-size: 10px;
          letter-spacing: 2px;
          text-transform: uppercase;
          border-radius: 30px;
        }

        /* CONTENT */

        .bg-why-content {
          min-width: 0;
        }

        .bg-why-label {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          color: var(--why-gold);
          font-family: Arial, sans-serif;
          font-size: 24px;
          letter-spacing: 3.5px;
          text-transform: uppercase;
        }

        .bg-why-label::before {
          content: "";
          width: 32px;
          height: 1px;
          background: var(--why-gold);
        }

        .bg-why-content h2 {
          max-width: 570px;
          font-size: clamp(34px, 3.5vw, 49px);
          line-height: 1.18;
          font-weight: 700;
          letter-spacing: -1.2px;
          margin: 20px 0 15px;
        }

        .bg-why-content h2 em {
          color: var(--why-gold);
          font-weight: 600;
        }

        .bg-why-intro {
          max-width: 540px;
          color:  #54514e;
          font-family: Arial, sans-serif;
          font-size: 16px;
          line-height: 1.9;
          margin: 0 0 32px;
        }

        /* CARDS */

        .bg-why-cards {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
        }

        .bg-why-card {
          position: relative;
          min-height: 175px;
          padding: 23px 21px;
          background: var(--why-ivory);
          border: 1px solid var(--why-line);
          border-radius: 3px;
          transition:
            transform .35s ease,
            box-shadow .35s ease,
            border-color .35s ease;
        }

        .bg-why-card:hover {
          transform: translateY(-5px);
          border-color: rgba(184,148,98,.7);
          box-shadow: 0 14px 30px rgba(87,68,56,.07);
        }

        .bg-why-icon {
          width: 43px;
          height: 43px;
          display: grid;
          place-items: center;
          margin-bottom: 15px;
          border-radius: 50%;
          background: #F0E5D5;
          color: #A17A48;
          font-size: 21px;
          transition: transform .35s ease;
        }

        .bg-why-card:hover .bg-why-icon {
          transform: rotate(12deg);
        }

        .bg-why-card h3 {
          color: var(--why-mocha);
          font-size: 15px;
          line-height: 1.4;
          font-weight: 700;
          margin: 0 0 7px;
        }

        .bg-why-card p {
          color: var(--why-muted);
          font-family: Arial, sans-serif;
          font-size: 17px;
          line-height: 1.75;
          margin: 0;
        }

        /* TABLET */

        @media (max-width: 1000px) {
          .bg-why {
            grid-template-columns: .85fr 1.15fr;
            gap: 30px;
            padding: 75px 5%;
          }

          .bg-why-photo {
            height: 420px;
          }

          .bg-why-content h2 {
            font-size: 37px;
          }

          .bg-why-card {
            padding: 19px 16px;
          }
        }

        /* MOBILE */

        @media (max-width: 700px) {
          .bg-why {
            grid-template-columns: 1fr;
            gap: 35px;
            padding: 60px 6%;
          }

          .bg-why-photo {
            max-width: 420px;
            height: 390px;
            margin: 0 auto;
            border-radius: 200px 200px 6px 6px;
          }

          .bg-why-content h2 {
            font-size: clamp(32px, 8vw, 40px);
            letter-spacing: -.7px;
          }

          .bg-why-intro {
            font-size: 13px;
            margin-bottom: 25px;
          }

          .bg-why-cards {
            gap: 11px;
          }

          .bg-why-card {
            min-height: 165px;
            padding: 18px 15px;
          }

          .bg-why-card h3 {
            font-size: 15px;
          }

          .bg-why-card p {
            font-size: 11px;
          }
        }

        /* SMALL MOBILE */

        @media (max-width: 400px) {
          .bg-why {
            padding: 48px 5%;
          }

          .bg-why-photo {
            height: 320px;
          }

          .bg-why-cards {
            gap: 9px;
          }

          .bg-why-card {
            min-height: 160px;
            padding: 16px 12px;
          }

          .bg-why-icon {
            width: 38px;
            height: 38px;
            font-size: 18px;
            margin-bottom: 12px;
          }

          .bg-why-card h3 {
            font-size: 14px;
          }

          .bg-why-card p {
            font-size: 10.5px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .bg-why *,
          .bg-why *::before,
          .bg-why *::after {
            transition: none !important;
          }
        }
      `}</style>

      <section className="bg-why" id="why-choose-us">

        <div className="bg-why-photo">
          <img
            src="public/images/spa.jpg"
            loading="lazy"
          />

          <span className="bg-why-photo-tag">
            The Elora Experience
          </span>
        </div>

        <div className="bg-why-content">

          <span className="bg-why-label">
            Why Choose Us
          </span>

          <h2>
            Beauty Begins With
            <br />
            <em>the Right Care.</em>
          </h2>

          <p className="bg-why-intro">
            At Elora, every detail is thoughtfully designed
            to make you feel confident, cared for and beautiful.
            Experience professional treatments with a personal touch.
          </p>

          <div className="bg-why-cards">

            <article className="bg-why-card">
              <div className="bg-why-icon">✧</div>
              <h3>Expert Professionals</h3>
              <p>
                Skilled beauty professionals dedicated
                to quality and exceptional care.
              </p>
            </article>

            <article className="bg-why-card">
              <div className="bg-why-icon">❋</div>
              <h3>Personalised Care</h3>
              <p>
                Beauty treatments thoughtfully tailored
                to your individual needs.
              </p>
            </article>

            <article className="bg-why-card">
              <div className="bg-why-icon">✓</div>
              <h3>Clean & Safe</h3>
              <p>
                A hygienic and comfortable environment
                for a relaxing experience.
              </p>
            </article>

            <article className="bg-why-card">
              <div className="bg-why-icon">♡</div>
              <h3>Easy Booking</h3>
              <p>
                Convenient appointments that fit
                perfectly into your schedule.
              </p>
            </article>

          </div>
        </div>
      </section>
    </>
  );
}
