
import { useEffect } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ArrowUpRight, Sparkles, Star } from "lucide-react";

function HeroSection() {
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (prefersReduced) return undefined;

    const ctx = gsap.context(() => {
      gsap.from(".hero-content > *", {
        y: 30,
        opacity: 0,
        duration: 0.9,
        stagger: 0.13,
        ease: "power3.out",
        clearProps: "transform,opacity"
      });

      gsap.from(".hero-image", {
        scale: 0.94,
        opacity: 0,
        duration: 1.05,
        stagger: 0.16,
        ease: "power3.out",
        clearProps: "transform,opacity"
      });

      gsap.to(".hero-float", {
        y: -10,
        duration: 2.6,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
      });
    });

    return () => ctx.revert();
  }, []);

  return (
    <>
      <section className="elora-hero">
        <div className="hero-container">

          <div className="hero-content">
            <span className="hero-label">
              <Sparkles size={15} />
              WELCOME TO ELORA BEAUTY ACADEMY
            </span>

            <h1>
              Discover Your
              <span> Natural Beauty</span>
              With Elegance.
            </h1>

            <p className="hero-description">
              Experience the perfect blend of beauty, care and
              confidence. Discover premium beauty services and
              professional beauty courses designed just for you.
            </p>

            <div className="hero-buttons">
              <Link to="/services" className="hero-btn primary-btn">
                Explore Services
                <ArrowUpRight size={18} />
              </Link>
              <Link
                to="/beauty"
                className="hero-btn"
                style={{
                  border: "1px solid #C6A36D",
                  color: "#574438",
                  background: "rgba(255, 250, 243, 0.72)",
                }}
              >
                Beauty Academy
                <ArrowUpRight size={18} />
              </Link>
            </div>

            <div className="hero-bottom">
              <div className="hero-rating">
                <div className="rating-stars">
                  {[1, 2, 3, 4, 5].map((item) => (
                    <Star key={item} size={15} fill="currentColor" />
                  ))}
                </div>
                <span>Beauty, Care & Confidence</span>
              </div>

              <div className="hero-line"></div>

              <span className="hero-small-text">
                Your Beauty, Our Passion
              </span>
            </div>
          </div>

          <div className="hero-visual">

            <div className="hero-image-main hero-image">
              <img
                src="/images/imghome1.jpg"
                alt="Luxury beauty salon"
              />
            </div>

            <div className="hero-image-top hero-image hero-float">
              <img
                src="/images/imghome2.jpg"
                alt="Natural beauty portrait"
              />
            </div>

            <div className="hero-image-bottom hero-image hero-float">
              <img
                src="/images/imghome3.jpg"
                alt="Luxury skincare treatment"
              />
            </div>

            <div className="hero-circle"></div>

            <div className="hero-floating-card hero-float">
              <div className="floating-icon">
                <Sparkles size={21} />
              </div>
              <div>
                <strong>Feel Beautiful</strong>
                <span>Look Confident</span>
              </div>
            </div>

            <div className="hero-image-caption">
              <span>01 / 03</span>
              <span>THE ELORA EXPERIENCE</span>
            </div>

          </div>
        </div>
      </section>

      <style>{`
        
       
/* =====================================
   ELORA BEAUTY ACADEMY - HERO SECTION
===================================== */

.elora-hero {
  width: 100%;
  min-height: 680px;
  padding: 40px 7% 50px;
  margin: 0 !important;
  background: #F8F3EB;
  position: relative;
  display: flex;
  align-items: center;
  overflow: hidden;
  box-sizing: border-box;
}

.elora-hero * {
  box-sizing: border-box;
}

/* MAIN CONTAINER */

.hero-container {
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1fr 1fr;
  align-items: center;
  gap: 55px;
}

/* =====================================
   LEFT CONTENT
===================================== */

.hero-content {
  position: relative;
  z-index: 2;
  max-width: 570px;
}

.hero-label {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  color: #A77B48;
  font-size: 11px;
  letter-spacing: 2px;
  font-weight: 700;
  margin-bottom: 25px;
}

.hero-content h1 {
  font-family: Georgia, serif;
  color: #574438;
  font-size: clamp(46px, 5vw, 68px);
  line-height: 1.15;
  font-weight: 400;
  letter-spacing: -1.8px;
  margin: 0;
}

.hero-content h1 span {
  display: block;
  color: #B89462;
  font-style: italic;
}

.hero-description {
  max-width: 470px;
  color: rgb(47, 42, 38);
  font-size: 17px;
  line-height: 1.9;
  margin: 24px 0 30px;
}

/* =====================================
   BUTTONS
===================================== */

.hero-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
}

.hero-btn {
  min-height: 52px;
  padding: 0 23px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  text-decoration: none;
  font-size: 18px;
  font-weight: 600;
  letter-spacing: .3px;
  transition: all .35s ease;
}

.primary-btn {
  background: #574438;
  color: #fff;
  border: 1px solid #574438;
  box-shadow: 0 7px 18px #57443818;
}

.primary-btn:hover {
  background: #B89462;
  border-color: #B89462;
  transform: translateY(-4px);
  box-shadow: 0 12px 25px #57443825;
}

.secondary-btn {
  border: 1px solid #B89462;
  color: #574438;
  background: transparent;
}

.secondary-btn:hover {
  background: #574438;
  color: #fff;
  border-color: #574438;
  transform: translateY(-4px);
}

/* =====================================
   BOTTOM RATING
===================================== */

.hero-bottom {
  margin-top: 43px;
  display: flex;
  align-items: center;
  gap: 18px;
  flex-wrap: wrap;
}

.hero-rating {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.rating-stars {
  display: flex;
  gap: 3px;
  color: #B89462;
}

.hero-rating span,
.hero-small-text {
  font-size: 11px;
  color: #82756A;
  letter-spacing: .3px;
}

.hero-line {
  width: 1px;
  height: 35px;
  background: #D5C6B4;
}

/* =====================================
   RIGHT IMAGE COLLAGE
===================================== */

.hero-visual {
  position: relative;
  width: 100%;
  max-width: 620px;
  height: 530px;
  margin: auto;
}

.hero-image {
  position: absolute;
  overflow: hidden;
  background: #E8DCCB;
  box-shadow: 0 20px 45px #57443820;
}

.hero-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform .8s ease;
}

.hero-image:hover img {
  transform: scale(1.07);
}

/* MAIN IMAGE */

.hero-image-main {
  width: 70%;
  height: 435px;
  top: 35px;
  left: 10%;
  border: 7px solid #FFFCF7;
  border-radius: 180px 180px 5px 5px;
  z-index: 1;
}

/* TOP RIGHT IMAGE */

.hero-image-top {
  width: 34%;
  height: 205px;
  top: 0;
  right: 0;
  border: 7px solid #FFFCF7;
  border-radius: 110px 110px 5px 5px;
  z-index: 2;
}

/* BOTTOM LEFT IMAGE */

.hero-image-bottom {
  width: 39%;
  height: 210px;
  bottom: 25px;
  left: 0;
  border: 7px solid #FFFCF7;
  border-radius: 5px 95px 5px 95px;
  z-index: 3;
}

/* =====================================
   DECORATIVE CIRCLE
===================================== */

.hero-circle {
  position: absolute;
  width: 150px;
  height: 150px;
  border: 1px solid #B89462;
  border-radius: 50%;
  right: 1%;
  bottom: 5px;
  opacity: .5;
  z-index: 0;
}

/* =====================================
   FLOATING CARD
===================================== */

.hero-floating-card {
  position: absolute;
  right: 1%;
  bottom: 95px;
  z-index: 4;
  background: #FFFCF7;
  padding: 15px 19px;
  display: flex;
  align-items: center;
  gap: 12px;
  box-shadow: 0 12px 35px #57443820;
  border: 1px solid #EEE3D4;
}

.floating-icon {
  width: 42px;
  height: 42px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  background: #F0E5D5;
  color: #A77B48;
  border-radius: 50%;
}

.hero-floating-card div:last-child {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.hero-floating-card strong {
  color: #574438;
  font-family: Georgia, serif;
  font-size: 14px;
  white-space: nowrap;
}

.hero-floating-card span {
  color: #948477;
  font-size: 11px;
  white-space: nowrap;
}

/* =====================================
   IMAGE CAPTION
===================================== */

.hero-image-caption {
  position: absolute;
  right: 5%;
  bottom: 5px;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 5px;
  color: #9C8062;
  font-size: 9px;
  letter-spacing: 2px;
  z-index: 5;
  text-align: right;
}

/* =====================================
   TABLET RESPONSIVE
===================================== */

@media (max-width: 1000px) {

  .elora-hero {
    padding: 40px 5%;
    min-height: 600px;
  }

  .hero-container {
    gap: 30px;
  }

  .hero-content h1 {
    font-size: clamp(42px, 5vw, 56px);
  }

  .hero-description {
    font-size: 14px;
  }

  .hero-visual {
    height: 450px;
  }

  .hero-image-main {
    height: 365px;
  }

  .hero-image-top {
    height: 170px;
  }

  .hero-image-bottom {
    height: 175px;
  }

  .hero-floating-card {
    right: 0;
    bottom: 75px;
  }
}

/* =====================================
   MOBILE RESPONSIVE
===================================== */

@media (max-width: 650px) {

  .elora-hero {
    min-height: auto;
    padding: 45px 6% 35px;
  }

  .hero-container {
    grid-template-columns: 1fr;
    gap: 35px;
  }

  .hero-label {
    font-size: 10px;
    letter-spacing: 1.5px;
    margin-bottom: 20px;
  }

  .hero-content h1 {
    font-size: clamp(40px, 9vw, 49px);
    line-height: 1.15;
    letter-spacing: -1px;
  }

  .hero-description {
    font-size: 14px;
    line-height: 1.85;
    margin: 20px 0 25px;
  }

  .hero-buttons {
    gap: 11px;
  }

  .hero-btn {
    min-height: 48px;
    padding: 0 16px;
    font-size: 11px;
  }

  .hero-bottom {
    margin-top: 30px;
    gap: 14px;
  }

  .hero-visual {
    height: 390px;
    max-width: 460px;
    width: 100%;
  }

  .hero-image-main {
    width: 72%;
    height: 310px;
    left: 12%;
    top: 28px;
  }

  .hero-image-top {
    width: 34%;
    height: 145px;
  }

  .hero-image-bottom {
    width: 39%;
    height: 155px;
    bottom: 28px;
  }

  .hero-floating-card {
    right: 0;
    bottom: 55px;
    padding: 11px 12px;
    gap: 8px;
  }

  .floating-icon {
    width: 35px;
    height: 35px;
  }

  .hero-floating-card strong {
    font-size: 11px;
  }

  .hero-floating-card span {
    font-size: 9px;
  }

  .hero-image-caption {
    right: 5%;
    bottom: 0;
    font-size: 8px;
    letter-spacing: 1.5px;
  }

  .hero-circle {
    width: 100px;
    height: 100px;
  }
}

/* =====================================
   SMALL MOBILE
===================================== */

@media (max-width: 380px) {

  .hero-content h1 {
    font-size: 38px;
  }

  .hero-visual {
    height: 350px;
  }

  .hero-image-main {
    height: 280px;
  }

  .hero-image-top {
    height: 125px;
  }

  .hero-image-bottom {
    height: 140px;
  }

  .hero-floating-card {
    bottom: 48px;
  }
}

/* =====================================
   REDUCED MOTION
===================================== */

@media (prefers-reduced-motion: reduce) {
  .hero-image img,
  .hero-btn {
    transition: none;
  }
}


      `}</style>
    </>
  );
}

export default HeroSection;
