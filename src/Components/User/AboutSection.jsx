import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Flower2, Heart, ShieldCheck, Sparkles } from "lucide-react";

export default function AboutSection() {
  useEffect(() => {
    const items = Array.from(
      document.querySelectorAll(".elora-about .about-reveal")
    );
    if (!items.length) return undefined;

    const revealInView = () => {
      const limit = window.innerHeight + 180;
      items.forEach((el) => {
        if (!el.classList.contains("is-visible")) {
          if (el.getBoundingClientRect().top <= limit) {
            el.classList.add("is-visible");
          }
        }
      });
    };

    revealInView();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0, rootMargin: "160px 0px 160px 0px" }
    );

    items.forEach((item) => observer.observe(item));
    window.addEventListener("scroll", revealInView, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", revealInView);
    };
  }, []);

  return (
    <>
      <main className="elora-about">
        {/* 01 — EDITORIAL HERO */}
        <section className="about-intro">
          <div className="up-container">
            <div className="about-intro-top">
              <span>ELORA BEAUTY ACADEMY</span>
              <span>SALON &amp; EDUCATION</span>
            </div>

            <div className="about-intro-main">
              <div className="about-intro-content about-reveal">
                <span className="up-eyebrow">
                  <span className="up-eyebrow-line" />
                  About Us
                </span>

                <h1>
                  Beauty Is An <em>Art.</em>
                </h1>

                <div className="about-hero-subtitle">
                  And at Elora, we perfect it.
                </div>

                <p className="about-intro-description">
                  At Elora Beauty Academy, beauty is more than an appearance. It
                  is creativity, confidence and continuous learning. Discover a
                  place where professional beauty experiences meet the art of
                  education.
                </p>

                <div className="about-intro-bottom">
                  <Link to="/beauty" className="up-btn up-btn-primary">
                    <span>Explore Our Academy</span>
                    <ArrowRight size={16} />
                  </Link>

                  <Link to="/services" className="up-btn up-btn-outline">
                    <span>Explore Services</span>
                  </Link>
                </div>
              </div>

              <div className="about-intro-visual about-reveal">
                <div className="about-intro-image">
                  <img
                    src="/images/aboutimg1.jpg"
                    alt="Elora Beauty editorial portrait"
                  />
                </div>

                <div className="about-image-frame about-frame-one">
                  <img src="/images/about2.jpg" alt="Hair and beauty artistry" />
                </div>

                <div className="about-image-frame about-frame-two">
                  <img
                    src="/images/service1.jpg"
                    alt="Luxury salon treatments"
                  />
                </div>

                <span className="about-image-index">ELORA / STUDIO</span>
              </div>
            </div>
          </div>
        </section>

        {/* 02 — BRAND STORY */}
        <section className="up-section up-section-alt about-story">
          <div className="up-container about-story-inner">
            <div className="about-story-visual about-reveal">
              <img
                src="/images/Luxurious Sunlit Beauty Salon.png"
                alt="Elora Beauty Academy interior"
                loading="lazy"
              />
              <span className="about-story-tag">The Elora Story</span>
            </div>

            <div className="about-story-content about-reveal">
              <span className="up-eyebrow">
                <span className="up-eyebrow-line" />
                Our Story
              </span>

              <h2 className="up-heading">
                A Place Where Beauty Meets <em>Learning &amp; Creativity.</em>
              </h2>

              <p>
                Elora Beauty Academy is designed for people who love beauty,
                creativity and self-growth. Our vision is to create a welcoming
                space where students can learn beauty techniques, develop
                practical skills and build confidence through guided learning.
                Along with our academy, we also focus on professional salon
                services and a comfortable beauty experience.
              </p>
            </div>
          </div>
        </section>

        {/* 03 — TWO MAIN PILLARS */}
        <section className="up-section about-experiences">
          <div className="up-container">
            <div className="about-experience-heading about-reveal">
              <div>
                <span className="up-eyebrow">
                  <span className="up-eyebrow-line" />
                  The Elora World
                </span>
                <h2 className="up-heading">
                  Two Experiences. <em>One Beautiful Vision.</em>
                </h2>
              </div>

              <p className="up-subtitle">
                Professional beauty experiences and practical beauty education,
                thoughtfully brought together under one brand.
              </p>
            </div>

            <div className="about-experience-grid">
              <div className="about-experience about-reveal">
                <img
                  src="/images/about2.jpg"
                  alt="Professional beauty salon services"
                  loading="lazy"
                />
                <div className="about-experience-content">
                  <span className="about-experience-number">Experience 01</span>
                  <h3>Beauty Services</h3>
                  <p>
                    Discover professional beauty care, personalized treatments
                    and an experience designed around you.
                  </p>
                  <Link to="/services" className="about-experience-link">
                    Explore Services <ArrowRight size={14} />
                  </Link>
                </div>
              </div>

              <div className="about-experience about-reveal">
                <img
                  src="/images/courseabout.jpg"
                  alt="Beauty academy and makeup education"
                  loading="lazy"
                />
                <div className="about-experience-content">
                  <span className="about-experience-number">Experience 02</span>
                  <h3>Beauty Academy</h3>
                  <p>
                    Learn professional techniques, develop practical skills and
                    discover your creative potential.
                  </p>
                  <Link to="/beauty" className="about-experience-link">
                    Explore Academy <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 04 — VIDEO JOURNAL */}
        <section className="up-section up-section-alt about-video-section">
          <div className="up-container">
            <div className="about-video-heading about-reveal">
              <div>
                <span className="up-eyebrow">
                  <span className="up-eyebrow-line" />
                  Moments at Elora
                </span>
                <h2 className="up-heading">
                  Experience the Art. <em>See the Beauty.</em>
                </h2>
              </div>

              <p className="up-subtitle">
                Take a closer look at the world of beauty, professional
                treatments and creative learning through our visual stories.
              </p>
            </div>

            <div className="about-video-grid">
              <article className="about-video-card about-reveal">
                <div className="about-video-media">
                  <video autoPlay muted loop playsInline preload="metadata">
                    <source src="/videos/videoo.mp4" type="video/mp4" />
                  </video>
                </div>
                <span className="about-video-number">Film 01</span>
                <h3>The Art of Beauty</h3>
                <p>Discover our professional beauty treatments.</p>
              </article>

              <article className="about-video-card about-reveal">
                <div className="about-video-media">
                  <video autoPlay muted loop playsInline preload="metadata">
                    <source src="/videos/facemask.mp4" type="video/mp4" />
                  </video>
                </div>
                <span className="about-video-number">Film 02</span>
                <h3>Beauty in Motion</h3>
                <p>Explore creativity, makeup and styling.</p>
              </article>

              <article className="about-video-card about-reveal">
                <div className="about-video-media">
                  <video autoPlay muted loop playsInline preload="metadata">
                    <source src="/videos/makeup.mp4" type="video/mp4" />
                  </video>
                </div>
                <span className="about-video-number">Film 03</span>
                <h3>Learn. Create. Shine.</h3>
                <p>Experience professional beauty training.</p>
              </article>
            </div>
          </div>
        </section>

        {/* 05 — LEARNING PHILOSOPHY */}
        <section className="up-section about-learning">
          <div className="up-container">
            <div className="about-learning-heading about-reveal">
              <div>
                <span className="up-eyebrow">
                  <span className="up-eyebrow-line" />
                  Learn With Confidence
                </span>
                <h2 className="up-heading">
                  Learn Today, <em>Create Beauty Tomorrow.</em>
                </h2>
              </div>

              <p className="up-subtitle">
                Our learning approach focuses on practical demonstrations,
                personal guidance, and real studio skill development.
              </p>
            </div>

            <div className="about-learning-main">
              <div className="about-learning-image about-reveal">
                <img
                  src="/images/gall4.jpg"
                  alt="Professional beauty tools and makeup"
                  loading="lazy"
                />
              </div>

              <div className="about-learning-timeline">
                {[
                  {
                    num: "01",
                    title: "Instructor-guided learning",
                    text: "Learn step by step with guidance and support from instructors.",
                  },
                  {
                    num: "02",
                    title: "Practical demonstrations",
                    text: "Understand beauty techniques through practical demonstrations.",
                  },
                  {
                    num: "03",
                    title: "Hands-on skill development",
                    text: "Practise techniques and develop your own beauty skills.",
                  },
                  {
                    num: "04",
                    title: "Confidence and creativity",
                    text: "Discover your creativity and grow your confidence through learning.",
                  },
                ].map((step) => (
                  <div
                    key={step.num}
                    className="up-card about-learning-step about-reveal"
                  >
                    <span className="about-step-number">{step.num}</span>
                    <div>
                      <h3>{step.title}</h3>
                      <p>{step.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 06 — ACADEMY DISCIPLINES */}
        <section className="up-section up-section-alt about-courses">
          <div className="up-container">
            <div className="about-courses-heading about-reveal">
              <div>
                <span className="up-eyebrow">
                  <span className="up-eyebrow-line" />
                  Explore Your Passion
                </span>
                <h2 className="up-heading">
                  The World of <em>Beauty &amp; Creativity.</em>
                </h2>
              </div>

              <Link to="/beauty" className="up-btn up-btn-gold">
                <span>Discover Our Courses</span>
                <ArrowRight size={16} />
              </Link>
            </div>

            <div className="about-discipline-list">
              {[
                {
                  idx: "01",
                  title: "Professional Makeup",
                  desc: "Learn professional makeup techniques and creative styling.",
                  img: "/images/makartistry.jpg",
                },
                {
                  idx: "02",
                  title: "Hair Styling",
                  desc: "Explore modern hairstyles and professional hair techniques.",
                  img: "/images/haircare.jpg",
                },
                {
                  idx: "03",
                  title: "Skin Care",
                  desc: "Understand skincare treatments and beauty essentials.",
                  img: "/images/facecare.jpg",
                },
                {
                  idx: "04",
                  title: "Nail Art",
                  desc: "Develop your creativity with nail art and nail care.",
                  img: "/images/nailss.jpg",
                },
              ].map((item) => (
                <Link
                  to="/beauty"
                  key={item.idx}
                  className="up-card about-course-row about-reveal"
                >
                  <span className="about-course-index">{item.idx}</span>
                  <div className="about-course-info">
                    <h3>{item.title}</h3>
                    <p>{item.desc}</p>
                  </div>
                  <img src={item.img} alt={item.title} loading="lazy" />
                  <ArrowRight size={18} className="about-course-arrow" />
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 07 — WHY ELORA */}
        <section className="up-section about-why">
          <div className="up-container">
            <div className="about-why-heading about-reveal">
              <span className="up-eyebrow">
                <span className="up-eyebrow-line" />
                The Elora Difference
                <span className="up-eyebrow-line" />
              </span>
              <h2 className="up-heading">
                What Makes Learning <em>Meaningful?</em>
              </h2>
            </div>

            <div className="about-why-grid">
              {[
                {
                  Icon: Flower2,
                  title: "Practical Learning",
                  desc: "Learn techniques through demonstrations and practical activities.",
                },
                {
                  Icon: Sparkles,
                  title: "Expert Guidance",
                  desc: "Learn step by step with guidance and support from instructors.",
                },
                {
                  Icon: Heart,
                  title: "Creative Skills",
                  desc: "Discover your creativity and develop your personal beauty skills.",
                },
                {
                  Icon: ShieldCheck,
                  title: "Hygiene & Care",
                  desc: "Understand cleanliness, product care and professional practices.",
                },
              ].map(({ Icon, title, desc }) => (
                <div key={title} className="up-card about-why-card about-reveal">
                  <div className="about-why-icon">
                    <Icon size={20} />
                  </div>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 08 — GALLERY */}
        <section className="up-section up-section-alt about-gallery">
          <div className="up-container">
            <div className="about-gallery-heading about-reveal">
              <div>
                <span className="up-eyebrow">
                  <span className="up-eyebrow-line" />
                  Inside Elora
                </span>
                <h2 className="up-heading">
                  Beauty, Learning &amp; <em>Inspiration.</em>
                </h2>
              </div>
              <p className="up-subtitle">The Elora Experience</p>
            </div>

            <div className="about-gallery-grid">
              <div className="about-gallery-item about-reveal">
                <img
                  src="/images/gall1.jpg"
                  alt="Beauty makeup session"
                  loading="lazy"
                />
              </div>
              <div className="about-gallery-item about-reveal">
                <img
                  src="/images/gall2.jpg"
                  alt="Professional makeup products"
                  loading="lazy"
                />
              </div>
              <div className="about-gallery-item about-reveal">
                <img
                  src="/images/galll3.jpg"
                  alt="Luxury beauty salon"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 09 — FINAL CTA */}
        <section className="up-section about-cta-section">
          <div className="up-container">
            <div className="about-cta-card about-reveal">
              <span className="about-cta-eyebrow">
                Your Beauty Journey Starts Here
              </span>
              <h2>
                Discover Your Potential.{" "}
                <em>Create Your Own Beauty Story.</em>
              </h2>
              <p>
                Explore beauty education, develop your skills and grow your
                confidence with Elora Beauty Academy.
              </p>
              <Link to="/beauty" className="up-btn up-btn-ivory">
                <span>Explore Our Courses</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <style>{`
        .elora-about {
          background: var(--up-bg);
          color: var(--text);
          overflow: hidden;
        }

        .elora-about .about-reveal {
          opacity: 0;
          transform: translateY(24px);
          transition: opacity 0.7s ease, transform 0.7s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .elora-about .about-reveal.is-visible {
          opacity: 1;
          transform: translateY(0);
        }

        /* HERO */
        .about-intro {
          background: var(--up-hero-grad);
          padding: 28px 0 64px;
        }

        .about-intro-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-bottom: 14px;
          border-bottom: 1px solid var(--border);
          color: var(--muted);
          font-size: 11px;
          letter-spacing: 2.2px;
          font-weight: 600;
        }

        .about-intro-main {
          display: grid;
          grid-template-columns: 0.95fr 1.05fr;
          align-items: center;
          gap: clamp(28px, 5vw, 56px);
          padding-top: 38px;
        }

        .about-intro h1 {
          font-family: var(--font-serif);
          color: var(--brown);
          font-size: clamp(42px, 5.5vw, 72px);
          line-height: 1.05;
          font-weight: 600;
          margin: 14px 0 12px;
        }

        .about-intro h1 em {
          color: var(--primary);
          font-style: italic;
          font-weight: 500;
        }

        .about-hero-subtitle {
          font-family: var(--font-serif);
          font-style: italic;
          font-size: clamp(20px, 2.2vw, 26px);
          color: var(--primary);
          margin-bottom: 16px;
        }

        .about-intro-description {
          max-width: 470px;
          color: var(--muted);
          font-size: 16.5px;
          line-height: 1.8;
          margin: 0;
        }

        .about-intro-bottom {
          display: flex;
          flex-wrap: wrap;
          gap: 14px;
          margin-top: 26px;
        }

        .about-intro-visual {
          position: relative;
          height: 480px;
          max-width: 540px;
          width: 100%;
          margin: 0 auto;
        }

        .about-intro-image {
          position: absolute;
          inset: 14px 10% 14px 6%;
          border-radius: 190px 190px 24px 24px;
          overflow: hidden;
          border: 6px solid var(--ivory);
          box-shadow: var(--up-card-shadow);
        }

        .about-intro-image img,
        .about-image-frame img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          transition: transform 0.7s ease;
        }

        .about-intro-visual:hover .about-intro-image img {
          transform: scale(1.04);
        }

        .about-image-frame {
          position: absolute;
          overflow: hidden;
          border: 5px solid var(--ivory);
          border-radius: 16px;
          box-shadow: var(--up-card-shadow);
          z-index: 2;
        }

        .about-frame-one {
          width: 32%;
          height: 165px;
          right: 0;
          top: 24px;
        }

        .about-frame-two {
          width: 34%;
          height: 155px;
          left: 0;
          bottom: 24px;
        }

        .about-image-index {
          position: absolute;
          right: 6%;
          bottom: 8px;
          z-index: 3;
          padding: 8px 16px;
          border-radius: 999px;
          background: var(--up-surface);
          border: 1px solid var(--border);
          color: var(--primary);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 1.5px;
        }

        /* STORY */
        .about-story-inner {
          display: grid;
          grid-template-columns: 0.9fr 1.1fr;
          gap: clamp(28px, 5vw, 60px);
          align-items: center;
        }

        .about-story-visual {
          position: relative;
          height: 410px;
          border-radius: 22px;
          overflow: hidden;
          border: 6px solid var(--ivory);
          box-shadow: var(--up-card-shadow);
        }

        .about-story-visual img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .about-story-tag {
          position: absolute;
          left: 16px;
          bottom: 16px;
          padding: 8px 16px;
          border-radius: 999px;
          background: var(--up-surface-glass);
          border: 1px solid var(--border);
          color: var(--primary);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 1.4px;
          text-transform: uppercase;
        }

        .about-story-content {
          padding-left: 28px;
          border-left: 2px solid var(--border);
        }

        .about-story-content h2 {
          font-size: clamp(28px, 3.3vw, 42px);
        }

        .about-story-content p {
          color: var(--muted);
          font-size: 16.5px;
          line-height: 1.85;
          margin: 0;
        }

        /* EXPERIENCES */
        .about-experience-heading {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          flex-wrap: wrap;
          gap: 20px;
          margin-bottom: 34px;
        }

        .about-experience-heading .up-heading {
          font-size: clamp(28px, 3.3vw, 42px);
          margin-bottom: 0;
        }

        .about-experience-heading p {
          max-width: 380px;
        }

        .about-experience-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
        }

        .about-experience {
          position: relative;
          min-height: 430px;
          border-radius: 22px;
          overflow: hidden;
          border: 1px solid var(--border);
          box-shadow: var(--up-card-shadow);
        }

        .about-experience img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.75s ease;
        }

        .about-experience:hover img {
          transform: scale(1.05);
        }

        .about-experience::after {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(to top, rgba(43, 23, 13, 0.85), rgba(43, 23, 13, 0.12) 70%);
        }

        .about-experience-content {
          position: absolute;
          inset: auto 0 0 0;
          z-index: 2;
          padding: 32px;
          color: #FFF8EF;
        }

        .about-experience-number {
          color: #E4BA75;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 2px;
          text-transform: uppercase;
        }

        .about-experience-content h3 {
          font-family: var(--font-serif);
          font-size: 32px;
          font-weight: 500;
          margin: 8px 0 8px;
        }

        .about-experience-content p {
          color: #EEDFCC;
          font-size: 15.5px;
          line-height: 1.65;
          max-width: 380px;
          margin: 0 0 16px;
        }

        .about-experience-link {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: #E4BA75;
          font-size: 13px;
          font-weight: 700;
          text-decoration: none;
          border-bottom: 1px solid #E4BA75;
          padding-bottom: 4px;
        }

        /* VIDEO SECTION */
        .about-video-heading {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          flex-wrap: wrap;
          gap: 20px;
          margin-bottom: 42px;
        }

        .about-video-heading .up-heading {
          font-size: clamp(28px, 3.3vw, 42px);
          margin-bottom: 0;
        }

        .about-video-heading p {
          max-width: 380px;
        }

        .about-video-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 32px;
        }

        .about-video-card {
          text-align: center;
        }

        .about-video-media {
          max-width: 290px;
          aspect-ratio: 0.8;
          margin: 0 auto 20px;
          padding: 8px;
          border-radius: 50% / 43%;
          background: var(--up-gold-grad);
          box-shadow: var(--up-card-shadow);
          overflow: hidden;
        }

        .about-video-media video {
          width: 100%;
          height: 100%;
          object-fit: cover;
          border-radius: 50% / 43%;
          display: block;
        }

        .about-video-number {
          color: var(--primary);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 2px;
          text-transform: uppercase;
        }

        .about-video-card h3 {
          font-family: var(--font-serif);
          color: var(--brown);
          font-size: 22px;
          margin: 6px 0 6px;
        }

        .about-video-card p {
          color: var(--muted);
          font-size: 13.5px;
          margin: 0;
        }

        /* LEARNING */
        .about-learning-heading {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          flex-wrap: wrap;
          gap: 20px;
          margin-bottom: 34px;
        }

        .about-learning-heading .up-heading {
          font-size: clamp(28px, 3.3vw, 42px);
          margin-bottom: 0;
        }

        .about-learning-heading p {
          max-width: 400px;
        }

        .about-learning-main {
          display: grid;
          grid-template-columns: 0.9fr 1.1fr;
          gap: 28px;
          align-items: center;
        }

        .about-learning-image {
          height: 430px;
          border-radius: 22px;
          overflow: hidden;
          border: 6px solid var(--ivory);
          box-shadow: var(--up-card-shadow);
        }

        .about-learning-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .about-learning-timeline {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .about-learning-step {
          display: flex;
          align-items: flex-start;
          gap: 16px;
          padding: 18px 20px;
        }

        .about-step-number {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: var(--up-surface-soft);
          color: var(--primary);
          font-family: var(--font-serif);
          font-weight: 700;
          display: grid;
          place-items: center;
          flex-shrink: 0;
        }

        .about-learning-step h3 {
          font-family: var(--font-serif);
          color: var(--brown);
          font-size: 19.5px;
          margin: 0 0 4px;
        }

        .about-learning-step p {
          color: var(--muted);
          font-size: 14.5px;
          margin: 0;
        }

        /* DISCIPLINES */
        .about-courses-heading {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          flex-wrap: wrap;
          gap: 20px;
          margin-bottom: 30px;
        }

        .about-courses-heading .up-heading {
          font-size: clamp(28px, 3.3vw, 42px);
          margin-bottom: 0;
        }

        .about-discipline-list {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .about-course-row {
          display: grid;
          grid-template-columns: 50px 1fr 120px 28px;
          align-items: center;
          gap: 18px;
          padding: 16px 22px;
          text-decoration: none;
        }

        .about-course-index {
          font-family: var(--font-serif);
          font-size: 20px;
          font-weight: 700;
          color: var(--primary);
        }

        .about-course-info h3 {
          font-family: var(--font-serif);
          color: var(--brown);
          font-size: 22.5px;
          margin: 0 0 4px;
        }

        .about-course-info p {
          color: var(--muted);
          font-size: 14.5px;
          margin: 0;
        }

        .about-course-row img {
          width: 120px;
          height: 74px;
          object-fit: cover;
          border-radius: 12px;
        }

        .about-course-arrow {
          color: var(--primary);
        }

        /* WHY */
        .about-why-heading {
          text-align: center;
          margin-bottom: 34px;
        }

        .about-why-heading .up-heading {
          font-size: clamp(28px, 3.3vw, 42px);
        }

        .about-why-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 18px;
        }

        .about-why-card {
          padding: 24px 20px;
          text-align: center;
        }

        .about-why-icon {
          width: 46px;
          height: 46px;
          margin: 0 auto 14px;
          border-radius: 50%;
          background: var(--up-surface-soft);
          color: var(--primary);
          display: grid;
          place-items: center;
        }

        .about-why-card h3 {
          font-family: var(--font-serif);
          color: var(--brown);
          font-size: 20px;
          margin: 0 0 8px;
        }

        .about-why-card p {
          color: var(--muted);
          font-size: 14.5px;
          line-height: 1.65;
          margin: 0;
        }

        /* GALLERY */
        .about-gallery-heading {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          flex-wrap: wrap;
          gap: 20px;
          margin-bottom: 30px;
        }

        .about-gallery-heading .up-heading {
          font-size: clamp(28px, 3.3vw, 42px);
          margin-bottom: 0;
        }

        .about-gallery-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 20px;
        }

        .about-gallery-item {
          height: 310px;
          border-radius: 20px;
          overflow: hidden;
          border: 1px solid var(--border);
          box-shadow: var(--up-card-shadow);
        }

        .about-gallery-item img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          transition: transform 0.7s ease;
        }

        .about-gallery-item:hover img {
          transform: scale(1.06);
        }

        /* CTA */
        .about-cta-card {
          background: var(--up-coffee-grad);
          color: #FFF8EF;
          border-radius: 26px;
          padding: clamp(36px, 5vw, 62px) clamp(24px, 4vw, 48px);
          text-align: center;
          border: 1px solid rgba(214, 163, 84, 0.4);
          box-shadow: var(--up-card-shadow);
        }

        .about-cta-eyebrow {
          display: inline-block;
          color: #E4BA75;
          font-size: 11.5px;
          font-weight: 700;
          letter-spacing: 2.2px;
          text-transform: uppercase;
          margin-bottom: 10px;
        }

        .about-cta-card h2 {
          font-family: var(--font-serif);
          color: #FFF8EF;
          font-size: clamp(28px, 3.5vw, 44px);
          font-weight: 600;
          margin: 0 0 12px;
        }

        .about-cta-card h2 em {
          color: #E4BA75;
          font-style: italic;
        }

        .about-cta-card p {
          color: #E6D5C1;
          font-size: 15.5px;
          max-width: 540px;
          margin: 0 auto 24px;
        }

        @media (max-width: 960px) {
          .about-intro-main,
          .about-story-inner,
          .about-experience-grid,
          .about-learning-main,
          .about-video-grid,
          .about-gallery-grid {
            grid-template-columns: 1fr;
          }

          .about-why-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .about-story-content {
            padding-left: 0;
            border-left: none;
          }

          .about-intro-visual {
            height: 380px;
          }
        }

        @media (max-width: 600px) {
          .about-why-grid {
            grid-template-columns: 1fr;
          }

          .about-course-row {
            grid-template-columns: 36px 1fr 24px;
          }

          .about-course-row img {
            display: none;
          }
        }
      `}</style>
    </>
  );
}
