
import { useEffect } from "react";
import { Link } from "react-router-dom";

export default function AboutSection() {
  useEffect(() => {
    const items = document.querySelectorAll(
      ".elora-about .about-reveal"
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
      { threshold: 0.12 }
    );

    items.forEach((item) => observer.observe(item));

    return () => observer.disconnect();
  }, []);

  const videos = [
    {
      number: "01",
      title: "The Art of Beauty",
      description: "Discover the details behind professional beauty treatments.",
      src: "/videos/about-treatment.mp4",
      poster:
        "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=900&q=85",
    },
    {
      number: "02",
      title: "Learn With Elora",
      description: "A glimpse into practical beauty learning and training.",
      src: "/videos/about-training.mp4",
      poster:
        "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=900&q=85",
    },
    {
      number: "03",
      title: "Inside Elora",
      description: "Explore the atmosphere and creativity of our academy.",
      src: "/videos/about-academy.mp4",
      poster:
        "https://images.unsplash.com/photo-1600948836101-f9ffda59d250?auto=format&fit=crop&w=900&q=85",
    },
  ];

  const courses = [
    {
      number: "01",
      title: "Makeup Artistry",
      description:
        "Explore makeup techniques, colour combinations and creative looks.",
      image:
        "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=700&q=85",
    },
    {
      number: "02",
      title: "Skin Care",
      description:
        "Understand skincare routines, facial treatments and skin care techniques.",
      image:
        "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=700&q=85",
    },
    {
      number: "03",
      title: "Hair Styling",
      description:
        "Learn hairstyling basics, styling methods and creative hair looks.",
      image:
        "https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=700&q=85",
    },
    {
      number: "04",
      title: "Beauty Essentials",
      description:
        "Learn about beauty tools, products, hygiene and professional care.",
      image:
        "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=700&q=85",
    },
  ];

  return (
    <>
      <style>{`

/* =========================================
   ELORA ABOUT — LUXURY EDITORIAL EXPERIENCE
========================================= */

.elora-about {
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
  overflow: hidden;
  background: var(--cream);
  color: var(--mocha);
  font-family: Georgia, "Times New Roman", serif;
}

.elora-about *,
.elora-about *::before,
.elora-about *::after {
  box-sizing: border-box;
}

.elora-about img,
.elora-about video {
  display: block;
  width: 100%;
}

.elora-about img {
  object-fit: cover;
}

.elora-about p {
  font-family: Arial, sans-serif !important;
  font-size: 17px !important;
  color: rgb(54, 54, 51) !important;
  line-height: 1.9 !important;
  font-weight: 500;
}

.elora-about a {
  text-decoration: none;
}

/* =========================================
   REVEAL ANIMATIONS
========================================= */

.elora-about .about-reveal {
  opacity: 0;
  transform: translateY(35px);
  transition:
    opacity .9s ease,
    transform .9s cubic-bezier(.2,.7,.2,1);
}

.elora-about .about-reveal.is-visible {
  opacity: 1;
  transform: translateY(0);
}

.elora-about .about-delay-1 { transition-delay: .12s; }
.elora-about .about-delay-2 { transition-delay: .22s; }
.elora-about .about-delay-3 { transition-delay: .32s; }

/* =========================================
   LABELS & HEADINGS
========================================= */

.elora-about .about-label {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  color: var(--gold);
  font: 600 10px Arial, sans-serif;
  letter-spacing: 2.8px;
  text-transform: uppercase;
}

.elora-about .about-label::before {
  content: "";
  width: 28px;
  height: 1px;
  background: var(--gold);
}

.elora-about .about-section-heading {
  font-size: clamp(50px, 4.5vw, 58px);
  line-height: 1.15;
  font-weight: 600;
  margin: 18px 0;
  color: var(--mocha);
}

.elora-about .about-section-heading em {
  color: var(--gold);
  font-weight: 400;
}

.elora-about .about-section-description {
  color: var(--muted);
  font-size: 29px;
  line-height: 1.95;
}

/* =========================================
   BUTTONS
========================================= */

.elora-about .about-gold-link {
  display: inline-flex;
  align-items: center;
  gap: 20px;
  padding: 14px 20px;
  border: 1px solid var(--gold);
  color: var(--mocha);
  font: 16px Arial, sans-serif;
  letter-spacing: 1px;
  transition: .35s ease;
}

.elora-about .about-gold-link span {
  font-size: 17px;
  transition: transform .3s ease;
}

.elora-about .about-gold-link:hover {
  background: var(--mocha);
  color: var(--cream);
  border-color: var(--mocha);
}

.elora-about .about-gold-link:hover span {
  transform: translate(4px, -3px);
}

/* =========================================
   01 — CINEMATIC EDITORIAL HERO
========================================= */

.elora-about .about-intro {
  position: relative;
  max-width: 1600px;
  margin: auto;
  padding: 35px 7% 70px;
  background:
    radial-gradient(ellipse at 80% 30%, #E8D8C4 0%, transparent 42%),
    var(--cream);
}

.elora-about .about-intro-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--line);
  color: var(--brown);
  font: 10px Arial, sans-serif;
  letter-spacing: 2.3px;
}

.elora-about .about-intro-main {
  display: grid;
  grid-template-columns: .88fr 1.12fr;
  align-items: center;
  gap: 30px;
  padding-top: 45px;
}

.elora-about .about-intro-content {
  position: relative;
  z-index: 3;
}

.elora-about .about-intro h1 {
  color: var(--mocha);
  font-size: clamp(54px, 6.4vw, 88px);
  line-height: .99;
  letter-spacing: -3px;
  font-weight: 400;
  margin: 27px 0 17px;
}

.elora-about .about-intro h1 em {
  color: var(--gold);
  font-weight: 400;
}

.elora-about .about-hero-subtitle {
  color: #A27E55;
  font-size: clamp(21px, 2.5vw, 30px);
  font-style: italic;
  margin-bottom: 24px;
}

.elora-about .about-intro-description {
  max-width: 420px;
}

.elora-about .about-intro-bottom {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 22px;
  margin-top: 28px;
}

.elora-about .about-intro-side-note {
  font: 9px Arial, sans-serif;
  letter-spacing: 1.4px;
  color: var(--muted);
}

.elora-about .about-intro-visual {
  position: relative;
  height: 540px;
  margin-right: 35px;
}

.elora-about .about-intro-image {
  position: absolute;
  inset: 0 9% 0 4%;
  overflow: hidden;
  clip-path: polygon(13% 0, 100% 0, 100% 86%, 83% 100%, 0 100%, 0 15%);
  box-shadow: 0 25px 65px #6E503026;
}

.elora-about .about-intro-image img {
  height: 100%;
  transition: transform 1.3s ease;
}

.elora-about .about-intro-visual:hover .about-intro-image img {
  transform: scale(1.045);
}

.elora-about .about-image-frame {
  position: absolute;
  overflow: hidden;
  border: 5px solid var(--cream);
  outline: 1px solid var(--gold);
  box-shadow: 0 15px 35px #49332135;
  transition: transform .5s ease;
}

.elora-about .about-image-frame img {
  height: 100%;
}

.elora-about .about-frame-one {
  width: 32%;
  height: 215px;
  right: -1%;
  top: 9%;
  transform: rotate(5deg);
}

.elora-about .about-frame-two {
  width: 30%;
  height: 195px;
  left: -5%;
  bottom: 7%;
  transform: rotate(-6deg);
}

.elora-about .about-frame-one:hover {
  transform: rotate(1deg) translateY(-7px);
}

.elora-about .about-frame-two:hover {
  transform: rotate(-2deg) translateY(-7px);
}

.elora-about .about-frame-caption {
  position: absolute;
  bottom: 8px;
  right: 10px;
  color: var(--gold);
  font: 8px Arial, sans-serif;
  letter-spacing: 1.5px;
}

.elora-about .about-hero-stamp {
  position: absolute;
  top: 3%;
  left: 0;
  width: 78px;
  height: 78px;
  border: 1px solid var(--gold);
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background: #F8F3EBD9;
  color: var(--mocha);
  animation: aboutFloat 5s ease-in-out infinite;
}

.elora-about .about-hero-stamp span {
  color: var(--gold);
  font-size: 21px;
}

.elora-about .about-hero-stamp small {
  font: 7px Arial, sans-serif;
  letter-spacing: 1px;
}

.elora-about .about-image-index {
  position: absolute;
  right: 0;
  bottom: 3%;
  background: var(--cream);
  padding: 12px 15px;
  color: var(--gold);
  font: 9px Arial, sans-serif;
  letter-spacing: 2px;
}

.elora-about .about-hero-bottom {
  display: flex;
  justify-content: space-between;
  gap: 20px;
  padding-top: 20px;
  border-top: 1px solid var(--line);
  color: #927D68;
  font: 9px Arial, sans-serif;
  letter-spacing: 1.7px;
}

/* =========================================
   02 — BRAND STORY
========================================= */

.elora-about .about-story {
  padding: 100px 7%;
  background: #EFE5D8;
  position: relative;
}

.elora-about .about-story-inner {
  max-width: 1350px;
  margin: auto;
  display: grid;
  grid-template-columns: .8fr 1.2fr;
  gap: 75px;
  align-items: center;
}

.elora-about .about-story-visual {
  position: relative;
  height: 440px;
  overflow: hidden;
}

.elora-about .about-story-visual img {
  height: 100%;
  transition: transform 1s ease;
}

.elora-about .about-story-visual:hover img {
  transform: scale(1.05);
}

.elora-about .about-story-visual::after {
  content: "THE ELORA STORY";
  position: absolute;
  left: 0;
  bottom: 0;
  padding: 14px 20px;
  background: var(--cream);
  color: var(--gold);
  font: 9px Arial, sans-serif;
  letter-spacing: 2px;
}

.elora-about .about-story-content {
  padding-left: 35px;
  border-left: 1px solid #CBB69A;
}

.elora-about .about-story-content p {
  max-width: 650px;
}

/* =========================================
   03 — TWO MAIN PILLARS
========================================= */

.elora-about .about-experiences {
  padding: 100px 7%;
  background: var(--cream);
}

.elora-about .about-experience-inner {
  max-width: 1400px;
  margin: auto;
}

.elora-about .about-experience-heading {
  display: flex;
  justify-content: space-between;
  align-items: end;
  gap: 30px;
  margin-bottom: 42px;
}

.elora-about .about-experience-heading p {
  max-width: 350px;
}

.elora-about .about-experience-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 25px;
}

.elora-about .about-experience {
  position: relative;
  min-height: 480px;
  overflow: hidden;
  background: var(--sand);
}

.elora-about .about-experience img {
  position: absolute;
  inset: 0;
  height: 100%;
  transition: transform 1s ease;
}

.elora-about .about-experience:hover img {
  transform: scale(1.055);
}

.elora-about .about-experience::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to top,
    rgba(47, 32, 23, .78),
    rgba(47, 32, 23, .05) 72%
  );
}

.elora-about .about-experience-content {
  position: absolute;
  left: 0;
  bottom: 0;
  z-index: 2;
  padding: 36px;
  color: white;
}

.elora-about .about-experience-number {
  color: #E9CCA0;
  font: 9px Arial, sans-serif;
  letter-spacing: 3px;
}

.elora-about .about-experience-content h3 {
  font-size: clamp(33px, 4vw, 48px);
  font-weight: 400;
  margin: 17px 0 10px;
}

.elora-about .about-experience-content p {
  max-width: 380px;
  color: #F8F3EB !important;
}

.elora-about .about-experience-link {
  display: inline-flex;
  align-items: center;
  gap: 15px;
  margin-top: 15px;
  color: #F0D5AA;
  font: 10px Arial, sans-serif;
  letter-spacing: 1.5px;
  border-bottom: 1px solid #E3C393;
  padding-bottom: 8px;
}

/* =========================================
   04 — VIDEO JOURNAL
========================================= */

/* ================================
   ELORA LUXURY VIDEO SECTION
================================ */

.about-video-section {
  position: relative;
  padding: 100px 6%;
  background: #F8F3EB;
  overflow: hidden;
}

.about-video-inner {
  max-width: 1250px;
  margin: 0 auto;
}

/* Heading */

.about-video-heading {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 40px;
  margin-bottom: 65px;
}

.about-video-heading .about-label {
  display: inline-block;
  color: #B89462;
  font-size: 11px;
  letter-spacing: 3px;
  font-weight: 600;
  margin-bottom: 18px;
}

.about-video-heading .about-section-heading {
  color: #574438;
  font-family: Georgia, serif;
  font-size: clamp(34px, 4vw, 52px);
  line-height: 1.18;
  font-weight: 400;
  margin: 0;
}

.about-video-heading .about-section-heading em {
  color: #B89462;
  font-weight: 400;
}

.about-video-heading > p {
  max-width: 350px;
  color: #79695D;
  font-size: 14px;
  line-height: 1.9;
  margin: 0 0 5px;
}

/* Video Grid */

.about-video-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 55px;
  align-items: start;
}

/* Individual Cards */

.about-video-card {
  text-align: center;
  min-width: 0;
  background: transparent;
  border: none;
  padding: 0;
}

/* Mirror Frame */

.about-video-media {
  position: relative;
  width: 100%;
  max-width: 310px;
  aspect-ratio: 0.78;
  margin: 0 auto 28px;
  padding: 9px;
  border-radius: 50% / 43%;
  overflow: hidden;
  isolation: isolate;

  background: linear-gradient(
    135deg,
    #e8d5ae,
    #a77c43,
    #f5e5bd,
    #b58a50,
    #e8d5ae
  );

  border: 1px solid #b89462;

  box-shadow:
    0 0 0 5px #F8F3EB,
    0 0 0 7px rgba(184, 148, 98, 0.55),
    0 18px 35px rgba(87, 68, 56, 0.15);

  transition:
    transform 0.5s ease,
    box-shadow 0.5s ease;
}

/* Inner mirror border */

.about-video-media::before {
  content: "";
  position: absolute;
  inset: 5px;
  border: 1px solid rgba(255, 248, 225, 0.8);
  border-radius: inherit;
  pointer-events: none;
  z-index: 2;
}

/* Video stays inside mirror */

.about-video-media video {
  position: absolute;
  inset: 9px;
  width: calc(100% - 18px);
  height: calc(100% - 18px);
  display: block;
  object-fit: cover;
  border-radius: 50% / 43%;
  overflow: hidden;
  z-index: 1;
  background: #e8ddd0;
}

/* Mirror hover */

.about-video-card:hover .about-video-media {
  transform: translateY(-9px) scale(1.025);

  box-shadow:
    0 0 0 5px #F8F3EB,
    0 0 0 8px rgba(184, 148, 98, 0.8),
    0 25px 45px rgba(87, 68, 56, 0.22);
}

/* Text below videos */

.about-video-number {
  display: inline-block;
  color: #B89462;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 3px;
  margin-bottom: 12px;
}

.about-video-card h3 {
  font-family: Georgia, serif;
  color: #574438;
  font-size: 23px;
  font-weight: 400;
  margin: 0 0 10px;
}

.about-video-card p {
  color: #837367;
  font-size: 13px;
  line-height: 1.8;
  max-width: 260px;
  margin: 0 auto;
}

/* Bottom Note */

.about-video-note {
  text-align: center;
  margin-top: 75px;
  color: #B89462;
  font-size: 10px;
  letter-spacing: 4px;
}

/* Tablet */

@media (max-width: 900px) {
  .about-video-section {
    padding: 80px 5%;
  }

  .about-video-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 45px 25px;
  }

  .about-video-card:last-child {
    grid-column: 1 / -1;
  }

  .about-video-heading {
    align-items: flex-start;
    flex-direction: column;
    gap: 18px;
  }
}

/* Mobile */

@media (max-width: 580px) {
  .about-video-section {
    padding: 65px 20px;
  }

  .about-video-heading {
    margin-bottom: 45px;
  }

  .about-video-heading .about-section-heading {
    font-size: 35px;
  }

  .about-video-heading > p {
    font-size: 13px;
  }

  .about-video-grid {
    grid-template-columns: 1fr;
    gap: 48px;
  }

  .about-video-card:last-child {
    grid-column: auto;
  }

  .about-video-media {
    max-width: 270px;
  }

  .about-video-card h3 {
    font-size: 21px;
  }

  .about-video-note {
    font-size: 9px;
    letter-spacing: 2px;
    margin-top: 55px;
  }
}


/* =========================================
   05 — LEARNING PHILOSOPHY
========================================= */

.elora-about .about-learning {
  padding: 100px 7%;
  background: #E6D5C1;
}

.elora-about .about-learning-inner {
  max-width: 1400px;
  margin: auto;
}

.elora-about .about-learning-heading {
  display: grid;
  grid-template-columns: 1fr .7fr;
  gap: 45px;
  align-items: end;
  margin-bottom: 45px;
}

.elora-about .about-learning-main {
  display: grid;
  grid-template-columns: .85fr 1.15fr;
  gap: 65px;
  align-items: center;
}

.elora-about .about-learning-image {
  height: 450px;
  position: relative;
  overflow: hidden;
  border: 8px solid var(--cream);
  outline: 1px solid var(--gold);
}

.elora-about .about-learning-image img {
  height: 100%;
}

.elora-about .about-learning-image span {
  position: absolute;
  bottom: 15px;
  left: 15px;
  padding: 12px 15px;
  background: var(--cream);
  color: var(--gold);
  font: 9px Arial, sans-serif;
  letter-spacing: 2px;
}

.elora-about .about-learning-timeline {
  border-top: 1px solid #C4AC8E;
}

.elora-about .about-learning-step {
  display: grid;
  grid-template-columns: 55px 1fr;
  gap: 18px;
  padding: 24px 0;
  border-bottom: 1px solid #C4AC8E;
  transition: padding .3s ease;
}

.elora-about .about-learning-step:hover {
  padding-left: 9px;
}

.elora-about .about-step-number {
  color: var(--gold);
  font-size: 21px;
}

.elora-about .about-learning-step h3 {
  font-size: 19px;
  font-weight: 400;
  margin: 0 0 8px;
}

.elora-about .about-learning-step p {
  margin: 0;
}

/* =========================================
   06 — COURSE EDITORIAL COLLECTION
========================================= */
/* ================================
   ELORA COURSES SECTION
================================ */
/* ================================
   ABOUT COURSES
================================ */

/* =========================================
   ELORA COURSES — PREMIUM EDITORIAL DESIGN
========================================= */

.elora-about .about-courses {
  background: var(--cream);
  padding: 85px 7%;
  overflow: hidden;
}

.elora-about .about-courses-inner {
  max-width: 1250px;
  margin: 0 auto;
}

/* Heading */

.elora-about .about-courses-heading {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 35px;
  margin-bottom: 45px;
}

.elora-about .about-courses-heading > p {
  max-width: 330px;
  font-size: 14px;
  line-height: 1.8;
  color: var(--muted);
  margin-bottom: 7px;
}

/* Course Rows */

.elora-about .about-course-row {
  display: grid;
  grid-template-columns: 65px minmax(0, 1fr) 190px 35px;
  align-items: center;
  gap: 28px;
  padding: 22px 18px;
  border-top: 1px solid var(--line);
  transition: background 0.35s ease, padding 0.35s ease;
}

.elora-about .about-course-row:last-of-type {
  border-bottom: 1px solid var(--line);
}

.elora-about .about-course-row:hover {
  background: rgba(237, 225, 209, 0.45);
  padding-left: 25px;
  padding-right: 25px;
}

/* Number */

.elora-about .about-course-index {
  font-family: Georgia, serif;
  font-size: 19px;
  color: var(--gold);
}

/* Course Info */

.elora-about .about-course-info h3 {
  font-family: Georgia, serif;
  font-size: 23px;
  font-weight: 400;
  color: var(--mocha);
  margin: 0 0 8px;
}

.elora-about .about-course-info p {
  font-family: Arial, sans-serif;
  font-size: 13px;
  line-height: 1.7;
  color: var(--muted);
  margin: 0;
}

/* Course Images */

.elora-about .about-course-row > img {
  width: 190px;
  height: 115px;
  display: block;
  object-fit: cover;
  object-position: center;
  border-radius: 4px;
  border: 1px solid rgba(184, 148, 98, 0.35);
  transition: transform 0.5s ease, box-shadow 0.5s ease;
}

.elora-about .about-course-row:hover > img {
  transform: scale(1.035);
  box-shadow: 0 10px 25px rgba(87, 68, 56, 0.13);
}

/* Arrow */

.elora-about .about-course-arrow {
  font-size: 22px;
  color: var(--gold);
  transition: transform 0.3s ease;
}

.elora-about .about-course-row:hover .about-course-arrow {
  transform: translate(4px, -4px);
}

/* Bottom Link */

.elora-about .about-courses-link {
  display: flex;
  justify-content: flex-end;
  margin-top: 32px;
}

/* =========================================
   TABLET RESPONSIVE
========================================= */

@media (max-width: 900px) {

  .elora-about .about-courses {
    padding: 70px 5%;
  }

  .elora-about .about-course-row {
    grid-template-columns: 45px minmax(0, 1fr) 150px 25px;
    gap: 18px;
  }

  .elora-about .about-course-row > img {
    width: 150px;
    height: 105px;
  }

  .elora-about .about-course-info h3 {
    font-size: 20px;
  }

}

/* =========================================
   MOBILE RESPONSIVE
========================================= */

@media (max-width: 600px) {

  .elora-about .about-courses {
    padding: 55px 6%;
  }

  .elora-about .about-courses-heading {
    display: block;
    margin-bottom: 30px;
  }

  .elora-about .about-courses-heading > p {
    margin-top: 16px;
    max-width: 100%;
    font-size: 13px;
  }

  .elora-about .about-course-row {
    grid-template-columns: 30px minmax(0, 1fr) 22px;
    gap: 12px;
    padding: 18px 5px;
  }

  .elora-about .about-course-row:hover {
    padding-left: 8px;
    padding-right: 8px;
  }

  .elora-about .about-course-index {
    font-size: 15px;
    align-self: start;
    padding-top: 4px;
  }

  .elora-about .about-course-info h3 {
    font-size: 18px;
    margin-bottom: 5px;
  }

  .elora-about .about-course-info p {
    font-size: 12px;
    line-height: 1.6;
  }

  .elora-about .about-course-row > img {
    grid-column: 2;
    grid-row: 2;
    width: 100%;
    height: 145px;
    margin-top: 8px;
  }

  .elora-about .about-course-arrow {
    grid-column: 3;
    grid-row: 1;
    font-size: 19px;
  }

  .elora-about .about-courses-link {
    margin-top: 25px;
  }

}

/* Small Mobile */

@media (max-width: 380px) {

  .elora-about .about-course-row > img {
    height: 120px;
  }

  .elora-about .about-course-info h3 {
    font-size: 16px;
  }

}
  
 

/* =========================================
   07 — WHY ELORA
========================================= */

.elora-about .about-why {
  padding: 100px 7%;
  background: var(--cream);
}

.elora-about .about-why-inner {
  max-width: 1400px;
  margin: auto;
}

.elora-about .about-why-heading {
  margin-bottom: 45px;
}

.elora-about .about-why-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
}

.elora-about .about-why-card {
  padding: 32px 24px;
  border-right: 1px solid var(--line);
  transition: background .35s ease;
}

.elora-about .about-why-card:last-child {
  border-right: 0;
}

.elora-about .about-why-card:hover {
  background: #F0E6D9;
}

.elora-about .about-why-card > span {
  display: block;
  color: var(--gold);
  font-size: 29px;
  margin-bottom: 22px;
}

.elora-about .about-why-card h3 {
  font-size: 18px;
  font-weight: 400;
  margin: 0 0 12px;
}

.elora-about .about-why-card p {
  margin: 0;
}

/* =========================================
   08 — IMAGE GALLERY
========================================= */

.elora-about .about-gallery {
  padding: 100px 7%;
  background: #EFE5D8;
}

.elora-about .about-gallery-inner {
  max-width: 1400px;
  margin: auto;
}

.elora-about .about-gallery-heading {
  display: flex;
  align-items: end;
  justify-content: space-between;
  margin-bottom: 35px;
}

.elora-about .about-gallery-heading p {
  font-size: 9px !important;
  letter-spacing: 2px;
}

.elora-about .about-gallery-grid {
  display: grid;
  grid-template-columns: 1.15fr .85fr;
  grid-template-rows: 240px 240px;
  gap: 15px;
}

.elora-about .about-gallery-item {
  overflow: hidden;
  position: relative;
}

.elora-about .about-gallery-item:first-child {
  grid-column: 1;
  grid-row: 1 / 3;
}

.elora-about .about-gallery-item img {
  height: 100%;
  transition: transform .9s ease;
}

.elora-about .about-gallery-item:hover img {
  transform: scale(1.06);
}

/* =========================================
   09 — FINAL BRAND STATEMENT
========================================= */

.elora-about .about-cta {
  position: relative;
  overflow: hidden;
  padding: 100px 25px;
  text-align: center;
  background:
    radial-gradient(ellipse at center, #735D48, #574438 75%);
  color: var(--cream);
}

.elora-about .about-cta::before,
.elora-about .about-cta::after {
  content: "";
  position: absolute;
  width: 280px;
  height: 280px;
  border: 1px solid #D9BD9145;
  border-radius: 50%;
}

.elora-about .about-cta::before {
  top: -150px;
  left: -100px;
}

.elora-about .about-cta::after {
  right: -100px;
  bottom: -150px;
}

.elora-about .about-cta-content {
  max-width: 800px;
  margin: auto;
  position: relative;
  z-index: 2;
}

.elora-about .about-cta .about-label {
  color: #E3C393;
}

.elora-about .about-cta h2 {
  color: var(--cream);
  font-size: clamp(38px, 5vw, 62px);
  line-height: 1.2;
  font-weight: 400;
  margin: 24px 0;
}

.elora-about .about-cta h2 em {
  color: #E3C393;
  font-weight: 400;
}

.elora-about .about-cta p {
  color: #F0E4D7 !important;
  max-width: 580px;
  margin: 0 auto 30px;
}

.elora-about .about-cta a {
  display: inline-flex;
  align-items: center;
  gap: 18px;
  padding: 15px 25px;
  background: var(--cream);
  border: 1px solid var(--cream);
  color: var(--mocha);
  font: 10px Arial, sans-serif;
  letter-spacing: 1px;
  transition: .35s ease;
}

.elora-about .about-cta a:hover {
  background: transparent;
  color: var(--cream);
}

/* =========================================
   GOLD SHIMMER DETAIL
========================================= */

.elora-about .about-shimmer {
  position: relative;
  overflow: hidden;
}

.elora-about .about-shimmer::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(
    110deg,
    transparent 30%,
    rgba(255,255,255,.35) 48%,
    transparent 65%
  );
  transform: translateX(-120%);
  animation: aboutShimmer 5s ease-in-out infinite;
  pointer-events: none;
}

@keyframes aboutShimmer {
  0%, 65% { transform: translateX(-120%); }
  100% { transform: translateX(120%); }
}

@keyframes aboutFloat {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-9px); }
}

/* =========================================
   TABLET
========================================= */

@media (max-width: 1024px) {
  .elora-about .about-intro {
    padding-left: 5%;
    padding-right: 5%;
  }

  .elora-about .about-intro-main {
    gap: 20px;
  }

  .elora-about .about-intro-visual {
    height: 450px;
  }

  .elora-about .about-story-inner {
    gap: 40px;
  }

  .elora-about .about-experience {
    min-height: 410px;
  }

  .elora-about .about-learning-main {
    gap: 35px;
  }

  .elora-about .about-video-media {
    height: 210px;
  }

  .elora-about .about-course-row {
    grid-template-columns: 40px 1fr 140px 25px;
    gap: 16px;
  }

  .elora-about .about-why-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .elora-about .about-why-card:nth-child(2) {
    border-right: 0;
  }

  .elora-about .about-why-card:nth-child(1),
  .elora-about .about-why-card:nth-child(2) {
    border-bottom: 1px solid var(--line);
  }
}

/* =========================================
   MOBILE
========================================= */

@media (max-width: 768px) {
  .elora-about .about-intro {
    padding: 30px 6% 50px;
  }

  .elora-about .about-intro-top {
    font-size: 8px;
    letter-spacing: 1px;
  }

  .elora-about .about-intro-main {
    grid-template-columns: 1fr;
    gap: 35px;
    padding-top: 35px;
  }

  .elora-about .about-intro h1 {
    font-size: clamp(49px, 10vw, 70px);
  }

  .elora-about .about-intro-visual {
    height: 440px;
    max-width: 570px;
    width: 100%;
    margin: auto;
  }

  .elora-about .about-story,
  .elora-about .about-experiences,
  .elora-about .about-video-section,
  .elora-about .about-learning,
  .elora-about .about-courses,
  .elora-about .about-why,
  .elora-about .about-gallery {
    padding: 75px 6%;
  }

  .elora-about .about-story-inner {
    grid-template-columns: 1fr;
    gap: 30px;
  }

  .elora-about .about-story-visual {
    height: 350px;
  }

  .elora-about .about-story-content {
    padding-left: 22px;
  }

  .elora-about .about-experience-heading,
  .elora-about .about-video-heading,
  .elora-about .about-courses-heading,
  .elora-about .about-gallery-heading {
    display: block;
  }

  .elora-about .about-experience-heading p,
  .elora-about .about-video-heading p,
  .elora-about .about-courses-heading p {
    margin-top: 18px;
  }

  .elora-about .about-experience-grid {
    grid-template-columns: 1fr;
  }

  .elora-about .about-experience {
    min-height: 390px;
  }

  .elora-about .about-video-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .elora-about .about-video-media {
    height: 220px;
  }

  .elora-about .about-learning-heading {
    grid-template-columns: 1fr;
    gap: 15px;
  }

  .elora-about .about-learning-main {
    grid-template-columns: 1fr;
    gap: 35px;
  }

  .elora-about .about-learning-image {
    max-width: 520px;
    width: 100%;
    height: 390px;
    margin: auto;
  }

  .elora-about .about-course-row {
    grid-template-columns: 35px 1fr 110px 20px;
    gap: 12px;
  }

  .elora-about .about-course-info h3 {
    font-size: 19px;
  }

  .elora-about .about-course-thumb {
    height: 80px;
  }

  .elora-about .about-gallery-grid {
    grid-template-rows: 220px 180px;
  }
}

/* =========================================
   SMALL MOBILE
========================================= */

@media (max-width: 480px) {
  .elora-about p {
    font-size: 14px !important;
  }

  .elora-about .about-intro {
    padding: 25px 21px 42px;
  }

  .elora-about .about-intro-top span:last-child {
    display: none;
  }

  .elora-about .about-intro h1 {
    font-size: 49px;
    letter-spacing: -1.8px;
  }

  .elora-about .about-hero-subtitle {
    font-size: 22px;
  }

  .elora-about .about-intro-visual {
    height: 350px;
    margin-right: 12px;
  }

  .elora-about .about-frame-one {
    height: 145px;
    width: 34%;
  }

  .elora-about .about-frame-two {
    height: 140px;
    width: 32%;
  }

  .elora-about .about-hero-stamp {
    width: 62px;
    height: 62px;
  }

  .elora-about .about-hero-bottom {
    font-size: 7px;
    letter-spacing: .7px;
  }

  .elora-about .about-story,
  .elora-about .about-experiences,
  .elora-about .about-video-section,
  .elora-about .about-learning,
  .elora-about .about-courses,
  .elora-about .about-why,
  .elora-about .about-gallery {
    padding: 58px 21px;
  }

  .elora-about .about-section-heading {
    font-size: 36px;
  }

  .elora-about .about-story-visual {
    height: 290px;
  }

  .elora-about .about-experience {
    min-height: 340px;
  }

  .elora-about .about-experience-content {
    padding: 23px;
  }

  .elora-about .about-experience-content h3 {
    font-size: 34px;
  }

  .elora-about .about-video-grid {
    grid-template-columns: 1fr;
    gap: 20px;
  }

  .elora-about .about-video-media {
    height: 240px;
  }

  .elora-about .about-learning-image {
    height: 320px;
  }

  .elora-about .about-learning-step {
    grid-template-columns: 38px 1fr;
    gap: 12px;
    padding: 20px 0;
  }

  .elora-about .about-course-row {
    grid-template-columns: 28px 1fr 75px;
    gap: 9px;
    padding: 17px 0;
  }

  .elora-about .about-course-info h3 {
    font-size: 19px;
  }

  .elora-about .about-course-thumb {
    height: 70px;
  }

  .elora-about .about-course-arrow {
    display: none;
  }

  .elora-about .about-why-grid {
    grid-template-columns: 1fr;
  }

  .elora-about .about-why-card {
    border-right: 0;
    border-bottom: 1px solid var(--line);
    padding: 23px 12px;
  }

  .elora-about .about-why-card:last-child {
    border-bottom: 0;
  }

  .elora-about .about-gallery-grid {
    grid-template-columns: 1fr;
    grid-template-rows: 230px 170px 170px;
  }

  .elora-about .about-gallery-item:first-child {
    grid-column: 1;
    grid-row: 1;
  }

  .elora-about .about-gallery-item:nth-child(2) {
    grid-column: 1;
    grid-row: 2;
  }

  .elora-about .about-gallery-item:nth-child(3) {
    grid-column: 1;
    grid-row: 3;
  }

  .elora-about .about-cta {
    padding: 70px 22px;
  }

  .elora-about .about-cta h2 {
    font-size: 37px;
  }
}

/* =========================================
   ACCESSIBILITY
========================================= */

@media (prefers-reduced-motion: reduce) {
  .elora-about .about-reveal {
    opacity: 1;
    transform: none;
    transition: none;
  }

  .elora-about *,
  .elora-about *::before,
  .elora-about *::after {
    animation-duration: .01ms !important;
    transition-duration: .01ms !important;
  }
}

      `}</style>

      <main className="elora-about">

        {/* 01 — CINEMATIC HERO */}

        <section className="about-intro">

          {/* <div className="about-intro-top">
            <span>ELORA BEAUTY ACADEMY</span>
            <span>THE BEAUTY EDITION · EST. WITH PASSION</span>
          </div> */}

          <div className="about-intro-main">

            <div className="about-intro-content about-reveal">

              <span className="about-label">
                A BEAUTIFUL BEGINNING
              </span>

              <h1>
                BEAUTY
                <br />
                IS AN <em>ART.</em>
              </h1>

              <div className="about-hero-subtitle">
                And at Elora, we perfect it.
              </div>

              <p className="about-intro-description">
                At Elora Beauty Academy, beauty is more than an
                appearance. It is creativity, confidence and
                continuous learning. Discover a place where
                professional beauty experiences meet the art
                of education.
              </p>

              <div className="about-intro-bottom">
                <Link to="/beauty" className="about-gold-link">
                  Explore Our Academy <span>↗</span>
                </Link>

                <span className="about-intro-side-note">
                  BEAUTY · LEARNING · CONFIDENCE
                </span>
              </div>

            </div>

            <div className="about-intro-visual about-reveal about-delay-1">

              <div className="about-intro-image">
                <img
                  src="/public/images/aboutimg1.jpg"
                  alt="Beauty editorial portrait"
                />
              </div>

              <div className="about-image-frame about-frame-one">
                <img
                  src="public/images/about2.jpg"
                  alt="Beauty portrait"
                />
                <span className="about-frame-caption">
                  THE BEAUTY EDIT
                </span>
              </div>

              <div className="about-image-frame about-frame-two">
                <img
                  src="public/images/service1.jpg"
                  alt="Beauty inspiration"
                />
              </div>

              {/* <div className="about-hero-stamp">
                <span>✳</span>
                <small>BEAUTY</small>
                <small>WITH PURPOSE</small>
              </div> */}

              <span className="about-image-index">
                ELORA / 01
              </span>

            </div>

          </div>

          <div className="about-hero-bottom">
            <span>EST. WITH PASSION</span>
            <span>BEAUTY · EDUCATION · CONFIDENCE</span>
            <span>01 — 09</span>
          </div>

        </section>


        {/* 02 — BRAND STORY */}

        <section className="about-story">

          <div className="about-story-inner">

            <div className="about-story-visual about-reveal">
              <img
                src="public/images/service1.jpg"
              />
            </div>

            <div className="about-story-content about-reveal about-delay-1">

              <span className="about-label">OUR STORY</span>

              <h2 className="about-section-heading">
                A Place Where Beauty Meets
                <br />
                <em>Learning & Creativity.</em>
              </h2>

              <p>
                Elora Beauty Academy is designed for people who
                love beauty, creativity and self-growth. Our vision
                is to create a welcoming space where students can
                learn beauty techniques, develop practical skills
                and build confidence through guided learning.
                Along with our academy, we also focus on
                professional salon services and a comfortable
                beauty experience.
              </p>

            </div>

          </div>

        </section>


        {/* 03 — SERVICES AND ACADEMY */}

        <section className="about-experiences">

          <div className="about-experience-inner">

            <div className="about-experience-heading about-reveal">

              <div>
                <span className="about-label">THE ELORA WORLD</span>

                <h2 className="about-section-heading">
                  Two Experiences.
                  <br />
                  <em>One Beautiful Vision.</em>
                </h2>
              </div>

              <p>
                Professional beauty experiences and practical
                beauty education, thoughtfully brought together
                under one beautiful brand.
              </p>

            </div>

            <div className="about-experience-grid">

              <div className="about-experience about-reveal">

                <img
                  src="public/images/about2.jpg"
                  alt="Professional beauty salon services"
                />

                <div className="about-experience-content">
                  <span className="about-experience-number">
                    EXPERIENCE 01
                  </span>

                  <h3>Beauty Services</h3>

                  <p>
                    Discover professional beauty care,
                    personalized treatments and an experience
                    designed around you.
                  </p>

                  <Link to="/services" className="about-experience-link">
                    EXPLORE SERVICES ↗
                  </Link>
                </div>

              </div>

              <div className="about-experience about-reveal about-delay-1">

                <img
                  src="public/images/courseabout.jpg"
                  alt="Beauty academy and makeup education"
                />

                <div className="about-experience-content">
                  <span className="about-experience-number">
                    EXPERIENCE 02
                  </span>

                  <h3>Beauty Academy</h3>

                  <p>
                    Learn professional techniques, develop
                    practical skills and discover your creative
                    potential.
                  </p>

                  <Link to="/beauty" className="about-experience-link">
                    EXPLORE ACADEMY ↗
                  </Link>
                </div>

              </div>

            </div>

          </div>

        </section>


        {/* 04 — VIDEO JOURNAL */}

      
<section className="about-video-section">
  <div className="about-video-inner">

    <div className="about-video-heading about-reveal">
      <div>
        <span className="about-label">MOMENTS AT ELORA</span>

        <h2 className="about-section-heading">
          Experience the Art.
          <br />
          <em>See the Beauty.</em>
        </h2>
      </div>

      <p>
        Take a closer look at the world of beauty,
        professional treatments and creative learning
        through our visual stories.
      </p>
    </div>

    <div className="about-video-grid">

      <article className="about-video-card about-reveal">
        <div className="about-video-media">
          <video autoPlay muted loop playsInline preload="metadata">
            <source src="/videos/videoo.mp4" type="video/mp4" />
          </video>
        </div>

        <span className="about-video-number">FILM 01</span>
        <h3>The Art of Beauty</h3>
        <p>Discover our professional beauty treatments.</p>
      </article>

      <article className="about-video-card about-reveal about-delay-1">
        <div className="about-video-media">
          <video autoPlay muted loop playsInline preload="metadata">
            <source src="/videos/facemask.mp4" type="video/mp4" />
          </video>
        </div>

        <span className="about-video-number">FILM 02</span>
        <h3>Beauty in Motion</h3>
        <p>Explore creativity, makeup and styling.</p>
      </article>

      <article className="about-video-card about-reveal about-delay-2">
        <div className="about-video-media">
          <video autoPlay muted loop playsInline preload="metadata">
            <source src="public/videos/makeup.mp4" type="video/mp4" />
          </video>
        </div>

        <span className="about-video-number">FILM 03</span>
        <h3>Learn. Create. Shine.</h3>
        <p>Experience professional beauty training.</p>
      </article>

    </div>

    <div className="about-video-note">
      BEAUTY · CREATIVITY · THE ELORA EXPERIENCE
    </div>

  </div>
</section>


        {/* 05 — LEARNING PHILOSOPHY */}

        <section className="about-learning">

          <div className="about-learning-inner">

            <div className="about-learning-heading about-reveal">

              <div>
                <span className="about-label">
                  LEARN WITH CONFIDENCE
                </span>

                <h2 className="about-section-heading">
                  Learn Today,
                  <br />
                  <em>Create Beauty Tomorrow.</em>
                </h2>
              </div>

              <p>
                Learning beauty is not just about watching.
                It is about understanding techniques, practising
                with guidance and developing your own creativity.
                Our learning approach focuses on practical
                demonstrations and individual skill development.
              </p>

            </div>

            <div className="about-learning-main">

              <div className="about-learning-image about-reveal">
                <img
                  src="public/images/gall4.jpg"
                  alt="Professional beauty tools and makeup"
                />
                <span>THE ART OF LEARNING</span>
              </div>

              <div className="about-learning-timeline">

                <div className="about-learning-step about-reveal">
                  <span className="about-step-number">01</span>
                  <div>
                    <h3>Instructor-guided learning</h3>
                    <p>
                      Learn step by step with guidance
                      and support from instructors.
                    </p>
                  </div>
                </div>

                <div className="about-learning-step about-reveal about-delay-1">
                  <span className="about-step-number">02</span>
                  <div>
                    <h3>Practical demonstrations</h3>
                    <p>
                      Understand beauty techniques through
                      practical demonstrations.
                    </p>
                  </div>
                </div>

                <div className="about-learning-step about-reveal about-delay-2">
                  <span className="about-step-number">03</span>
                  <div>
                    <h3>Hands-on skill development</h3>
                    <p>
                      Practise techniques and develop
                      your own beauty skills.
                    </p>
                  </div>
                </div>

                <div className="about-learning-step about-reveal about-delay-3">
                  <span className="about-step-number">04</span>
                  <div>
                    <h3>Confidence and creativity</h3>
                    <p>
                      Discover your creativity and grow
                      your confidence through learning.
                    </p>
                  </div>
                </div>

              </div>

            </div>

          </div>

        </section>


        {/* 06 — COURSE COLLECTION */}

       <section className="about-courses">
  <div className="about-courses-inner">

    <div className="about-courses-heading about-reveal">
      <div>
        <span className="about-label">EXPLORE YOUR PASSION</span>

        <h2 className="about-section-heading">
          The World of
          <br />
          <em>Beauty & Creativity.</em>
        </h2>
      </div>

      <p>
        Explore different areas of beauty education
        and develop your skills through learning
        and practice.
      </p>
    </div>

    <div className="about-course-row about-reveal">
      <span className="about-course-index">01</span>
      <div className="about-course-info">
        <h3>Professional Makeup</h3>
        <p>Learn professional makeup techniques and creative styling.</p>
      </div>
      <img src="public/images/makartistry.jpg" alt="Professional Makeup" />
      <span className="about-course-arrow">↗</span>
    </div>

    <div className="about-course-row about-reveal">
      <span className="about-course-index">02</span>
      <div className="about-course-info">
        <h3>Hair Styling</h3>
        <p>Explore modern hairstyles and professional hair techniques.</p>
      </div>
      <img src="public\images\haircare.jpg" alt="Hair Styling" />
      <span className="about-course-arrow">↗</span>
    </div>

    <div className="about-course-row about-reveal">
      <span className="about-course-index">03</span>
      <div className="about-course-info">
        <h3>Skin Care</h3>
        <p>Understand skincare treatments and beauty essentials.</p>
      </div>
      <img src="public/images/facecare.jpg" alt="Skin Care" />
      <span className="about-course-arrow">↗</span>
    </div>

    <div className="about-course-row about-reveal">
      <span className="about-course-index">04</span>
      <div className="about-course-info">
        <h3>Nail Art</h3>
        <p>Develop your creativity with nail art and nail care.</p>
      </div>
      <img src="public/images/nailss.jpg" alt="Nail Art" />
      <span className="about-course-arrow">↗</span>
    </div>

    <div className="about-courses-link">
      <Link to="/beauty" className="about-gold-link">
        Discover Our Courses <span>↗</span>
      </Link>
    </div>

  </div>
</section>


        {/* 07 — WHY ELORA */}

        <section className="about-why">

          <div className="about-why-inner">

            <div className="about-why-heading about-reveal">

              <span className="about-label">
                THE ELORA DIFFERENCE
              </span>

              <h2 className="about-section-heading">
                What Makes Learning
                <br />
                <em>Meaningful?</em>
              </h2>

            </div>

            <div className="about-why-grid">

              <div className="about-why-card about-reveal">
                <span>✿</span>
                <h3>Practical Learning</h3>
                <p>
                  Learn techniques through demonstrations
                  and practical activities.
                </p>
              </div>

              <div className="about-why-card about-reveal about-delay-1">
                <span>♧</span>
                <h3>Expert Guidance</h3>
                <p>
                  Learn step by step with guidance
                  and support from instructors.
                </p>
              </div>

              <div className="about-why-card about-reveal about-delay-2">
                <span>◇</span>
                <h3>Creative Skills</h3>
                <p>
                  Discover your creativity and develop
                  your personal beauty skills.
                </p>
              </div>

              <div className="about-why-card about-reveal about-delay-3">
                <span>♡</span>
                <h3>Hygiene & Care</h3>
                <p>
                  Understand cleanliness, product care
                  and professional practices.
                </p>
              </div>

            </div>

          </div>

        </section>


        {/* 08 — GALLERY */}

        <section className="about-gallery">

          <div className="about-gallery-inner">

            <div className="about-gallery-heading about-reveal">

              <div>
                <span className="about-label">
                  INSIDE ELORA
                </span>

                <h2 className="about-section-heading">
                  Beauty, Learning &
                  <br />
                  <em>Inspiration.</em>
                </h2>
              </div>

              <p>THE ELORA EXPERIENCE / 01—03</p>

            </div>

            <div className="about-gallery-grid">

              <div className="about-gallery-item about-reveal">
                <img
                  src="public/images/gall1.jpg"
                  alt="Beauty makeup session"
                />
              </div>

              <div className="about-gallery-item about-reveal about-delay-1">
                <img
                  src="public/images/gall2.jpg"
                  alt="Professional makeup products"
                />
              </div>

              <div className="about-gallery-item about-reveal about-delay-2">
                <img
                  src="public/images/galll3.jpg"
                  alt="Luxury beauty salon"
                />
              </div>
              

            </div>

          </div>

        </section>


        {/* 09 — FINAL CTA */}

        <section className="about-cta">

          <div className="about-cta-content about-reveal">

            <span className="about-label">
              YOUR BEAUTY JOURNEY STARTS HERE
            </span>

            <h2>
              Discover Your Potential.
              <br />
              <em>Create Your Own Beauty Story.</em>
            </h2>

            <p>
              Explore beauty education, develop your skills
              and grow your confidence with Elora Beauty Academy.
            </p>

            <Link to="/beauty">
              Explore Our Courses <span>↗</span>
            </Link>

          </div>

        </section>

      </main>
    </>
  );
}
