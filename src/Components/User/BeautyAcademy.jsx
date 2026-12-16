
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import {
  AllCourse,
  GetAllInstructors,
} from "../../services/AdminService";

export default function BeautyAcademy() {
  const [courses, setCourses] = useState([]);
  const [experts, setExperts] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [loadingExperts, setLoadingExperts] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  const getArray = (response) => {
    const data = response?.data?.data;
    if (Array.isArray(data)) return data;
    if (Array.isArray(response?.data)) return response.data;
    return [];
  };

  useEffect(() => {
    fetchCourses();
    fetchExperts();
  }, []);

  useEffect(() => {
    const hash = window.location.hash;

    if (hash) {
      setTimeout(() => {
        document.querySelector(hash)?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 400);
    }
  }, []);

  const fetchCourses = async () => {
    try {
      setLoadingCourses(true);
      const res = await AllCourse({});

      if (res.data.status === true || res.data.success === true) {
        setCourses(getArray(res));
      } else {
        setCourses([]);
      }
    } catch (error) {
      console.log("Course Error:", error);
      toast.error("Unable to load courses");
    } finally {
      setLoadingCourses(false);
    }
  };

  const fetchExperts = async () => {
    try {
      setLoadingExperts(true);
      const res = await GetAllInstructors();

      if (res.data.status === true || res.data.success === true) {
        setExperts(getArray(res));
      } else {
        setExperts([]);
      }
    } catch (error) {
      console.log("Experts Error:", error);
      setExperts([]);
    } finally {
      setLoadingExperts(false);
    }
  };

  const goToSection = (id) => {
    setMenuOpen(false);
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}#${id}`
    );

    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const getExpertName = (person) =>
    person.name ||
    person.fullName ||
    person.username ||
    person.userName ||
    "Beauty Professional";

  const getExpertRole = (person) =>
    person.specialization ||
    person.categoryName ||
    person.qualification ||
    "Beauty Expert";

  const getExpertImage = (person) =>
    person.image ||
    person.profileImage ||
    person.photo ||
    person.profilePic ||
    "https://images.unsplash.com/photo-1580618672591-eb180b1a973f?w=700&q=85";

  const fallbackCourseImage =
    "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=900&q=85";

  return (
    <main className="elora-magazine">

      {/* NAVIGATION */}
      <header className="mag-nav">
        <div className="mag-nav-inner">

          <button
            className="mag-logo"
            onClick={() => goToSection("academy-home")}
          >
            <span className="mag-logo-symbol">E.</span>
            <span>
              <strong>ELORA</strong>
              <small>BEAUTY ACADEMY</small>
            </span>
          </button>

          <button
            className="mag-menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
          >
            {menuOpen ? "✕" : "☰"}
          </button>

          <nav className={`mag-nav-links ${menuOpen ? "show" : ""}`}>
            <button onClick={() => goToSection("academy-home")}>
              Home
            </button>

            <button onClick={() => goToSection("about-academy")}>
              The Academy
            </button>

            <button onClick={() => goToSection("experts")}>
              Our Experts
            </button>

            <button onClick={() => goToSection("courses")}>
              Courses
            </button>

            <button onClick={() => goToSection("student-gallery")}>
              Gallery
            </button>

            <button
              className="mag-nav-cta"
              onClick={() => goToSection("courses")}
            >
              Explore Courses <span>↗</span>
            </button>
          </nav>

        </div>
      </header>

      {/* FULL BACKGROUND HERO */}
      <section className="mag-cover" id="academy-home">

        <div className="mag-cover-overlay"></div>

        <div className="mag-cover-content">

          <div className="mag-kicker">
            <span></span>
            THE ART OF BECOMING
          </div>

          <h1>
            BEAUTY
            <span>IS AN</span>
            <em>ART FORM.</em>
          </h1>

          <div className="mag-cover-description">
            <span className="mag-cover-line"></span>
            <p>
              A place where creativity meets knowledge.
              Discover your passion, develop your artistry
              and create a beautiful future.
            </p>
          </div>

          <button
            className="mag-dark-button"
            onClick={() => goToSection("about-academy")}
          >
            DISCOVER ELORA <span>↗</span>
          </button>

        </div>

        <div className="mag-cover-bottom">
          <span>CREATIVITY HAS NO LIMITS</span>
          <span>ELORA BEAUTY ACADEMY</span>
          <button onClick={() => goToSection("about-academy")}>
            SCROLL TO EXPLORE ↓
          </button>
        </div>

      </section>

      {/* INTRODUCTION */}
      <section className="mag-intro" id="about-academy">

        <div className="mag-intro-side">
          <span>OUR STORY</span>
          <div></div>
          <small>THE ELORA JOURNEY</small>
        </div>

        <div className="mag-intro-main">
          <p className="mag-overline">
            A DIFFERENT KIND OF LEARNING
          </p>

          <h2>
            Not just a skill.
            <em>A beautiful beginning.</em>
          </h2>

          <p className="mag-intro-text">
            At Elora Beauty Academy, we believe that beauty
            is an art that deserves to be explored. We bring
            together creativity, professional guidance and
            practical learning to help every student discover
            their own potential.
          </p>

          <button
            className="mag-underlined-button"
            onClick={() => goToSection("experts")}
          >
            MEET OUR EXPERTS <span>↗</span>
          </button>
        </div>

        <div className="mag-intro-image">
          <img
            src="https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=900&q=85"
            alt="Beauty portrait"
          />
          <span>BEAUTY IS AN EXPRESSION.</span>
        </div>

      </section>

      {/* ELORA PHILOSOPHY */}
      <section className="mag-feature">

        <div className="mag-feature-image">
          <img
            src="https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=1100&q=85"
            alt="Professional beauty products"
          />

          <span className="mag-feature-image-caption">
            THE ARTISTRY BEHIND EVERY DETAIL
          </span>
        </div>

        <div className="mag-feature-content">
          <p className="mag-overline">THE ELORA PHILOSOPHY</p>

          <h2>
            Learn the art.
            <em>Find your expression.</em>
          </h2>

          <p>
            Every artist has a unique vision. Our approach
            encourages you to explore, experiment and grow
            through meaningful learning and hands-on practice.
          </p>

          <div className="mag-feature-points">

            <div>
              <span>✧</span>
              <p>
                <strong>Discover</strong>
                <small>Explore your passion for beauty.</small>
              </p>
            </div>

            <div>
              <span>✧</span>
              <p>
                <strong>Develop</strong>
                <small>Build skills through practice.</small>
              </p>
            </div>

            <div>
              <span>✧</span>
              <p>
                <strong>Become</strong>
                <small>Create your own professional identity.</small>
              </p>
            </div>

          </div>
        </div>

      </section>

      {/* EXPERTS AND BEAUTICIANS */}
      <section className="mag-experts" id="experts">

        <div className="mag-section-heading">
          <div>
            <p className="mag-overline">
              THE PEOPLE BEHIND THE ART
            </p>

            <h2>
              Meet our
              <em>beauty experts.</em>
            </h2>
          </div>

          <p>
            Great learning begins with great guidance.
            Meet the professionals who bring knowledge,
            creativity and experience into the learning journey.
          </p>
        </div>

        {loadingExperts ? (
          <div className="mag-empty">
            <div className="mag-loader"></div>
            <p>Discovering our experts...</p>
          </div>
        ) : experts.length === 0 ? (
          <div className="mag-empty">
            <span>✧</span>
            <h3>Our experts will be introduced soon.</h3>
            <p>Check back to discover the people behind Elora.</p>
          </div>
        ) : (
          <div className="mag-expert-grid">

            {experts.map((person, index) => (
              <article
                className="mag-expert-card"
                key={person._id || index}
              >

                <div className="mag-expert-image">
                  <img
                    src={getExpertImage(person)}
                    alt={getExpertName(person)}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src =
                        "https://images.unsplash.com/photo-1580618672591-eb180b1a973f?w=700&q=85";
                    }}
                  />
                </div>

                <div className="mag-expert-info">
                  <p>{getExpertRole(person)}</p>

                  <h3>{getExpertName(person)}</h3>

                  {person.experience && (
                    <small>
                      {person.experience} Experience
                    </small>
                  )}

                  {person.bio && (
                    <p className="mag-expert-bio">
                      {person.bio}
                    </p>
                  )}
                </div>

              </article>
            ))}

          </div>
        )}

      </section>

      {/* COURSES */}
      <section className="mag-courses" id="courses">

        <div className="mag-courses-banner">

          <div>
            <p className="mag-overline">
              THE COURSE COLLECTION
            </p>

            <h2>
              Find your passion.
              <em>Shape your future.</em>
            </h2>

            <p className="mag-banner-text">
              Explore our beauty courses and discover
              the learning path that inspires you.
            </p>
          </div>

          <div className="mag-banner-image">
            <img
              src="https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=900&q=85"
              alt="Beauty learning and artistry"
            />
          </div>

        </div>

        <div className="mag-course-heading">
          <div>
            <p className="mag-overline">
              EXPLORE YOUR POSSIBILITIES
            </p>

            <h2>Our Courses</h2>
          </div>

          <span>
            {courses.length} PROGRAMS
          </span>
        </div>

        {loadingCourses ? (
          <div className="mag-empty">
            <div className="mag-loader"></div>
            <p>Preparing our course collection...</p>
          </div>
        ) : courses.length === 0 ? (
          <div className="mag-empty">
            <span>✧</span>
            <h3>New learning opportunities are on their way.</h3>
            <p>No courses are available at the moment.</p>

            <button
              className="mag-underlined-button"
              onClick={fetchCourses}
            >
              TRY AGAIN <span>↗</span>
            </button>
          </div>
        ) : (
          <div className="mag-course-grid">

            {courses.map((course, index) => (
              <article
                className="mag-course-card"
                key={course._id || index}
              >

                <div className="mag-course-image">
                  <img
                    src={course.image || fallbackCourseImage}
                    alt={course.courseName}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src = fallbackCourseImage;
                    }}
                  />
                </div>

                <div className="mag-course-details">

                  <div className="mag-course-label">
                    <span>ELORA BEAUTY ACADEMY</span>
                    <span>✧</span>
                  </div>

                  <h3>{course.courseName}</h3>

                  <p>
                    {course.description ||
                      "Explore your creativity and develop your professional beauty skills."}
                  </p>

                  <div className="mag-course-meta">

                    <div>
                      <small>COURSE FEE</small>
                      <strong>₹{course.fee}</strong>
                    </div>

                    <div>
                      <small>DURATION</small>
                      <strong>{course.duration || "—"}</strong>
                    </div>

                  </div>

                  <Link
                    to={`/coursedetails/${course._id}`}
                    className="mag-course-link"
                  >
                    EXPLORE COURSE <span>↗</span>
                  </Link>

                </div>

              </article>
            ))}

          </div>
        )}

      </section>

      {/* STUDENT GALLERY */}
      <section className="mag-gallery" id="student-gallery">

        <div className="mag-gallery-heading">
          <p className="mag-overline">
            CREATIVITY IN EVERY DETAIL
          </p>

          <h2>
            The beauty of
            <em>creative expression.</em>
          </h2>

          <p>
            Every artist has a story. Every detail has a purpose.
            Celebrate the art and inspiration of beauty.
          </p>
        </div>

        <div className="mag-gallery-grid">

          <div className="mag-gallery-item mag-gallery-large">
            <img
              src="https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?w=900&q=85"
              alt="Beauty editorial portrait"
              loading="lazy"
            />
            <span>THE ART OF MAKEUP</span>
          </div>

          <div className="mag-gallery-item">
            <img
              src="https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=900&q=85"
              alt="Hair styling"
              loading="lazy"
            />
            <span>CREATIVE EXPRESSION</span>
          </div>

          <div className="mag-gallery-item">
            <img
              src="https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=900&q=85"
              alt="Beauty products and artistry"
              loading="lazy"
            />
            <span>BEAUTY & DETAIL</span>
          </div>

        </div>

      </section>

      {/* FINAL CTA */}
      <section className="mag-final-cta">

        <p className="mag-overline">
          YOUR STORY STARTS HERE
        </p>

        <h2>
          Create something
          <em>beautiful.</em>
        </h2>

        <p>
          Take the first step towards your passion.
          Discover the course that helps you become the artist
          you have always imagined.
        </p>

        <button
          className="mag-dark-button"
          onClick={() => goToSection("courses")}
        >
          BEGIN YOUR JOURNEY <span>↗</span>
        </button>

      </section>

      {/* FOOTER */}
      <footer className="mag-footer">

        <div className="mag-footer-brand">
          <span>E.</span>
          <div>
            <strong>ELORA</strong>
            <small>BEAUTY ACADEMY</small>
          </div>
        </div>

        <p>LEARN · CREATE · INSPIRE</p>

        <button onClick={() => goToSection("academy-home")}>
          BACK TO TOP ↑
        </button>

      </footer>

      <style>{`

        .elora-magazine {
          --cream: #F8F3EB;
          --ivory: #FFFCF7;
          --sand: #EEE3D5;
          --gold: #B89462;
          --brown: #574438;
          --dark: #44352B;
          --muted: #817365;
          --line: rgba(87,68,56,.17);

          width: 100%;
          overflow: hidden;
          background: var(--cream);
          color: var(--brown);
          font-family: Arial, sans-serif;
        }

        .elora-magazine *,
        .elora-magazine *::before,
        .elora-magazine *::after {
          box-sizing: border-box;
        }

        .elora-magazine button {
          font: inherit;
          cursor: pointer;
        }

        .elora-magazine img {
          width: 100%;
          height: 100%;
          display: block;
          object-fit: cover;
        }

        .elora-magazine section[id] {
          scroll-margin-top: 85px;
        }

        /* NAVIGATION */

        .mag-nav {
          position: sticky;
          top: 0;
          z-index: 100;
          background: rgba(255,252,247,.97);
          border-bottom: 1px solid var(--line);
          backdrop-filter: blur(12px);
        }

        .mag-nav-inner {
          max-width: 1500px;
          min-height: 78px;
          padding: 0 6%;
          margin: auto;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 25px;
        }

        .mag-logo {
          display: flex;
          align-items: center;
          gap: 11px;
          border: 0;
          background: transparent;
          color: var(--brown);
          text-align: left;
          flex-shrink: 0;
        }

        .mag-logo-symbol {
          width: 43px;
          height: 43px;
          display: grid;
          place-items: center;
          border: 1px solid var(--gold);
          border-radius: 50%;
          color: var(--gold);
          font-family: Georgia, serif;
          font-size: 23px;
        }

        .mag-logo strong,
        .mag-footer-brand strong {
          display: block;
          font-family: Georgia, serif;
          font-size: 17px;
          letter-spacing: 3px;
          font-weight: 500;
        }

        .mag-logo small,
        .mag-footer-brand small {
          display: block;
          margin-top: 3px;
          font-size: 8px;
          letter-spacing: 2px;
          color: var(--muted);
        }

        .mag-nav-links {
          display: flex;
          align-items: center;
          gap: clamp(13px, 2.2vw, 32px);
        }

        .mag-nav-links button {
          padding: 10px 0;
          border: 0;
          background: transparent;
          color: var(--brown);
          font-size: 10px;
          letter-spacing: .5px;
          transition: .25s;
        }

        .mag-nav-links button:hover {
          color: var(--gold);
        }

        .mag-nav-links .mag-nav-cta {
          padding: 13px 17px;
          background: var(--brown);
          color: white;
        }

        .mag-nav-links .mag-nav-cta:hover {
          background: var(--gold);
          color: white;
        }

        .mag-nav-cta span {
          margin-left: 10px;
          font-size: 15px;
        }

        .mag-menu-toggle {
          display: none;
          border: 0;
          background: transparent;
          color: var(--brown);
          font-size: 23px;
        }

        /* FULL BACKGROUND HERO */

        .mag-cover {
          position: relative;
          isolation: isolate;
          min-height: 720px;
          width: 100%;
          display: flex;
          align-items: center;
          overflow: hidden;
          background-color: var(--cream);
          background-image:
            url("https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=2000&q=90");
          background-size: cover;
          background-position: center 38%;
          background-repeat: no-repeat;
        }

        .mag-cover-overlay {
          position: absolute;
          inset: 0;
          z-index: -1;
          background:
            linear-gradient(
              90deg,
              rgba(248,243,235,.97) 0%,
              rgba(248,243,235,.92) 34%,
              rgba(248,243,235,.62) 56%,
              rgba(248,243,235,.10) 100%
            );
        }

        .mag-cover-content {
          width: 100%;
          max-width: 1500px;
          margin: auto;
          padding: 110px 8% 130px;
          animation: magRise .9s ease both;
        }

        .mag-kicker,
        .mag-overline {
          color: var(--gold);
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 2.5px;
        }

        .mag-kicker {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .mag-kicker span {
          width: 32px;
          height: 1px;
          background: var(--gold);
        }

        .mag-cover-content h1 {
          max-width: 650px;
          margin: 28px 0;
          font-family: Georgia, serif;
          font-size: clamp(68px, 9vw, 125px);
          line-height: .85;
          letter-spacing: -6px;
          font-weight: 400;
        }

        .mag-cover-content h1 span {
          display: block;
          margin: 17px 0;
          font-size: .48em;
          letter-spacing: 1px;
        }

        .mag-cover-content h1 em {
          display: block;
          color: var(--gold);
          font-size: .77em;
          font-weight: 400;
          letter-spacing: -4px;
        }

        .mag-cover-description {
          display: flex;
          align-items: flex-start;
          gap: 16px;
          max-width: 390px;
          margin: 30px 0;
        }

        .mag-cover-line {
          width: 36px;
          height: 1px;
          margin-top: 10px;
          flex-shrink: 0;
          background: var(--gold);
        }

        .mag-cover-description p {
          margin: 0;
          color: var(--brown);
          font-size: 13px;
          line-height: 1.9;
        }

        .mag-dark-button {
          min-height: 49px;
          padding: 0 20px;
          display: inline-flex;
          align-items: center;
          justify-content: space-between;
          gap: 35px;
          border: 1px solid var(--brown);
          background: var(--brown);
          color: white;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 1.4px;
          transition: .3s;
        }

        .mag-dark-button:hover {
          background: var(--gold);
          border-color: var(--gold);
          transform: translateY(-3px);
        }

        .mag-dark-button span {
          font-size: 17px;
        }

        .mag-cover-bottom {
          position: absolute;
          bottom: 0;
          left: 0;
          width: 100%;
          min-height: 58px;
          padding: 15px 7%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          border-top: 1px solid rgba(87,68,56,.18);
          background: rgba(255,252,247,.65);
          color: var(--brown);
          font-size: 8px;
          letter-spacing: 1.5px;
        }

        .mag-cover-bottom button {
          border: 0;
          background: transparent;
          color: var(--gold);
          font-size: 8px;
          letter-spacing: 1.5px;
        }

        /* INTRO */

        .mag-intro {
          display: grid;
          grid-template-columns: .45fr 1.1fr .85fr;
          align-items: center;
          gap: 6%;
          padding: 100px 9%;
          background: var(--sand);
        }

        .mag-intro-side {
          align-self: start;
          padding-top: 10px;
          color: var(--gold);
          font-size: 9px;
          letter-spacing: 1.5px;
        }

        .mag-intro-side div {
          width: 45px;
          height: 1px;
          margin: 20px 0;
          background: var(--gold);
        }

        .mag-intro-side small {
          color: var(--muted);
          font-size: 8px;
        }

        .mag-intro-main h2,
        .mag-feature-content h2,
        .mag-section-heading h2,
        .mag-gallery-heading h2,
        .mag-final-cta h2 {
          margin: 18px 0;
          font-family: Georgia, serif;
          font-size: clamp(36px, 4.4vw, 58px);
          font-weight: 400;
          line-height: 1.12;
        }

        .mag-intro-main h2 em,
        .mag-feature-content h2 em,
        .mag-section-heading h2 em,
        .mag-gallery-heading h2 em,
        .mag-final-cta h2 em {
          display: block;
          color: var(--gold);
          font-weight: 400;
        }

        .mag-intro-text,
        .mag-feature-content > p:not(.mag-overline),
        .mag-section-heading > p,
        .mag-gallery-heading > p:not(.mag-overline),
        .mag-final-cta > p:not(.mag-overline) {
          color: var(--muted);
          font-size: 12px;
          line-height: 2;
        }

        .mag-underlined-button {
          display: inline-flex;
          align-items: center;
          gap: 18px;
          margin-top: 20px;
          padding: 0 0 8px;
          border: 0;
          border-bottom: 1px solid var(--gold);
          background: transparent;
          color: var(--brown);
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 1.4px;
        }

        .mag-underlined-button span {
          color: var(--gold);
          font-size: 17px;
        }

        .mag-intro-image {
          position: relative;
          height: 340px;
        }

        .mag-intro-image span {
          position: absolute;
          bottom: 13px;
          left: 13px;
          padding: 10px 12px;
          background: var(--ivory);
          color: var(--brown);
          font-size: 8px;
          letter-spacing: 1px;
        }

        /* FEATURE */

        .mag-feature {
          max-width: 1400px;
          margin: auto;
          padding: 105px 8%;
          display: grid;
          grid-template-columns: 1fr .9fr;
          align-items: center;
          gap: 10%;
        }

        .mag-feature-image {
          position: relative;
          height: 490px;
        }

        .mag-feature-image-caption {
          position: absolute;
          left: 0;
          bottom: 20px;
          padding: 12px 16px;
          background: var(--ivory);
          color: var(--brown);
          font-size: 8px;
          letter-spacing: 1.4px;
        }

        .mag-feature-content h2 {
          font-size: clamp(36px, 4vw, 52px);
        }

        .mag-feature-points {
          margin-top: 32px;
          border-top: 1px solid var(--line);
        }

        .mag-feature-points > div {
          display: flex;
          align-items: center;
          gap: 20px;
          padding: 15px 0;
          border-bottom: 1px solid var(--line);
        }

        .mag-feature-points > div > span {
          color: var(--gold);
          font-family: Georgia, serif;
          font-size: 22px;
        }

        .mag-feature-points p {
          margin: 0;
        }

        .mag-feature-points strong,
        .mag-feature-points small {
          display: block;
        }

        .mag-feature-points strong {
          font-family: Georgia, serif;
          font-size: 18px;
          font-weight: 400;
        }

        .mag-feature-points small {
          margin-top: 5px;
          color: var(--muted);
          font-size: 10px;
        }

        /* EXPERTS */

        .mag-experts {
          padding: 95px 8%;
          background: var(--sand);
        }

        .mag-section-heading {
          max-width: 1300px;
          margin: 0 auto 45px;
          display: flex;
          justify-content: space-between;
          align-items: end;
          gap: 35px;
        }

        .mag-section-heading h2 {
          margin-bottom: 0;
        }

        .mag-section-heading > p {
          max-width: 390px;
        }

        .mag-expert-grid {
          max-width: 1250px;
          margin: auto;
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 35px 25px;
        }

        .mag-expert-card {
          min-width: 0;
          text-align: center;
          background: transparent;
        }

        .mag-expert-image {
          position: relative;
          width: min(100%, 230px);
          aspect-ratio: 1;
          margin: 0 auto 22px;
          padding: 7px;
          overflow: hidden;
          border: 1px solid var(--gold);
          border-radius: 50%;
          background: var(--ivory);
          transition: transform .4s, box-shadow .4s;
        }

        .mag-expert-image::after {
          content: "";
          position: absolute;
          inset: 3px;
          border: 1px solid rgba(184,148,98,.35);
          border-radius: 50%;
          pointer-events: none;
        }

        .mag-expert-image img {
          border-radius: 50%;
          object-fit: cover;
          transition: transform .7s;
        }

        .mag-expert-card:hover .mag-expert-image {
          transform: translateY(-5px);
          box-shadow: 0 15px 35px rgba(87,68,56,.12);
        }

        .mag-expert-card:hover .mag-expert-image img {
          transform: scale(1.07);
        }

        .mag-expert-info {
          padding: 0 8px;
        }

        .mag-expert-info > p:first-child {
          margin: 0 0 9px;
          color: var(--gold);
          font-size: 9px;
          letter-spacing: 1.5px;
          text-transform: uppercase;
        }

        .mag-expert-info h3 {
          margin: 8px 0;
          font-family: Georgia, serif;
          font-size: 23px;
          font-weight: 400;
        }

        .mag-expert-info > small {
          color: var(--muted);
          font-size: 10px;
        }

        .mag-expert-info .mag-expert-bio {
          margin-top: 12px;
          color: var(--muted);
          font-size: 11px;
          line-height: 1.8;
        }

        /* COURSES */

        .mag-courses {
          padding: 90px 7%;
          background: var(--cream);
        }

        .mag-courses-banner {
          max-width: 1300px;
          margin: 0 auto 75px;
          display: grid;
          grid-template-columns: 1fr .8fr;
          align-items: center;
          gap: 9%;
        }

        .mag-courses-banner h2 {
          margin: 20px 0;
          font-family: Georgia, serif;
          font-size: clamp(39px, 4.5vw, 60px);
          font-weight: 400;
          line-height: 1.1;
        }

        .mag-courses-banner h2 em {
          display: block;
          color: var(--gold);
        }

        .mag-banner-text {
          max-width: 400px;
          color: var(--muted);
          font-size: 12px;
          line-height: 1.9;
        }

        .mag-banner-image {
          height: 300px;
          overflow: hidden;
        }

        .mag-banner-image img {
          transition: transform .7s;
        }

        .mag-banner-image:hover img {
          transform: scale(1.05);
        }

        .mag-course-heading {
          max-width: 1300px;
          margin: auto auto 35px;
          display: flex;
          justify-content: space-between;
          align-items: end;
          gap: 20px;
        }

        .mag-course-heading h2 {
          margin: 12px 0 0;
          font-family: Georgia, serif;
          font-size: 43px;
          font-weight: 400;
        }

        .mag-course-heading > span {
          color: var(--gold);
          font-size: 9px;
          letter-spacing: 2px;
        }

        .mag-course-grid {
          max-width: 1300px;
          margin: auto;
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 27px;
        }

        .mag-course-card {
          min-width: 0;
          border: 1px solid var(--line);
          border-top: 2px solid var(--gold);
          background: var(--ivory);
          transition: transform .35s, box-shadow .35s;
        }

        .mag-course-card:hover {
          transform: translateY(-7px);
          box-shadow: 0 18px 38px rgba(87,68,56,.10);
        }

        .mag-course-image {
          position: relative;
          height: 250px;
          overflow: hidden;
          background: var(--sand);
        }

        .mag-course-image img {
          transition: transform .7s;
        }

        .mag-course-card:hover .mag-course-image img {
          transform: scale(1.06);
        }

        .mag-course-details {
          padding: 23px;
        }

        .mag-course-label {
          display: flex;
          justify-content: space-between;
          color: var(--gold);
          font-size: 8px;
          letter-spacing: 1.4px;
        }

        .mag-course-details h3 {
          min-height: 55px;
          margin: 17px 0 10px;
          font-family: Georgia, serif;
          font-size: 25px;
          font-weight: 400;
          line-height: 1.25;
        }

        .mag-course-details > p {
          min-height: 65px;
          color: var(--muted);
          font-size: 11px;
          line-height: 1.8;
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .mag-course-meta {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          padding: 17px 0;
          margin-top: 15px;
          border-top: 1px solid var(--line);
          border-bottom: 1px solid var(--line);
        }

        .mag-course-meta small,
        .mag-course-meta strong {
          display: block;
        }

        .mag-course-meta small {
          margin-bottom: 7px;
          color: var(--muted);
          font-size: 8px;
          letter-spacing: 1px;
        }

        .mag-course-meta strong {
          font-family: Georgia, serif;
          font-size: 19px;
          font-weight: 400;
        }

        .mag-course-link {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 19px;
          padding: 14px 16px;
          background: var(--brown);
          color: white;
          text-decoration: none;
          font-size: 9px;
          letter-spacing: 1.3px;
          transition: .3s;
        }

        .mag-course-link:hover {
          background: var(--gold);
        }

        .mag-course-link span {
          font-size: 16px;
        }

        /* GALLERY */

        .mag-gallery {
          padding: 90px 8%;
          background: var(--sand);
        }

        .mag-gallery-heading {
          max-width: 700px;
          margin: 0 auto 45px;
          text-align: center;
        }

        .mag-gallery-heading h2 {
          font-size: clamp(35px, 4vw, 50px);
        }

        .mag-gallery-grid {
          max-width: 1250px;
          margin: auto;
          display: grid;
          grid-template-columns: 1.2fr 1fr 1fr;
          align-items: start;
          gap: 18px;
        }

        .mag-gallery-item {
          position: relative;
          height: 290px;
          overflow: hidden;
          background: var(--cream);
        }

        .mag-gallery-large {
          height: 380px;
        }

        .mag-gallery-item img {
          transition: transform .7s;
        }

        .mag-gallery-item:hover img {
          transform: scale(1.05);
        }

        .mag-gallery-item span {
          position: absolute;
          bottom: 13px;
          left: 13px;
          padding: 10px 12px;
          background: var(--ivory);
          color: var(--brown);
          font-size: 8px;
          letter-spacing: 1.2px;
        }

        /* FINAL CTA */

        .mag-final-cta {
          padding: 95px 20px;
          text-align: center;
          background: var(--cream);
        }

        .mag-final-cta h2 {
          margin: 20px auto;
          font-size: clamp(42px, 5vw, 65px);
        }

        .mag-final-cta > p:not(.mag-overline) {
          max-width: 480px;
          margin: 0 auto 25px;
        }

        /* FOOTER */

        .mag-footer {
          min-height: 100px;
          padding: 22px 7%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          background: var(--ivory);
          border-top: 1px solid var(--line);
        }

        .mag-footer-brand {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .mag-footer-brand > span {
          color: var(--gold);
          font-family: Georgia, serif;
          font-size: 35px;
        }

        .mag-footer > p,
        .mag-footer > button {
          color: var(--muted);
          font-size: 8px;
          letter-spacing: 1.5px;
        }

        .mag-footer > button {
          border: 0;
          background: transparent;
          cursor: pointer;
        }

        /* LOADING */

        .mag-empty {
          min-height: 220px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 12px;
          text-align: center;
        }

        .mag-empty > span {
          color: var(--gold);
          font-size: 30px;
        }

        .mag-empty h3 {
          font-family: Georgia, serif;
          font-size: 23px;
          font-weight: 400;
        }

        .mag-empty p {
          color: var(--muted);
          font-size: 12px;
        }

        .mag-loader {
          width: 32px;
          height: 32px;
          border: 2px solid #E8D9C6;
          border-top-color: var(--gold);
          border-radius: 50%;
          animation: magSpin .8s linear infinite;
        }

        @keyframes magRise {
          from {
            opacity: 0;
            transform: translateY(25px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes magSpin {
          to {
            transform: rotate(360deg);
          }
        }

        /* TABLET */

        @media(max-width: 1000px) {
          .mag-nav-inner {
            padding: 0 4%;
          }

          .mag-nav-links {
            gap: 14px;
          }

          .mag-nav-links button {
            font-size: 9px;
          }

          .mag-intro {
            grid-template-columns: .3fr 1fr .8fr;
            gap: 4%;
            padding: 75px 6%;
          }

          .mag-expert-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }

        /* MOBILE */

        @media(max-width: 700px) {
          .mag-nav-inner {
            min-height: 68px;
          }

          .mag-menu-toggle {
            display: block;
          }

          .mag-nav-links {
            position: absolute;
            top: 68px;
            left: 0;
            right: 0;
            display: none;
            flex-direction: column;
            align-items: stretch;
            gap: 0;
            padding: 12px 6% 20px;
            background: var(--ivory);
            border-bottom: 1px solid var(--line);
            box-shadow: 0 12px 20px rgba(87,68,56,.08);
          }

          .mag-nav-links.show {
            display: flex;
          }

          .mag-nav-links button {
            width: 100%;
            padding: 14px 0;
            text-align: left;
            border-bottom: 1px solid var(--line);
            font-size: 11px;
          }

          .mag-nav-links .mag-nav-cta {
            margin-top: 12px;
            padding: 14px;
            text-align: center;
          }

          .mag-cover {
            min-height: 690px;
            background-position: 62% center;
          }

          .mag-cover-overlay {
            background: linear-gradient(
              90deg,
              rgba(248,243,235,.95),
              rgba(248,243,235,.78) 55%,
              rgba(248,243,235,.30)
            );
          }

          .mag-cover-content {
            padding: 85px 7% 115px;
          }

          .mag-cover-content h1 {
            font-size: clamp(65px, 16vw, 95px);
            letter-spacing: -5px;
          }

          .mag-cover-content h1 em {
            letter-spacing: -3px;
          }

          .mag-cover-description p {
            font-size: 12px;
          }

          .mag-cover-bottom {
            padding: 15px 5%;
            font-size: 6px;
            letter-spacing: .8px;
          }

          .mag-cover-bottom button {
            font-size: 6px;
          }

          .mag-intro {
            grid-template-columns: 1fr;
            gap: 22px;
            padding: 60px 7%;
          }

          .mag-intro-side {
            display: flex;
            align-items: center;
            gap: 12px;
          }

          .mag-intro-side div {
            width: 30px;
            margin: 0;
          }

          .mag-intro-side small {
            display: none;
          }

          .mag-intro-image {
            height: 300px;
          }

          .mag-feature {
            grid-template-columns: 1fr;
            gap: 35px;
            padding: 65px 7%;
          }

          .mag-feature-image {
            height: 350px;
          }

          .mag-experts,
          .mag-gallery {
            padding: 65px 6%;
          }

          .mag-section-heading {
            flex-direction: column;
            align-items: flex-start;
            gap: 12px;
          }

          .mag-section-heading h2 {
            font-size: 40px;
          }

          .mag-expert-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 30px 15px;
          }

          .mag-expert-image {
            width: min(100%, 190px);
          }

          .mag-expert-info h3 {
            font-size: 19px;
          }

          .mag-expert-info .mag-expert-bio {
            font-size: 10px;
          }

          .mag-courses {
            padding: 65px 6%;
          }

          .mag-courses-banner {
            grid-template-columns: 1fr;
            gap: 25px;
            margin-bottom: 55px;
          }

          .mag-banner-image {
            height: 240px;
          }

          .mag-course-heading h2 {
            font-size: 35px;
          }

          .mag-course-grid {
            grid-template-columns: 1fr;
            max-width: 450px;
          }

          .mag-course-image {
            height: 250px;
          }

          .mag-course-details h3,
          .mag-course-details > p {
            min-height: auto;
          }

          .mag-gallery-grid {
            grid-template-columns: 1fr 1fr;
            gap: 12px;
          }

          .mag-gallery-item,
          .mag-gallery-large {
            height: 230px;
          }

          .mag-gallery-large {
            grid-column: span 2;
            height: 300px;
          }

          .mag-final-cta {
            padding: 70px 7%;
          }

          .mag-footer {
            flex-wrap: wrap;
            padding: 22px 6%;
          }

          .mag-footer > p {
            order: 3;
            width: 100%;
            text-align: center;
          }
        }

        @media(max-width: 380px) {
          .mag-expert-grid {
            grid-template-columns: 1fr;
          }

          .mag-expert-image {
            width: 220px;
          }

          .mag-cover-content h1 {
            font-size: 62px;
          }
        }

        @media(prefers-reduced-motion: reduce) {
          .elora-magazine *,
          .elora-magazine *::before,
          .elora-magazine *::after {
            animation-duration: .01ms !important;
            transition-duration: .01ms !important;
          }
        }

      `}</style>

    </main>
  );
}
