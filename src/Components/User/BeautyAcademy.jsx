
import { useEffect, useState } from "react";
import { AllCourse } from "../../services/AdminService";
import { toast } from "react-toastify";
import { Link, useLocation } from "react-router-dom";

export default function BeautyAcademy() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeStep, setActiveStep] = useState(1);

  const location = useLocation();

  // Fetch courses when the user reaches the courses screen
  useEffect(() => {
    if (activeStep === 3 && courses.length === 0) {
      fetchcourse();
    }
  }, [activeStep]);

  const fetchcourse = async () => {
    try {
      setLoading(true);

      const res = await AllCourse({});

      console.log("All Courses:", res.data);

      if (res.data.status === true || res.data.success === true) {
        setCourses(res.data.data || []);
      } else {
        setCourses([]);
        toast.error(res.data.message || "Unable to load courses");
      }
    } catch (error) {
      console.log("Course Error:", error.response?.data || error);
      toast.error("Unable to load courses");
    } finally {
      setLoading(false);
    }
  };

  // Support Academy header navigation links
  useEffect(() => {
    const hash = location.hash;

    if (hash === "#courses") {
      setActiveStep(3);
    } else if (
      hash === "#trainers" ||
      hash === "#student-gallery"
    ) {
      setActiveStep(2);
    } else if (hash === "#academy-home") {
      setActiveStep(1);
    }
  }, [location.hash]);

  // Scroll to relevant section when the screen changes
  useEffect(() => {
    if (location.hash) {
      const target = document.getElementById(
        location.hash.replace("#", "")
      );

      if (target) {
        target.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
        return;
      }
    }

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }, [activeStep]);

  const goToStep = (step) => {
    setActiveStep(step);
    window.history.replaceState(null, "", "/beauty");
  };

  return (
    <main className="elora-academy">

      {/* =====================================
          ACADEMY PROGRESS NAVIGATION
      ===================================== */}

      <div className="academy-progress">
        <div className="academy-progress-inner">

          <div className="academy-progress-brand">
            <span className="academy-brand-symbol">E.</span>
            <div>
              <strong>ELORA</strong>
              <small>BEAUTY ACADEMY</small>
            </div>
          </div>

          <div className="academy-progress-steps">

            <button
              className={activeStep === 1 ? "active" : ""}
              onClick={() => goToStep(1)}
            >
              <span>01</span>
              <small>Academy Home</small>
            </button>

            <span className="academy-progress-line"></span>

            <button
              className={activeStep === 2 ? "active" : ""}
              onClick={() => goToStep(2)}
            >
              <span>02</span>
              <small>Explore Academy</small>
            </button>

            <span className="academy-progress-line"></span>

            <button
              className={activeStep === 3 ? "active" : ""}
              onClick={() => goToStep(3)}
            >
              <span>03</span>
              <small>Our Courses</small>
            </button>

          </div>

        </div>
      </div>


      {/* =====================================
          STEP 01 — ACADEMY HOME
      ===================================== */}

      {activeStep === 1 && (

        <section className="academy-home" id="academy-home">

          <div className="academy-hero">

            <div className="academy-hero-content">

              <div className="academy-eyebrow">
                <span></span>
                THE ART OF BEAUTY
                <span></span>
              </div>

              <h1>
                BEAUTY IS
                <span>AN ART FORM.</span>
              </h1>

              <p className="academy-hero-description">
                Turn your passion into professional artistry.
                Discover a world of beauty, creativity and
                confidence with Elora Beauty Academy.
              </p>

              <button
                className="academy-primary-button"
                onClick={() => goToStep(2)}
              >
                Discover Our Academy
                <span>↗</span>
              </button>

              <div className="academy-hero-note">
                <span>01</span>
                <div></div>
                <small>LEARN WITH PURPOSE. CREATE WITH PASSION.</small>
              </div>

            </div>


            <div className="academy-hero-visual">

              <div className="academy-hero-image-main">
                <img
                  src="https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=1100&q=85"
                  alt="Professional beauty makeup artistry"
                />
              </div>

              <div className="academy-image-caption">
                <span>THE BEAUTY OF LEARNING</span>
                <span>EST. WITH PASSION</span>
              </div>

              <div className="academy-floating-label">
                <span>✧</span>
                <div>
                  <strong>CREATE</strong>
                  <small>YOUR OWN ARTISTRY</small>
                </div>
              </div>

              <div className="academy-hero-side-text">
                ELORA · BEAUTY · ARTISTRY
              </div>

            </div>

          </div>


          {/* Intro strip */}

          <div className="academy-intro-strip">

            <div className="academy-intro-number">
              01 <span>/ THE BEGINNING</span>
            </div>

            <h2>
              A passion for beauty.
              <em> A future full of possibilities.</em>
            </h2>

            <p>
              At Elora, we believe beauty is more than a skill.
              It is creativity, confidence and the art of
              expressing yourself.
            </p>

          </div>


          {/* Philosophy preview */}

          <section className="academy-home-philosophy">

            <div className="academy-philosophy-image">
              <img
                src="https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=1000&q=85"
                alt="Beauty artistry and creativity"
              />

              <div className="academy-image-stamp">
                <span>ELORA</span>
                <small>THE ART OF BEAUTY</small>
              </div>
            </div>

            <div className="academy-philosophy-content">

              <div className="academy-section-label">
                <span>OUR PHILOSOPHY</span>
                <i></i>
                01 — 03
              </div>

              <h2>
                Where passion
                <em> finds its purpose.</em>
              </h2>

              <p>
                Every great artist begins with curiosity.
                Our academy brings together professional
                learning, creative exploration and practical
                experience to help you discover your potential.
              </p>

              <button
                className="academy-text-button"
                onClick={() => goToStep(2)}
              >
                GET TO KNOW ELORA
                <span>↗</span>
              </button>

            </div>

          </section>


          {/* Bottom CTA */}

          <section className="academy-home-cta">

            <span>YOUR JOURNEY STARTS HERE</span>

            <h2>
              Ready to discover
              <em> your potential?</em>
            </h2>

            <button
              className="academy-outline-button"
              onClick={() => goToStep(2)}
            >
              Explore the Academy
              <span>→</span>
            </button>

          </section>

        </section>

      )}


      {/* =====================================
          STEP 02 — EXPLORE ACADEMY
      ===================================== */}

      {activeStep === 2 && (

        <section className="academy-explore" id="academy-explore">

          <div className="academy-page-heading">

            <div className="academy-eyebrow">
              <span></span>
              BEHIND THE ARTISTRY
              <span></span>
            </div>

            <h1>
              More than learning.
              <em> It's an experience.</em>
            </h1>

            <p>
              Discover the philosophy, people and creative
              environment that make the Elora experience special.
            </p>

          </div>


          {/* Our Story */}

          <section className="academy-story-section">

            <div className="academy-story-content">

              <div className="academy-section-label">
                <span>01 / OUR STORY</span>
                <i></i>
              </div>

              <h2>
                Beauty begins
                <em> with creativity.</em>
              </h2>

              <p>
                Elora Beauty Academy is a place where passion
                meets professional learning. We believe that
                every individual has the ability to create
                something beautiful.
              </p>

              <p>
                Through practical learning and creative
                exploration, our goal is to help students
                build skills, confidence and their own
                professional identity.
              </p>

              <button
                className="academy-text-button"
                onClick={() => goToStep(3)}
              >
                DISCOVER OUR COURSES
                <span>↗</span>
              </button>

            </div>

            <div className="academy-story-visual">

              <img
                src="https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=1000&q=85"
                alt="Beauty products and professional makeup"
              />

              <div className="academy-story-vertical">
                THE ELORA EXPERIENCE
              </div>

            </div>

          </section>


          {/* Learning philosophy */}

          <section className="academy-learning-section">

            <div className="academy-learning-heading">

              <div className="academy-section-label">
                <span>02 / THE EXPERIENCE</span>
                <i></i>
              </div>

              <h2>
                Learn with purpose.
                <em> Grow with confidence.</em>
              </h2>

              <p>
                A learning experience designed to inspire
                creativity and develop professional skills.
              </p>

            </div>


            <div className="academy-learning-grid">

              <div className="academy-learning-card">
                <span className="academy-card-number">01</span>
                <div className="academy-learning-icon">✧</div>
                <h3>Learn the Art</h3>
                <p>
                  Discover the techniques, creativity and
                  foundations behind professional beauty.
                </p>
              </div>

              <div className="academy-learning-card">
                <span className="academy-card-number">02</span>
                <div className="academy-learning-icon">◇</div>
                <h3>Master Your Skills</h3>
                <p>
                  Develop your practical skills and grow
                  through continuous learning and practice.
                </p>
              </div>

              <div className="academy-learning-card">
                <span className="academy-card-number">03</span>
                <div className="academy-learning-icon">✳</div>
                <h3>Build Your Future</h3>
                <p>
                  Turn your interest into a professional
                  journey with confidence and creativity.
                </p>
              </div>

            </div>

          </section>


          {/* Educators */}

          <section className="academy-educators-section" id="trainers">

            <div className="academy-educator-image">
              <img
                src="https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=1000&q=85"
                alt="Professional beauty training"
              />
            </div>

            <div className="academy-educator-content">

              <div className="academy-section-label">
                <span>03 / GUIDANCE & GROWTH</span>
                <i></i>
              </div>

              <h2>
                Learn from passion.
                <em> Grow through practice.</em>
              </h2>

              <p>
                Great learning begins with the right guidance.
                Explore an environment where creativity,
                practice and professional knowledge come together.
              </p>

              <button
                className="academy-text-button"
                onClick={() => goToStep(3)}
              >
                FIND YOUR COURSE
                <span>↗</span>
              </button>

            </div>

          </section>


          {/* Student showcase */}

          <section className="academy-student-section" id="student-gallery">

            <div className="academy-student-heading">

              <div className="academy-section-label">
                <span>04 / CREATIVITY IN ACTION</span>
                <i></i>
              </div>

              <h2>
                Every artist has
                <em> a story to create.</em>
              </h2>

              <p>
                Beauty is personal. Creativity is limitless.
                Discover the inspiration behind the art of beauty.
              </p>

            </div>

            <div className="academy-student-gallery">

              <div className="academy-gallery-image gallery-tall">
                <img
                  src="https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?w=900&q=85"
                  alt="Beauty editorial portrait"
                />
                <span>THE ART OF MAKEUP</span>
              </div>

              <div className="academy-gallery-image">
                <img
                  src="https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=900&q=85"
                  alt="Professional hair styling"
                />
                <span>CREATIVE EXPRESSION</span>
              </div>

              <div className="academy-gallery-image">
                <img
                  src="https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=900&q=85"
                  alt="Beauty artistry"
                />
                <span>BEAUTY & DETAIL</span>
              </div>

            </div>

          </section>


          {/* Next step */}

          <section className="academy-next-section">

            <span>YOUR NEXT CHAPTER</span>

            <h2>
              Your journey into
              <em> beauty starts here.</em>
            </h2>

            <p>
              Explore our professional beauty courses
              and find the learning path that inspires you.
            </p>

            <button
              className="academy-primary-button"
              onClick={() => goToStep(3)}
            >
              Explore Our Courses
              <span>↗</span>
            </button>

          </section>

        </section>

      )}


      {/* =====================================
          STEP 03 — COURSES
      ===================================== */}

      {activeStep === 3 && (

        <section className="academy-courses-page" id="courses">

          <div className="academy-courses-hero">

            <div>
              <div className="academy-eyebrow">
                <span></span>
                FIND YOUR PASSION
                <span></span>
              </div>

              <h1>
                Discover the art
                <em> of becoming.</em>
              </h1>

              <p>
                Explore professional beauty courses designed
                to help you learn, create and grow.
              </p>
            </div>

            <div className="academy-courses-hero-image">
              <img
                src="https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=900&q=85"
                alt="Beauty artistry"
              />
            </div>

          </div>


          <div className="academy-courses-heading">

            <div>
              <div className="academy-section-label">
                <span>THE COURSE COLLECTION</span>
                <i></i>
              </div>

              <h2>
                Find the course
                <em> that inspires you.</em>
              </h2>
            </div>

            <span className="academy-course-count">
              {courses.length.toString().padStart(2, "0")} COURSES
            </span>

          </div>


          {loading ? (

            <div className="academy-course-status">
              <div className="academy-loader"></div>
              <p>Discovering your learning possibilities...</p>
            </div>

          ) : courses.length === 0 ? (

            <div className="academy-course-status">
              <span>✧</span>
              <h3>New opportunities are on their way.</h3>
              <p>No courses are available at the moment.</p>
              <button
                className="academy-text-button"
                onClick={fetchcourse}
              >
                TRY AGAIN <span>↗</span>
              </button>
            </div>

          ) : (

            <div className="academy-course-grid">

              {courses.map((course, index) => (

                <article
                  className="academy-course-card"
                  key={course._id}
                >

                  <div className="academy-course-image">

                    <img
                      src={course.image}
                      alt={course.courseName}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.src =
                          "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800&q=80";
                      }}
                    />

                    <span className="academy-course-index">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <span className="academy-course-image-icon">
                      ↗
                    </span>

                  </div>


                  <div className="academy-course-content">

                    <div className="academy-course-topline">
                      <span>ELORA BEAUTY ACADEMY</span>
                      <span>✧</span>
                    </div>

                    <h3>{course.courseName}</h3>

                    <p>{course.description}</p>

                    <div className="academy-course-meta">

                      <div>
                        <small>COURSE FEE</small>
                        <strong>₹{course.fee}</strong>
                      </div>

                      <div>
                        <small>DURATION</small>
                        <strong>{course.duration}</strong>
                      </div>

                    </div>

                    <Link
                      to={`/coursedetails/${course._id}`}
                      className="academy-course-button"
                    >
                      Explore Course
                      <span>↗</span>
                    </Link>

                  </div>

                </article>

              ))}

            </div>

          )}


          <div className="academy-courses-footer">

            <button
              className="academy-text-button"
              onClick={() => goToStep(2)}
            >
              <span>←</span>
              BACK TO ACADEMY
            </button>

            <span>LEARN · CREATE · INSPIRE</span>

          </div>

        </section>

      )}


      {/* =====================================
          GLOBAL ACADEMY STYLES
      ===================================== */}

      <style>{`

        .elora-academy {
          --cream: #F8F3EB;
          --ivory: #FFFCF7;
          --champagne: #EDE1D1;
          --gold: #B89462;
          --gold-light: #D9BD91;
          --brown: #574438;
          --dark-brown: #423329;
          --muted: #817060;
          --line: rgba(87,68,56,.18);

          width: 100%;
          overflow: hidden;
          background: var(--cream);
          color: var(--brown);
          font-family: Arial, sans-serif;
        }

        .elora-academy *,
        .elora-academy *::before,
        .elora-academy *::after {
          box-sizing: border-box;
        }

        .elora-academy button {
          font: inherit;
          cursor: pointer;
        }

        .elora-academy img {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        /* PROGRESS NAVIGATION */

        .academy-progress {
          position: relative;
          z-index: 2;
          padding: 17px 6%;
          background: #FFFCF7;
          border-bottom: 1px solid var(--line);
        }

        .academy-progress-inner {
          max-width: 1450px;
          margin: auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 25px;
        }

        .academy-progress-brand {
          display: flex;
          align-items: center;
          gap: 11px;
          flex-shrink: 0;
        }

        .academy-brand-symbol {
          width: 43px;
          height: 43px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid var(--gold);
          border-radius: 50%;
          font-family: Georgia, serif;
          font-size: 21px;
          color: var(--gold);
        }

        .academy-progress-brand strong {
          display: block;
          font-family: Georgia, serif;
          font-size: 16px;
          letter-spacing: 3px;
          font-weight: 500;
        }

        .academy-progress-brand small {
          display: block;
          margin-top: 3px;
          font-size: 8px;
          letter-spacing: 2px;
          color: var(--muted);
        }

        .academy-progress-steps {
          display: flex;
          align-items: center;
          gap: 15px;
        }

        .academy-progress-steps button {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 0;
          border: none;
          background: transparent;
          color: #9B8B7B;
          transition: .3s;
        }

        .academy-progress-steps button > span {
          font-family: Georgia, serif;
          font-size: 13px;
        }

        .academy-progress-steps button small {
          font-size: 11px;
          letter-spacing: .3px;
        }

        .academy-progress-steps button.active {
          color: var(--gold);
        }

        .academy-progress-steps button.active > span {
          font-weight: 700;
        }

        .academy-progress-steps button:hover {
          color: var(--brown);
        }

        .academy-progress-line {
          width: 30px;
          height: 1px;
          background: var(--line);
        }

        /* COMMON ELEMENTS */

        .academy-eyebrow {
          display: flex;
          align-items: center;
          gap: 13px;
          color: #A17A48;
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 3px;
        }

        .academy-eyebrow span {
          width: 35px;
          height: 1px;
          background: var(--gold);
        }

        .academy-section-label {
          display: flex;
          align-items: center;
          gap: 12px;
          color: #A17A48;
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 2px;
        }

        .academy-section-label i {
          width: 38px;
          height: 1px;
          background: var(--gold);
        }

        .academy-primary-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 35px;
          min-height: 52px;
          padding: 0 23px;
          border: 1px solid var(--brown);
          background: var(--brown);
          color: white;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 1px;
          text-transform: uppercase;
          transition: .35s ease;
        }

        .academy-primary-button span {
          font-size: 19px;
          transition: transform .3s;
        }

        .academy-primary-button:hover {
          background: var(--gold);
          border-color: var(--gold);
          transform: translateY(-3px);
        }

        .academy-primary-button:hover span {
          transform: translate(3px,-3px);
        }

        .academy-text-button {
          display: inline-flex;
          align-items: center;
          gap: 20px;
          padding: 0 0 8px;
          border: none;
          border-bottom: 1px solid var(--gold);
          background: transparent;
          color: var(--brown);
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 1.5px;
          transition: .3s;
        }

        .academy-text-button span {
          font-size: 17px;
          color: var(--gold);
          transition: transform .3s;
        }

        .academy-text-button:hover {
          color: var(--gold);
        }

        .academy-text-button:hover span {
          transform: translate(4px,-3px);
        }

        /* STEP 01 HERO */

        .academy-hero {
          max-width: 1500px;
          min-height: 620px;
          margin: auto;
          padding: 65px 7% 55px;
          display: grid;
          grid-template-columns: .92fr 1.08fr;
          align-items: center;
          gap: 7%;
        }

        .academy-hero-content {
          position: relative;
          z-index: 1;
          padding: 25px 0;
          animation: academyFadeUp .8s ease both;
        }

        .academy-hero-content h1 {
          margin: 25px 0 20px;
          font-family: Georgia, serif;
          font-size: clamp(52px, 6.2vw, 91px);
          line-height: .98;
          font-weight: 400;
          letter-spacing: -3px;
        }

        .academy-hero-content h1 span {
          display: block;
          margin-top: 9px;
          color: var(--gold);
          font-style: italic;
          font-size: .79em;
          font-weight: 400;
          letter-spacing: -2px;
        }

        .academy-hero-description {
          max-width: 440px;
          color: var(--muted);
          font-size: 14px;
          line-height: 2;
          margin: 25px 0 29px;
        }

        .academy-hero-note {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-top: 55px;
        }

        .academy-hero-note > span {
          font-family: Georgia, serif;
          font-size: 15px;
          color: var(--gold);
        }

        .academy-hero-note div {
          width: 45px;
          height: 1px;
          background: var(--gold);
        }

        .academy-hero-note small {
          color: var(--muted);
          font-size: 8px;
          letter-spacing: 1.5px;
        }

        .academy-hero-visual {
          position: relative;
          padding: 0 25px 25px 0;
          animation: academyFadeIn 1s ease both;
        }

        .academy-hero-image-main {
          height: 485px;
          overflow: hidden;
          background: var(--champagne);
        }

        .academy-hero-image-main img {
          transition: transform 1s ease;
        }

        .academy-hero-visual:hover .academy-hero-image-main img {
          transform: scale(1.035);
        }

        .academy-hero-image-main::after {
          content: "";
          position: absolute;
          inset: 0 25px 25px 0;
          border: 1px solid rgba(255,255,255,.5);
          pointer-events: none;
        }

        .academy-image-caption {
          display: flex;
          justify-content: space-between;
          gap: 15px;
          margin-top: 14px;
          color: var(--muted);
          font-size: 8px;
          letter-spacing: 1.6px;
        }

        .academy-floating-label {
          position: absolute;
          left: -43px;
          bottom: 90px;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 15px 20px;
          background: var(--ivory);
          box-shadow: 0 10px 30px rgba(87,68,56,.10);
        }

        .academy-floating-label > span {
          color: var(--gold);
          font-size: 28px;
        }

        .academy-floating-label strong {
          display: block;
          font-family: Georgia, serif;
          font-size: 13px;
          letter-spacing: 2px;
        }

        .academy-floating-label small {
          display: block;
          margin-top: 4px;
          color: var(--muted);
          font-size: 8px;
          letter-spacing: 1px;
        }

        .academy-hero-side-text {
          position: absolute;
          top: 20px;
          right: -15px;
          writing-mode: vertical-rl;
          color: var(--gold);
          font-size: 8px;
          letter-spacing: 3px;
        }

        /* INTRO STRIP */

        .academy-intro-strip {
          display: grid;
          grid-template-columns: .65fr 1.5fr 1fr;
          align-items: center;
          gap: 35px;
          padding: 48px 8%;
          background: #EEE3D5;
        }

        .academy-intro-number {
          color: var(--gold);
          font-family: Georgia, serif;
          font-size: 21px;
        }

        .academy-intro-number span {
          display: block;
          margin-top: 7px;
          color: var(--muted);
          font-family: Arial, sans-serif;
          font-size: 8px;
          letter-spacing: 1.5px;
        }

        .academy-intro-strip h2 {
          margin: 0;
          font-family: Georgia, serif;
          font-size: clamp(25px, 3vw, 39px);
          font-weight: 400;
          line-height: 1.3;
        }

        .academy-intro-strip h2 em {
          color: var(--gold);
        }

        .academy-intro-strip p {
          color: var(--muted);
          font-size: 12px;
          line-height: 1.9;
        }

        /* HOME PHILOSOPHY */

        .academy-home-philosophy {
          max-width: 1300px;
          margin: auto;
          padding: 100px 7%;
          display: grid;
          grid-template-columns: 1fr .85fr;
          align-items: center;
          gap: 10%;
        }

        .academy-philosophy-image {
          height: 420px;
          position: relative;
        }

        .academy-philosophy-image img {
          object-position: center;
        }

        .academy-image-stamp {
          position: absolute;
          right: -25px;
          bottom: 25px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          width: 105px;
          height: 105px;
          border-radius: 50%;
          border: 1px solid var(--gold);
          background: var(--ivory);
          color: var(--gold);
        }

        .academy-image-stamp span {
          font-family: Georgia, serif;
          font-size: 19px;
          letter-spacing: 2px;
        }

        .academy-image-stamp small {
          margin-top: 5px;
          font-size: 6px;
          letter-spacing: 1px;
        }

        .academy-philosophy-content h2,
        .academy-story-content h2,
        .academy-learning-heading h2,
        .academy-educator-content h2,
        .academy-student-heading h2 {
          margin: 22px 0;
          font-family: Georgia, serif;
          font-size: clamp(36px, 4vw, 54px);
          font-weight: 400;
          line-height: 1.15;
          letter-spacing: -1px;
        }

        .academy-philosophy-content h2 em,
        .academy-story-content h2 em,
        .academy-learning-heading h2 em,
        .academy-educator-content h2 em,
        .academy-student-heading h2 em {
          display: block;
          color: var(--gold);
          font-weight: 400;
        }

        .academy-philosophy-content > p,
        .academy-story-content > p,
        .academy-educator-content > p,
        .academy-student-heading > p {
          color: var(--muted);
          font-size: 13px;
          line-height: 2;
          margin-bottom: 27px;
        }

        /* HOME CTA */

        .academy-home-cta {
          padding: 75px 20px;
          text-align: center;
          background: #EEE3D5;
        }

        .academy-home-cta > span,
        .academy-next-section > span {
          color: var(--gold);
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 3px;
        }

        .academy-home-cta h2,
        .academy-next-section h2 {
          margin: 18px 0 27px;
          font-family: Georgia, serif;
          font-size: clamp(34px, 4.5vw, 55px);
          font-weight: 400;
          line-height: 1.2;
        }

        .academy-home-cta h2 em,
        .academy-next-section h2 em {
          color: var(--gold);
        }

        .academy-outline-button {
          display: inline-flex;
          align-items: center;
          gap: 25px;
          padding: 14px 23px;
          border: 1px solid var(--gold);
          background: transparent;
          color: var(--brown);
          font-size: 10px;
          letter-spacing: 1px;
          transition: .3s;
        }

        .academy-outline-button:hover {
          background: var(--brown);
          color: white;
          border-color: var(--brown);
        }

        /* STEP 02 HEADING */

        .academy-explore {
          animation: academyFadeUp .6s ease both;
        }

        .academy-page-heading {
          padding: 85px 20px 65px;
          text-align: center;
          background: #EEE3D5;
        }

        .academy-page-heading .academy-eyebrow {
          justify-content: center;
        }

        .academy-page-heading h1 {
          max-width: 850px;
          margin: 25px auto 18px;
          font-family: Georgia, serif;
          font-size: clamp(42px, 5.5vw, 70px);
          font-weight: 400;
          line-height: 1.1;
        }

        .academy-page-heading h1 em {
          color: var(--gold);
        }

        .academy-page-heading p {
          max-width: 580px;
          margin: auto;
          color: var(--muted);
          font-size: 13px;
          line-height: 1.9;
        }

        /* STORY */

        .academy-story-section {
          max-width: 1300px;
          margin: auto;
          padding: 100px 7%;
          display: grid;
          grid-template-columns: .9fr 1fr;
          align-items: center;
          gap: 10%;
        }

        .academy-story-content > p {
          max-width: 490px;
        }

        .academy-story-visual {
          position: relative;
          height: 450px;
        }

        .academy-story-visual img {
          object-position: center;
        }

        .academy-story-vertical {
          position: absolute;
          right: -34px;
          top: 50%;
          writing-mode: vertical-rl;
          transform: translateY(-50%);
          padding: 14px 10px;
          background: var(--gold);
          color: white;
          font-size: 8px;
          letter-spacing: 2px;
        }

        /* LEARNING */

        .academy-learning-section {
          padding: 90px 7%;
          background: #EEE3D5;
        }

        .academy-learning-heading {
          max-width: 750px;
          margin: 0 auto 45px;
          text-align: center;
        }

        .academy-learning-heading .academy-section-label {
          justify-content: center;
        }

        .academy-learning-heading h2 {
          font-size: clamp(34px, 4vw, 48px);
        }

        .academy-learning-heading > p {
          color: var(--muted);
          font-size: 13px;
          line-height: 1.9;
        }

        .academy-learning-grid {
          max-width: 1150px;
          margin: auto;
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 18px;
        }

        .academy-learning-card {
          position: relative;
          min-height: 235px;
          padding: 32px 28px;
          background: var(--ivory);
          border: 1px solid rgba(184,148,98,.18);
          transition: .35s;
        }

        .academy-learning-card:hover {
          transform: translateY(-7px);
          box-shadow: 0 15px 35px rgba(87,68,56,.08);
        }

        .academy-card-number {
          position: absolute;
          top: 20px;
          right: 23px;
          color: #CBB99F;
          font-family: Georgia, serif;
          font-size: 17px;
        }

        .academy-learning-icon {
          margin-bottom: 22px;
          color: var(--gold);
          font-size: 30px;
        }

        .academy-learning-card h3 {
          margin: 0 0 12px;
          font-family: Georgia, serif;
          font-size: 23px;
          font-weight: 400;
        }

        .academy-learning-card p {
          color: var(--muted);
          font-size: 12px;
          line-height: 1.9;
        }

        /* EDUCATORS */

        .academy-educators-section {
          max-width: 1300px;
          margin: auto;
          padding: 100px 7%;
          display: grid;
          grid-template-columns: 1fr .85fr;
          align-items: center;
          gap: 10%;
        }

        .academy-educator-image {
          height: 390px;
        }

        /* STUDENT GALLERY */

        .academy-student-section {
          padding: 85px 7%;
          background: #EEE3D5;
        }

        .academy-student-heading {
          max-width: 750px;
          margin: 0 auto 40px;
          text-align: center;
        }

        .academy-student-heading .academy-section-label {
          justify-content: center;
        }

        .academy-student-heading h2 {
          font-size: clamp(34px, 4vw, 48px);
        }

        .academy-student-gallery {
          max-width: 1150px;
          margin: auto;
          display: grid;
          grid-template-columns: 1.15fr 1fr 1fr;
          align-items: start;
          gap: 18px;
        }

        .academy-gallery-image {
          position: relative;
          height: 280px;
          overflow: hidden;
          background: var(--champagne);
        }

        .academy-gallery-image.gallery-tall {
          height: 360px;
        }

        .academy-gallery-image img {
          transition: transform .7s ease;
        }

        .academy-gallery-image:hover img {
          transform: scale(1.06);
        }

        .academy-gallery-image span {
          position: absolute;
          left: 13px;
          bottom: 13px;
          padding: 9px 12px;
          background: rgba(255,252,247,.92);
          color: var(--brown);
          font-size: 8px;
          letter-spacing: 1.3px;
        }

        /* NEXT SECTION */

        .academy-next-section {
          padding: 85px 20px;
          text-align: center;
        }

        .academy-next-section h2 {
          max-width: 700px;
          margin: 20px auto;
        }

        .academy-next-section p {
          max-width: 510px;
          margin: 0 auto 28px;
          color: var(--muted);
          font-size: 13px;
          line-height: 1.9;
        }

        /* STEP 03 COURSES */

        .academy-courses-page {
          padding-bottom: 65px;
          animation: academyFadeUp .6s ease both;
        }

        .academy-courses-hero {
          max-width: 1400px;
          margin: auto;
          padding: 70px 7%;
          display: grid;
          grid-template-columns: 1fr .8fr;
          align-items: center;
          gap: 8%;
        }

        .academy-courses-hero h1 {
          margin: 25px 0 18px;
          font-family: Georgia, serif;
          font-size: clamp(43px, 5vw, 68px);
          line-height: 1.1;
          font-weight: 400;
        }

        .academy-courses-hero h1 em {
          display: block;
          color: var(--gold);
        }

        .academy-courses-hero p {
          max-width: 430px;
          color: var(--muted);
          font-size: 13px;
          line-height: 1.9;
        }

        .academy-courses-hero-image {
          height: 300px;
          overflow: hidden;
        }

        .academy-courses-heading {
          max-width: 1250px;
          margin: 30px auto 35px;
          padding: 0 7%;
          display: flex;
          align-items: end;
          justify-content: space-between;
          gap: 20px;
        }

        .academy-courses-heading h2 {
          margin: 17px 0 0;
          font-family: Georgia, serif;
          font-size: clamp(30px, 4vw, 45px);
          font-weight: 400;
        }

        .academy-courses-heading h2 em {
          color: var(--gold);
        }

        .academy-course-count {
          color: var(--gold);
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 2px;
          white-space: nowrap;
        }

        /* COURSE CARDS */

        .academy-course-grid {
          max-width: 1250px;
          margin: auto;
          padding: 0 7%;
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 25px;
        }

        .academy-course-card {
          min-width: 0;
          background: var(--ivory);
          border: 1px solid rgba(87,68,56,.10);
          transition: transform .35s, box-shadow .35s;
        }

        .academy-course-card:hover {
          transform: translateY(-7px);
          box-shadow: 0 18px 40px rgba(87,68,56,.10);
        }

        .academy-course-image {
          position: relative;
          height: 245px;
          overflow: hidden;
          background: var(--champagne);
        }

        .academy-course-image img {
          transition: transform .7s ease;
        }

        .academy-course-card:hover .academy-course-image img {
          transform: scale(1.06);
        }

        .academy-course-index {
          position: absolute;
          top: 13px;
          left: 13px;
          padding: 8px 11px;
          background: rgba(255,252,247,.94);
          color: var(--gold);
          font-family: Georgia, serif;
          font-size: 13px;
        }

        .academy-course-image-icon {
          position: absolute;
          right: 13px;
          bottom: 13px;
          width: 34px;
          height: 34px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          background: var(--ivory);
          color: var(--gold);
          font-size: 18px;
        }

        .academy-course-content {
          padding: 23px 21px 24px;
        }

        .academy-course-topline {
          display: flex;
          justify-content: space-between;
          color: var(--gold);
          font-size: 8px;
          letter-spacing: 1.4px;
        }

        .academy-course-content h3 {
          min-height: 55px;
          margin: 16px 0 9px;
          font-family: Georgia, serif;
          font-size: 24px;
          font-weight: 400;
          line-height: 1.25;
        }

        .academy-course-content > p {
          min-height: 65px;
          margin: 0 0 20px;
          color: var(--muted);
          font-size: 12px;
          line-height: 1.8;
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .academy-course-meta {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 17px 0;
          border-top: 1px solid var(--line);
          border-bottom: 1px solid var(--line);
        }

        .academy-course-meta small {
          display: block;
          margin-bottom: 7px;
          color: var(--muted);
          font-size: 8px;
          letter-spacing: 1.3px;
        }

        .academy-course-meta strong {
          font-family: Georgia, serif;
          font-size: 20px;
          font-weight: 400;
        }

        .academy-course-button {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          margin-top: 19px;
          padding: 13px 15px;
          background: var(--brown);
          color: white;
          text-decoration: none;
          font-size: 10px;
          letter-spacing: 1px;
          transition: .3s;
        }

        .academy-course-button span {
          font-size: 17px;
          transition: transform .3s;
        }

        .academy-course-button:hover {
          background: var(--gold);
          color: white;
        }

        .academy-course-button:hover span {
          transform: translate(3px,-3px);
        }

        /* LOADING / EMPTY */

        .academy-course-status {
          min-height: 260px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 12px;
          padding: 30px 15px;
          text-align: center;
        }

        .academy-course-status > span {
          color: var(--gold);
          font-size: 35px;
        }

        .academy-course-status h3 {
          font-family: Georgia, serif;
          font-size: 24px;
          font-weight: 400;
        }

        .academy-course-status p {
          color: var(--muted);
          font-size: 13px;
        }

        .academy-loader {
          width: 34px;
          height: 34px;
          border: 2px solid #E8D9C6;
          border-top-color: var(--gold);
          border-radius: 50%;
          animation: academySpin .8s linear infinite;
        }

        .academy-courses-footer {
          max-width: 1250px;
          margin: 50px auto 0;
          padding: 0 7%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
        }

        .academy-courses-footer > span {
          color: var(--gold);
          font-size: 8px;
          letter-spacing: 2px;
        }

        /* ANIMATIONS */

        @keyframes academyFadeUp {
          from {
            opacity: 0;
            transform: translateY(22px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes academyFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes academySpin {
          to { transform: rotate(360deg); }
        }

        /* TABLET */

        @media(max-width: 1000px) {

          .academy-hero {
            gap: 5%;
            padding-left: 5%;
            padding-right: 5%;
          }

          .academy-hero-image-main {
            height: 420px;
          }

          .academy-hero-content h1 {
            font-size: clamp(48px, 6vw, 68px);
          }

          .academy-intro-strip {
            grid-template-columns: .5fr 1.5fr;
          }

          .academy-intro-strip p {
            grid-column: 2;
            margin-top: -10px;
          }

          .academy-course-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .academy-course-image {
            height: 250px;
          }

        }

        /* MOBILE */

        @media(max-width: 700px) {

          .academy-progress {
            padding: 13px 4%;
          }

          .academy-progress-inner {
            flex-direction: column;
            gap: 13px;
          }

          .academy-progress-brand {
            align-self: flex-start;
          }

          .academy-progress-steps {
            width: 100%;
            justify-content: space-between;
            gap: 7px;
          }

          .academy-progress-steps button {
            flex-direction: column;
            gap: 4px;
            text-align: center;
          }

          .academy-progress-steps button small {
            font-size: 8px;
          }

          .academy-progress-line {
            width: 16px;
          }

          .academy-hero {
            grid-template-columns: 1fr;
            padding: 55px 6% 45px;
            gap: 35px;
          }

          .academy-hero-content {
            padding: 0;
          }

          .academy-hero-content h1 {
            font-size: clamp(48px, 12vw, 68px);
            letter-spacing: -2px;
          }

          .academy-hero-description {
            font-size: 13px;
          }

          .academy-hero-note {
            margin-top: 35px;
          }

          .academy-hero-visual {
            padding-right: 10px;
          }

          .academy-hero-image-main {
            height: 380px;
          }

          .academy-floating-label {
            left: -5px;
            bottom: 65px;
            padding: 11px 14px;
          }

          .academy-hero-side-text {
            right: -4px;
          }

          .academy-intro-strip {
            grid-template-columns: 1fr;
            gap: 15px;
            padding: 38px 7%;
          }

          .academy-intro-strip p {
            grid-column: auto;
            margin: 0;
          }

          .academy-home-philosophy,
          .academy-story-section,
          .academy-educators-section {
            grid-template-columns: 1fr;
            padding: 65px 7%;
            gap: 35px;
          }

          .academy-philosophy-image,
          .academy-story-visual {
            height: 330px;
          }

          .academy-image-stamp {
            right: -10px;
            width: 85px;
            height: 85px;
          }

          .academy-image-stamp span {
            font-size: 16px;
          }

          .academy-learning-section,
          .academy-student-section {
            padding: 65px 6%;
          }

          .academy-learning-grid {
            grid-template-columns: 1fr;
            gap: 13px;
          }

          .academy-learning-card {
            min-height: 190px;
          }

          .academy-educator-image {
            height: 300px;
          }

          .academy-student-gallery {
            grid-template-columns: 1fr 1fr;
            gap: 12px;
          }

          .academy-gallery-image,
          .academy-gallery-image.gallery-tall {
            height: 230px;
          }

          .academy-gallery-image.gallery-tall {
            grid-column: span 2;
            height: 300px;
          }

          .academy-home-cta,
          .academy-next-section {
            padding: 60px 7%;
          }

          .academy-page-heading {
            padding: 60px 7%;
          }

          .academy-page-heading h1 {
            font-size: 42px;
          }

          .academy-courses-hero {
            grid-template-columns: 1fr;
            padding: 55px 7%;
            gap: 25px;
          }

          .academy-courses-hero-image {
            height: 250px;
          }

          .academy-courses-heading {
            align-items: flex-start;
            flex-direction: column;
            padding: 0 7%;
            margin-top: 20px;
          }

          .academy-course-grid {
            grid-template-columns: 1fr;
            max-width: 450px;
            padding: 0 7%;
            gap: 22px;
          }

          .academy-course-image {
            height: 260px;
          }

          .academy-course-content h3 {
            min-height: auto;
          }

          .academy-course-content > p {
            min-height: auto;
          }

          .academy-courses-footer {
            padding: 0 7%;
          }

        }

        @media(max-width: 380px) {

          .academy-progress-steps button small {
            font-size: 7px;
          }

          .academy-progress-line {
            width: 9px;
          }

          .academy-hero-image-main {
            height: 310px;
          }

          .academy-hero-content h1 {
            font-size: 45px;
          }

          .academy-course-image {
            height: 220px;
          }

        }

        @media(prefers-reduced-motion: reduce) {
          .elora-academy *,
          .elora-academy *::before,
          .elora-academy *::after {
            animation-duration: .01ms !important;
            transition-duration: .01ms !important;
          }
        }

      `}</style>

    </main>
  );
}
