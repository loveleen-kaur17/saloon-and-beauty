
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";

import {
  Sparkles,
  GraduationCap,
  Scissors,
  Award,
  ArrowUpRight,
  MoveDown,
} from "lucide-react";

export default function HeroSection() {
  const heroRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
      });

      tl.fromTo(
        ".hero-eyebrow",
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.7 }
      )
        .fromTo(
          ".hero-heading",
          { opacity: 0, y: 45 },
          { opacity: 1, y: 0, duration: 1 },
          "-=0.35"
        )
        .fromTo(
          ".hero-description",
          { opacity: 0, y: 25 },
          { opacity: 1, y: 0, duration: 0.7 },
          "-=0.55"
        )
        .fromTo(
          ".hero-actions",
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.7 },
          "-=0.4"
        )
        .fromTo(
          ".hero-feature",
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.12,
          },
          "-=0.35"
        )
        .fromTo(
          ".hero-image-wrap",
          { opacity: 0, scale: 1.06, x: 35 },
          {
            opacity: 1,
            scale: 1,
            x: 0,
            duration: 1.2,
          },
          "-=1.2"
        )
        .fromTo(
          ".hero-floating-card",
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.7 },
          "-=0.4"
        );

      gsap.to(".hero-image-decoration", {
        y: -12,
        duration: 3,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  const features = [
    {
      icon: <Scissors />,
      title: "Beauty Services",
      subtitle: "Expert care",
    },
    {
      icon: <GraduationCap />,
      title: "Professional Courses",
      subtitle: "Learn & grow",
    },
    {
      icon: <Award />,
      title: "Expert Trainers",
      subtitle: "Guided learning",
    },
  ];

  return (
    <>
      <section className="elora-hero" ref={heroRef}>
        <div className="hero-bg-glow"></div>

        <div className="hero-container">

          {/* LEFT CONTENT */}

          <div className="hero-content">

            <div className="hero-eyebrow">
              <span className="eyebrow-line"></span>
              <Sparkles size={15} />
              <span>ELORA BEAUTY ACADEMY</span>
            </div>

            <h1 className="hero-heading">
              Discover Your

              <span className="hero-heading-italic">
                Most Beautiful
              </span>

              <span className="hero-heading-last">
                Self.
                <span className="hero-heading-dot">✦</span>
              </span>
            </h1>

            <p className="hero-description">
              Where beauty meets expertise. Experience exceptional
              beauty services and discover professional training
              designed to bring out your true potential.
            </p>

            {/* BUTTONS */}

            <div className="hero-actions">

              <Link
                to="/bookappointment"
                className="hero-btn-primary"
              >
                Book Your Experience
                <ArrowUpRight size={18} />
              </Link>

              <Link
                to="/services"
                className="hero-btn-secondary"
              >
                Explore Services

                <span className="hero-btn-circle">
                  <ArrowUpRight size={17} />
                </span>
              </Link>

            </div>

            {/* FEATURES */}

            <div className="hero-features">

              {features.map((feature, index) => (
                <div className="hero-feature" key={index}>

                  <div className="hero-feature-icon">
                    {feature.icon}
                  </div>

                  <div>
                    <h4>{feature.title}</h4>
                    <p>{feature.subtitle}</p>
                  </div>

                </div>
              ))}

            </div>
          </div>

          {/* RIGHT IMAGE */}

          <div className="hero-visual">

            <div className="hero-image-decoration"></div>

            <div className="hero-image-wrap">

              <img
                src="/images/Luxurious Sunlit Beauty Salon.png"
                alt="Elegant luxury beauty salon interior"
                className="hero-main-image"
              />

              <div className="hero-image-overlay"></div>

              <div className="hero-image-caption">
                <span>THE ART OF BEAUTY</span>
                <span className="caption-line"></span>
                <span>EST. WITH PASSION</span>
              </div>

            </div>

            {/* FLOATING CARD */}

            <div className="hero-floating-card">

              <div className="floating-card-icon">
                <Sparkles size={21} />
              </div>

              <div>
                <span>YOUR BEAUTY JOURNEY</span>
                <h3>Begins Here.</h3>
              </div>

            </div>

            <div className="hero-side-text">
              BEAUTY • LEARNING • CONFIDENCE
            </div>

          </div>
        </div>

        {/* SCROLL */}

        <a href="#services" className="hero-scroll">
          <span>SCROLL TO DISCOVER</span>
          <MoveDown size={16} />
        </a>

        <div className="hero-bottom-line"></div>

      </section>

      {/* ALL HERO CSS */}

      <style>{`

        .elora-hero {
          --hero-cream: #F8F3EB;
          --hero-mocha: #574438;
          --hero-gold: #B89462;
          --hero-dark: #46332E;

          position: relative;
          min-height: 690px;
          display: flex;
          align-items: center;
          overflow: hidden;
          isolation: isolate;
          background: var(--hero-cream);
          padding: 65px 7.5% 85px;
          box-sizing: border-box;
        }

        .elora-hero *,
        .elora-hero *::before,
        .elora-hero *::after {
          box-sizing: border-box;
        }

        /* BACKGROUND */

        .hero-bg-glow {
          position: absolute;
          width: 480px;
          height: 480px;
          border-radius: 50%;
          background: rgba(184,148,98,0.09);
          filter: blur(100px);
          top: -200px;
          left: -160px;
          pointer-events: none;
          z-index: -1;
        }

        .hero-container {
          width: 100%;
          max-width: 1450px;
          margin: auto;
          display: grid;
          grid-template-columns: 1.03fr 0.97fr;
          align-items: center;
          gap: 65px;
        }

        /* CONTENT */

        .hero-content {
          position: relative;
          z-index: 2;
          padding: 15px 0;
        }

        .hero-eyebrow {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 28px;
          color: var(--hero-gold);
          font-family: Arial, sans-serif;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 3.5px;
        }

        .eyebrow-line {
          width: 38px;
          height: 1px;
          background: var(--hero-gold);
        }

        .hero-heading {
          margin: 0;
          color: var(--hero-dark);
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(55px, 5.5vw, 83px);
          font-weight: 400;
          line-height: 1.06;
          letter-spacing: -3px;
        }

        .hero-heading-italic {
          display: block;
          color: var(--hero-gold);
          font-style: italic;
          font-size: 0.88em;
          line-height: 1.2;
          margin-top: 8px;
        }

        .hero-heading-last {
          display: block;
        }

        .hero-heading-dot {
          display: inline-block;
          margin-left: 12px;
          color: var(--hero-gold);
          font-size: 0.38em;
          vertical-align: top;
          margin-top: 10px;
        }

        .hero-description {
          max-width: 470px;
          margin: 27px 0 32px;
          color: #79665A;
          font-family: Arial, sans-serif;
          font-size: 15px;
          line-height: 1.9;
        }

        /* BUTTONS */

        .hero-actions {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 27px;
          margin-bottom: 55px;
        }

        .hero-btn-primary {
          min-height: 54px;
          padding: 0 24px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 20px;
          background: var(--hero-mocha);
          color: #fff;
          text-decoration: none;
          border: 1px solid var(--hero-mocha);
          font-size: 13px;
          font-weight: 600;
          letter-spacing: 0.3px;
          transition: all 0.35s ease;
        }

        .hero-btn-primary:hover {
          background: var(--hero-gold);
          border-color: var(--hero-gold);
          color: white;
          transform: translateY(-4px);
          box-shadow: 0 12px 25px rgba(87,68,56,0.17);
        }

        .hero-btn-secondary {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          color: var(--hero-mocha);
          font-size: 13px;
          font-weight: 600;
          text-decoration: none;
          transition: color 0.3s ease;
        }

        .hero-btn-secondary:hover {
          color: var(--hero-gold);
        }

        .hero-btn-circle {
          width: 38px;
          height: 38px;
          border: 1px solid rgba(184,148,98,0.7);
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          transition: all 0.35s ease;
        }

        .hero-btn-secondary:hover .hero-btn-circle {
          background: var(--hero-gold);
          color: white;
          transform: rotate(45deg);
        }

        /* FEATURES */

        .hero-features {
          display: grid;
          grid-template-columns: repeat(3,minmax(0,1fr));
          gap: 17px;
          padding-top: 24px;
          border-top: 1px solid rgba(184,148,98,0.35);
        }

        .hero-feature {
          display: flex;
          align-items: center;
          gap: 11px;
          min-width: 0;
        }

        .hero-feature-icon {
          flex-shrink: 0;
          width: 43px;
          height: 43px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #EEE4D6;
          color: var(--hero-gold);
          border-radius: 50%;
          transition: all 0.35s ease;
        }

        .hero-feature-icon svg {
          width: 19px;
          height: 19px;
          stroke-width: 1.5;
        }

        .hero-feature:hover .hero-feature-icon {
          background: var(--hero-gold);
          color: white;
          transform: translateY(-4px) rotate(-8deg);
        }

        .hero-feature h4 {
          margin: 0;
          color: var(--hero-mocha);
          font-family: Georgia, serif;
          font-size: 12px;
          font-weight: 600;
          line-height: 1.4;
        }

        .hero-feature p {
          margin: 4px 0 0;
          color: #947E6F;
          font-family: Arial, sans-serif;
          font-size: 10px;
        }

        /* RIGHT IMAGE */

        .hero-visual {
          position: relative;
          width: 100%;
          max-width: 590px;
          height: 530px;
          margin-left: auto;
        }

        .hero-image-decoration {
          position: absolute;
          width: 75%;
          height: 86%;
          top: -19px;
          right: -18px;
          border: 1px solid var(--hero-gold);
          opacity: 0.65;
          pointer-events: none;
        }

        .hero-image-wrap {
          position: absolute;
          inset: 0 22px 20px 0;
          overflow: hidden;
          background: #E6D8C8;
        }

        .hero-main-image {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
          transition: transform 1s ease;
        }

        .hero-image-wrap:hover .hero-main-image {
          transform: scale(1.045);
        }

        .hero-image-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            0deg,
            rgba(45,32,25,0.45),
            transparent 32%
          );
          pointer-events: none;
        }

        .hero-image-caption {
          position: absolute;
          bottom: 27px;
          left: 27px;
          right: 27px;
          display: flex;
          align-items: center;
          gap: 13px;
          color: white;
          font-family: Arial, sans-serif;
          font-size: 9px;
          letter-spacing: 2px;
        }

        .caption-line {
          height: 1px;
          flex: 1;
          background: rgba(255,255,255,0.65);
        }

        /* FLOATING CARD */

        .hero-floating-card {
          position: absolute;
          left: -45px;
          bottom: 65px;
          z-index: 3;
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 17px 22px;
          min-width: 245px;
          background: #FFFDF9;
          box-shadow: 0 15px 45px rgba(65,47,35,0.13);
          border: 1px solid rgba(184,148,98,0.2);
        }

        .floating-card-icon {
          width: 42px;
          height: 42px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #F1E8DC;
          color: var(--hero-gold);
          border-radius: 50%;
        }

        .hero-floating-card span {
          color: #A28B75;
          font-family: Arial, sans-serif;
          font-size: 9px;
          letter-spacing: 1.5px;
        }

        .hero-floating-card h3 {
          margin: 5px 0 0;
          color: var(--hero-mocha);
          font-family: Georgia, serif;
          font-size: 20px;
          font-weight: 400;
        }

        .hero-side-text {
          position: absolute;
          right: -39px;
          top: 35%;
          writing-mode: vertical-rl;
          color: #A58D72;
          font-family: Arial, sans-serif;
          font-size: 9px;
          letter-spacing: 3px;
        }

        /* SCROLL */

        .hero-scroll {
          position: absolute;
          left: 7.5%;
          bottom: 22px;
          display: flex;
          align-items: center;
          gap: 12px;
          color: #947D69;
          text-decoration: none;
          font-family: Arial, sans-serif;
          font-size: 9px;
          letter-spacing: 2px;
          transition: color 0.3s ease;
        }

        .hero-scroll:hover {
          color: var(--hero-gold);
        }

        .hero-scroll svg {
          animation: heroScroll 1.6s ease-in-out infinite;
        }

        .hero-bottom-line {
          position: absolute;
          bottom: 0;
          left: 0;
          width: 100%;
          height: 3px;
          background: linear-gradient(
            90deg,
            transparent,
            var(--hero-gold),
            transparent
          );
          opacity: 0.5;
        }

        @keyframes heroScroll {
          0%,100% {
            transform: translateY(0);
          }

          50% {
            transform: translateY(6px);
          }
        }

        /* TABLET */

        @media (max-width: 1050px) {
          .elora-hero {
            padding: 55px 5% 80px;
          }

          .hero-container {
            gap: 35px;
          }

          .hero-heading {
            font-size: clamp(49px,6vw,68px);
          }

          .hero-visual {
            height: 460px;
          }

          .hero-features {
            gap: 10px;
          }

          .hero-feature {
            gap: 7px;
          }

          .hero-feature-icon {
            width: 36px;
            height: 36px;
          }

          .hero-feature h4 {
            font-size: 10px;
          }

          .hero-floating-card {
            left: -25px;
          }

          .hero-scroll {
            left: 5%;
          }
        }

        /* MOBILE */

        @media (max-width: 700px) {
          .elora-hero {
            min-height: auto;
            padding: 55px 6% 75px;
          }

          .hero-container {
            grid-template-columns: 1fr;
            gap: 55px;
          }

          .hero-content {
            padding: 0;
          }

          .hero-eyebrow {
            font-size: 9px;
            letter-spacing: 2.5px;
            margin-bottom: 22px;
          }

          .hero-heading {
            font-size: clamp(48px,11vw,66px);
            letter-spacing: -2px;
          }

          .hero-heading-italic {
            font-size: 0.85em;
          }

          .hero-description {
            font-size: 14px;
            line-height: 1.8;
            margin: 22px 0 27px;
          }

          .hero-actions {
            gap: 17px;
            margin-bottom: 35px;
          }

          .hero-btn-primary {
            min-height: 49px;
            padding: 0 16px;
            gap: 10px;
            font-size: 11px;
          }

          .hero-btn-secondary {
            font-size: 11px;
            gap: 7px;
          }

          .hero-btn-circle {
            width: 33px;
            height: 33px;
          }

          .hero-features {
            gap: 7px;
            padding-top: 20px;
          }

          .hero-feature {
            flex-direction: column;
            align-items: flex-start;
            gap: 8px;
          }

          .hero-feature h4 {
            font-size: 10px;
          }

          .hero-feature p {
            font-size: 9px;
          }

          .hero-visual {
            height: 390px;
            max-width: 520px;
            width: 95%;
            margin: 0 auto;
          }

          .hero-image-decoration {
            right: -10px;
            top: -12px;
          }

          .hero-image-wrap {
            inset: 0 12px 14px 0;
          }

          .hero-floating-card {
            left: -12px;
            bottom: 35px;
            min-width: 205px;
            padding: 12px 14px;
            gap: 10px;
          }

          .floating-card-icon {
            width: 36px;
            height: 36px;
          }

          .hero-floating-card span {
            font-size: 8px;
          }

          .hero-floating-card h3 {
            font-size: 17px;
          }

          .hero-side-text {
            right: -24px;
            font-size: 7px;
          }

          .hero-scroll {
            left: 6%;
            bottom: 22px;
            font-size: 8px;
          }
        }

        /* SMALL MOBILE */

        @media (max-width: 380px) {
          .hero-heading {
            font-size: 44px;
          }

          .hero-actions {
            align-items: flex-start;
            flex-direction: column;
          }

          .hero-features {
            grid-template-columns: repeat(3,minmax(0,1fr));
          }

          .hero-feature h4 {
            font-size: 9px;
          }

          .hero-visual {
            height: 320px;
          }
        }

        /* ACCESSIBILITY */

        @media (prefers-reduced-motion: reduce) {
          .hero-scroll svg {
            animation: none;
          }

          .hero-main-image,
          .hero-feature-icon,
          .hero-btn-primary,
          .hero-btn-circle {
            transition: none;
          }
        }

      `}</style>
    </>
  );
}
