import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import {
  ArrowRight,
  Award,
  BookOpen,
  Clock,
  GraduationCap,
  Search,
  Sparkles,
  UserCheck,
  X,
} from "lucide-react";
import { AllCourse, GetAllInstructors } from "../../services/AdminService";
import EloraVideoPlayer from "../Common/EloraVideoPlayer";

const academyVideos = [
  {
    src: "/videos/makeup.mp4",
    poster: "/images/makartistry.jpg",
    badge: "Makeup Artistry",
    title: "Bridal & Editorial Makeup Techniques",
    subtitle:
      "Watch our studio demonstrations on skin prep, blending, and luxury bridal styling.",
  },
  {
    src: "/videos/facemask.mp4",
    poster: "/images/facecare.jpg",
    badge: "Skin & Facial Care",
    title: "Clinical Skincare & Facial Rituals",
    subtitle:
      "Step-by-step practical facial care and hygiene protocols taught at Elora.",
  },
  {
    src: "/videos/videoo.mp4",
    poster: "/images/courseabout.jpg",
    badge: "Studio Experience",
    title: "Inside Elora Beauty Academy",
    subtitle:
      "Explore our hands-on training environment, mentorship, and salon artistry.",
  },
];

export default function BeautyAcademy() {
  const [courses, setCourses] = useState([]);
  const [experts, setExperts] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [loadingExperts, setLoadingExperts] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [activeExpert, setActiveExpert] = useState(null);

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
      }, 300);
    }
  }, []);

  const fetchCourses = async () => {
    try {
      setLoadingCourses(true);
      const res = await AllCourse({});

      if (res.data?.status === true || res.data?.success === true) {
        setCourses(getArray(res).filter((c) => c.isDelete !== true));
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

      if (res.data?.status === true || res.data?.success === true) {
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
    person?.name ||
    person?.fullName ||
    person?.username ||
    person?.userName ||
    "Beauty Professional";

  const getExpertRole = (person) =>
    person?.specialization ||
    person?.categoryName ||
    person?.qualification ||
    "Beauty Expert";

  const getExpertImage = (person) =>
    person?.image ||
    person?.profileImage ||
    person?.photo ||
    person?.profilePic ||
    "";

  const getCategoryLabel = (cat) => {
    if (!cat) return "";
    return typeof cat === "object" ? cat.categoryName || "" : cat;
  };

  const getCourseTrainerName = (course) => {
    const tr = course?.trainerId;
    if (!tr) return "";
    if (typeof tr === "object") {
      return tr.name || tr.fullName || "";
    }
    const found = experts.find((e) => String(e._id) === String(tr));
    return found ? getExpertName(found) : "";
  };

  const categories = useMemo(() => {
    const unique = [
      ...new Set(
        courses.map((c) => getCategoryLabel(c.category)).filter(Boolean)
      ),
    ];
    return ["All", ...unique];
  }, [courses]);

  const filteredCourses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return courses.filter((c) => {
      const cat = getCategoryLabel(c.category);
      const matchesCat =
        selectedCategory === "All" || cat === selectedCategory;
      const matchesQuery =
        !q ||
        (c.courseName || "").toLowerCase().includes(q) ||
        (c.description || "").toLowerCase().includes(q) ||
        cat.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [courses, search, selectedCategory]);

  const fallbackCourseImages = [
    "/images/makartistry.jpg",
    "/images/courseabout.jpg",
    "/images/gall4.jpg",
    "/images/accessrymakeup.jpg",
  ];

  return (
    <main className="elora-academy-page">
      {/* HERO COVER */}
      <section className="acad-hero" id="academy-home">
        <div className="up-container acad-hero-grid">
          <div className="acad-hero-content">
            <span className="up-eyebrow">
              <span className="up-eyebrow-line" />
              Elora Beauty Academy
            </span>

            <h1 className="up-heading acad-hero-title">
              Beauty Is An <em>Art Form.</em>
            </h1>

            <p className="up-subtitle acad-hero-desc">
              A place where creativity meets knowledge. Discover your passion,
              develop your artistry through guided hands-on training, and build
              a rewarding career in beauty.
            </p>

            <div className="acad-hero-actions">
              <button
                type="button"
                className="up-btn up-btn-primary"
                onClick={() => goToSection("courses")}
              >
                <span>Explore Courses</span>
                <ArrowRight size={16} />
              </button>

              <button
                type="button"
                className="up-btn up-btn-outline"
                onClick={() => goToSection("experts")}
              >
                <GraduationCap size={17} />
                <span>Meet Our Trainers</span>
              </button>
            </div>
          </div>

          <div className="acad-hero-visual">
            <div className="acad-hero-frame">
              <img
                src="/images/courseabout.jpg"
                alt="Professional makeup and beauty training at Elora"
              />
            </div>

            <div className="acad-hero-floating">
              <Award size={20} />
              <div>
                <strong>Learn · Create · Excel</strong>
                <span>Professional Beauty Education</span>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION JUMP STRIP */}
        <div className="up-container acad-jump-wrap">
          <div className="acad-jump-bar">
            <button type="button" onClick={() => goToSection("about-academy")}>
              The Academy
            </button>
            <button type="button" onClick={() => goToSection("courses")}>
              Courses ({courses.length})
            </button>
            <button type="button" onClick={() => goToSection("experts")}>
              Expert Trainers ({experts.length})
            </button>
            <button type="button" onClick={() => goToSection("academy-videos")}>
              Studio Videos
            </button>
            <button type="button" onClick={() => goToSection("student-gallery")}>
              Showcase
            </button>
          </div>
        </div>
      </section>

      {/* ACADEMY PHILOSOPHY */}
      <section className="up-section acad-philosophy" id="about-academy">
        <div className="up-container acad-phil-grid">
          <div className="acad-phil-image">
            <img
              src="/images/gall4.jpg"
              alt="Beauty tools and studio training"
              loading="lazy"
            />
          </div>

          <div className="acad-phil-content">
            <span className="up-eyebrow">
              <span className="up-eyebrow-line" />
              A Different Kind of Learning
            </span>

            <h2 className="up-heading acad-phil-title">
              Not Just a Skill. <em>A Beautiful Beginning.</em>
            </h2>

            <p className="up-subtitle">
              At Elora Beauty Academy, every artist has a unique vision. We
              bring together professional guidance, practical demonstrations,
              and hands-on practice to help you build lasting confidence.
            </p>

            <div className="acad-phil-steps">
              <div className="acad-phil-step">
                <span>01</span>
                <div>
                  <strong>Discover</strong>
                  <p>Explore your creative passion across makeup, hair, skin, and nails.</p>
                </div>
              </div>

              <div className="acad-phil-step">
                <span>02</span>
                <div>
                  <strong>Develop</strong>
                  <p>Master industry techniques through guided studio practice.</p>
                </div>
              </div>

              <div className="acad-phil-step">
                <span>03</span>
                <div>
                  <strong>Become</strong>
                  <p>Step forward with certification and your own professional identity.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* COURSES SECTION (LIVE BACKEND) */}
      <section className="up-section up-section-alt acad-courses" id="courses">
        <div className="up-container">
          <div className="acad-courses-head">
            <div>
              <span className="up-eyebrow">
                <span className="up-eyebrow-line" />
                The Course Collection
              </span>
              <h2 className="up-heading">
                Our Beauty <em>Courses</em>
              </h2>
            </div>

            <div className="acad-course-controls">
              <div className="acad-search-box">
                <Search size={16} />
                <input
                  type="search"
                  placeholder="Search courses..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  aria-label="Search academy courses"
                />
              </div>
              <span className="acad-count-pill">
                {filteredCourses.length}{" "}
                {filteredCourses.length === 1 ? "Program" : "Programs"}
              </span>
            </div>
          </div>

          {categories.length > 2 && (
            <div className="acad-cat-bar">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`acad-cat-pill ${
                    selectedCategory === cat ? "active" : ""
                  }`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {loadingCourses ? (
            <div className="acad-state">
              <div className="acad-spinner" />
              <p>Preparing our course collection...</p>
            </div>
          ) : courses.length === 0 ? (
            <div className="acad-state">
              <Sparkles size={26} />
              <h3>New learning opportunities are on their way.</h3>
              <p>No courses are available at the moment.</p>
              <button
                type="button"
                className="up-btn up-btn-outline"
                onClick={fetchCourses}
              >
                Refresh Courses
              </button>
            </div>
          ) : filteredCourses.length === 0 ? (
            <div className="acad-state">
              <h3>No Matching Courses</h3>
              <p>Try another keyword or clear your selected category.</p>
              <button
                type="button"
                className="up-btn up-btn-outline"
                onClick={() => {
                  setSearch("");
                  setSelectedCategory("All");
                }}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="acad-course-grid">
              {filteredCourses.map((course, index) => {
                const categoryLabel = getCategoryLabel(course.category);
                const trainerLabel = getCourseTrainerName(course);

                return (
                  <article
                    className="up-card acad-course-card"
                    key={course._id || index}
                  >
                    <Link
                      to={`/coursedetails/${course._id}`}
                      className="acad-course-img"
                    >
                      <img
                        src={
                          course.image ||
                          fallbackCourseImages[
                            index % fallbackCourseImages.length
                          ]
                        }
                        alt={course.courseName}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src =
                            fallbackCourseImages[
                              index % fallbackCourseImages.length
                            ];
                        }}
                      />
                      {categoryLabel && (
                        <span className="acad-course-badge">
                          {categoryLabel}
                        </span>
                      )}
                      {course.certification && (
                        <span className="acad-cert-badge">
                          <Award size={12} /> Certified
                        </span>
                      )}
                    </Link>

                    <div className="acad-course-body">
                      <Link
                        to={`/coursedetails/${course._id}`}
                        className="acad-course-title-link"
                      >
                        <h3>{course.courseName}</h3>
                      </Link>

                      <p className="acad-course-desc">
                        {course.description ||
                          "Explore your creativity and develop your professional beauty skills."}
                      </p>

                      {trainerLabel && (
                        <div className="acad-course-trainer">
                          <UserCheck size={14} />
                          <span>Trainer: <strong>{trainerLabel}</strong></span>
                        </div>
                      )}

                      <div className="acad-course-meta">
                        <div>
                          <small>Course Fee</small>
                          <strong>
                            {course.fee != null && course.fee !== ""
                              ? `₹${Number(course.fee).toLocaleString("en-IN")}`
                              : "Contact Us"}
                          </strong>
                        </div>

                        <div>
                          <small>Duration</small>
                          <strong>
                            <Clock size={13} /> {course.duration || "—"}
                          </strong>
                        </div>
                      </div>

                      <div className="acad-course-actions">
                        <Link
                          to={`/enrollstudent/${course._id}`}
                          className="up-btn up-btn-gold acad-enroll-btn"
                        >
                          <span>Enroll Now</span>
                          <ArrowRight size={14} />
                        </Link>
                        <Link
                          to={`/coursedetails/${course._id}`}
                          className="acad-details-btn"
                        >
                          Details
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* EXPERT TRAINERS SECTION (LIVE BACKEND) */}
      <section className="up-section acad-experts" id="experts">
        <div className="up-container">
          <div className="acad-experts-head">
            <div>
              <span className="up-eyebrow">
                <span className="up-eyebrow-line" />
                The People Behind The Art
              </span>
              <h2 className="up-heading">
                Meet Our <em>Expert Trainers</em>
              </h2>
            </div>

            <p className="up-subtitle acad-experts-sub">
              Great learning begins with great guidance. Meet the professionals
              who bring real studio experience into every session.
            </p>
          </div>

          {loadingExperts ? (
            <div className="acad-state">
              <div className="acad-spinner" />
              <p>Discovering our experts...</p>
            </div>
          ) : experts.length === 0 ? (
            <div className="acad-state">
              <Sparkles size={26} />
              <h3>Our experts will be introduced soon.</h3>
              <p>Check back to discover the trainers behind Elora.</p>
            </div>
          ) : (
            <div className="acad-experts-grid">
              {experts.map((person, index) => {
                const img = getExpertImage(person);
                const name = getExpertName(person);

                return (
                  <article
                    className="up-card acad-expert-card"
                    key={person._id || index}
                  >
                    <div className="acad-expert-media">
                      {img ? (
                        <img
                          src={img}
                          alt={name}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                            e.currentTarget.nextElementSibling.style.display =
                              "grid";
                          }}
                        />
                      ) : null}
                      <div
                        className="acad-expert-fallback"
                        style={{ display: img ? "none" : "grid" }}
                      >
                        {name.charAt(0).toUpperCase()}
                      </div>
                    </div>

                    <div className="acad-expert-info">
                      <span className="acad-expert-role">
                        {getExpertRole(person)}
                      </span>
                      <h3>{name}</h3>

                      {person.experience && (
                        <p className="acad-expert-exp">
                          {person.experience} Years Experience
                        </p>
                      )}

                      {person.bio && (
                        <p className="acad-expert-bio">{person.bio}</p>
                      )}

                      <button
                        type="button"
                        className="acad-expert-btn"
                        onClick={() => setActiveExpert(person)}
                      >
                        <span>View Trainer Profile</span>
                        <ArrowRight size={14} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* STUDENT SHOWCASE GALLERY */}
      <section
        className="up-section up-section-alt acad-gallery"
        id="student-gallery"
      >
        <div className="up-container">
          <div className="acad-gallery-head">
            <span className="up-eyebrow">
              <span className="up-eyebrow-line" />
              Creativity in Every Detail
              <span className="up-eyebrow-line" />
            </span>
            <h2 className="up-heading">
              The Beauty of <em>Creative Expression</em>
            </h2>
            <p className="up-subtitle">
              Every artist has a story. Celebrate the craft, precision, and
              artistry nurtured at Elora Beauty Academy.
            </p>
          </div>

          <div className="acad-gallery-grid">
            <div className="acad-gallery-item acad-gallery-large">
              <img
                src="/images/gall1.jpg"
                alt="Makeup artistry training session"
                loading="lazy"
              />
              <span>The Art of Makeup</span>
            </div>

            <div className="acad-gallery-item">
              <img
                src="/images/gall2.jpg"
                alt="Professional beauty tools and products"
                loading="lazy"
              />
              <span>Studio Craftsmanship</span>
            </div>

            <div className="acad-gallery-item">
              <img
                src="/images/galll3.jpg"
                alt="Beauty academy salon practice"
                loading="lazy"
              />
              <span>Hands-On Learning</span>
            </div>
          </div>
        </div>
      </section>

      {/* PLAYABLE STUDIO VIDEOS SECTION */}
      <section className="up-section acad-videos" id="academy-videos">
        <div className="up-container">
          <div className="acad-videos-head">
            <div>
              <span className="up-eyebrow">
                <span className="up-eyebrow-line" />
                Studio Demonstrations
              </span>
              <h2 className="up-heading">
                Watch Our <em>Academy in Motion</em>
              </h2>
            </div>

            <p className="up-subtitle acad-videos-sub">
              Preview real salon techniques, skincare sessions, and hands-on
              academy demonstrations with full playback controls.
            </p>
          </div>

          <div className="acad-videos-grid">
            {academyVideos.map((vid) => (
              <EloraVideoPlayer
                key={vid.src}
                src={vid.src}
                poster={vid.poster}
                badge={vid.badge}
                title={vid.title}
                subtitle={vid.subtitle}
              />
            ))}
          </div>
        </div>
      </section>

      {/* TRAINER PROFILE MODAL */}
      {activeExpert && (
        <div
          className="elora-modal-backdrop"
          onClick={() => setActiveExpert(null)}
        >
          <div
            className="elora-modal-box acad-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="acad-modal-close"
              onClick={() => setActiveExpert(null)}
              aria-label="Close trainer profile"
            >
              <X size={18} />
            </button>

            <div className="acad-modal-header">
              <div className="acad-modal-avatar">
                {getExpertImage(activeExpert) ? (
                  <img
                    src={getExpertImage(activeExpert)}
                    alt={getExpertName(activeExpert)}
                  />
                ) : (
                  <span>
                    {getExpertName(activeExpert).charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <div>
                <span className="up-eyebrow">Academy Educator</span>
                <h3>{getExpertName(activeExpert)}</h3>
                <p className="acad-modal-role">{getExpertRole(activeExpert)}</p>
              </div>
            </div>

            <div className="acad-modal-stats">
              {activeExpert.experience != null && (
                <div className="acad-modal-stat">
                  <span>Experience</span>
                  <strong>{activeExpert.experience} Years</strong>
                </div>
              )}
              {activeExpert.qualification && (
                <div className="acad-modal-stat">
                  <span>Qualification</span>
                  <strong>{activeExpert.qualification}</strong>
                </div>
              )}
            </div>

            {activeExpert.bio && (
              <p className="acad-modal-bio">{activeExpert.bio}</p>
            )}

            {Array.isArray(activeExpert.skills) &&
              activeExpert.skills.length > 0 && (
                <div className="acad-modal-skills">
                  {activeExpert.skills.map((skill, idx) => (
                    <span key={idx}>{skill}</span>
                  ))}
                </div>
              )}

            <div className="acad-modal-actions">
              <button
                type="button"
                className="up-btn up-btn-primary"
                onClick={() => {
                  setActiveExpert(null);
                  goToSection("courses");
                }}
              >
                <BookOpen size={15} />
                <span>Browse Academy Courses</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .elora-academy-page {
          background: var(--up-bg);
          color: var(--text);
        }

        .acad-hero {
          background: var(--up-hero-grad);
          padding: clamp(36px, 5vw, 68px) 0 clamp(28px, 4vw, 44px);
        }

        .acad-hero-grid {
          display: grid;
          grid-template-columns: 1.05fr 0.95fr;
          align-items: center;
          gap: clamp(30px, 5vw, 64px);
        }

        .acad-hero-title {
          font-size: clamp(40px, 5vw, 62px);
        }

        .acad-hero-desc {
          max-width: 520px;
          margin-bottom: 28px;
        }

        .acad-hero-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 14px;
        }

        .acad-hero-visual {
          position: relative;
          max-width: 500px;
          width: 100%;
          margin: 0 auto;
        }

        .acad-hero-frame {
          height: 410px;
          border-radius: 200px 200px 24px 24px;
          overflow: hidden;
          border: 6px solid var(--ivory);
          box-shadow: var(--up-card-shadow);
          background: var(--champagne);
        }

        .acad-hero-frame img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .acad-hero-floating {
          position: absolute;
          bottom: 22px;
          left: -16px;
          background: var(--up-coffee-grad);
          color: #FFF8EF;
          padding: 13px 18px;
          border-radius: 16px;
          border: 1px solid rgba(214, 163, 84, 0.45);
          box-shadow: 0 16px 34px rgba(43, 23, 13, 0.25);
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .acad-hero-floating svg {
          color: #E4BA75;
        }

        .acad-hero-floating strong {
          display: block;
          font-family: var(--font-serif);
          font-size: 15px;
        }

        .acad-hero-floating span {
          font-size: 11.5px;
          color: #E4BA75;
        }

        /* JUMP BAR */
        .acad-jump-wrap {
          margin-top: 32px;
        }

        .acad-jump-bar {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 10px;
          padding: 10px 14px;
          background: var(--up-surface);
          border: 1px solid var(--border);
          border-radius: 999px;
          box-shadow: var(--up-card-shadow);
          width: fit-content;
          margin: 0 auto;
        }

        .acad-jump-bar button {
          padding: 8px 18px;
          border-radius: 999px;
          border: none;
          background: transparent;
          color: var(--brown);
          font-size: 13.5px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.25s ease;
        }

        .acad-jump-bar button:hover {
          background: var(--champagne);
          color: var(--primary);
        }

        /* PHILOSOPHY */
        .acad-phil-grid {
          display: grid;
          grid-template-columns: 0.9fr 1.1fr;
          align-items: center;
          gap: clamp(28px, 5vw, 60px);
        }

        .acad-phil-image {
          height: 440px;
          border-radius: 24px;
          overflow: hidden;
          border: 6px solid var(--ivory);
          box-shadow: var(--up-card-shadow);
        }

        .acad-phil-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .acad-phil-title {
          font-size: clamp(30px, 3.5vw, 44px);
        }

        .acad-phil-steps {
          display: flex;
          flex-direction: column;
          gap: 14px;
          margin-top: 26px;
        }

        .acad-phil-step {
          display: flex;
          align-items: flex-start;
          gap: 16px;
          padding: 16px 18px;
          border-radius: 16px;
          background: var(--up-surface);
          border: 1px solid var(--border);
        }

        .acad-phil-step span {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: var(--up-surface-soft);
          color: var(--primary);
          font-family: var(--font-serif);
          font-weight: 700;
          display: grid;
          place-items: center;
          flex-shrink: 0;
        }

        .acad-phil-step strong {
          display: block;
          font-family: var(--font-serif);
          color: var(--brown);
          font-size: 17px;
          margin-bottom: 3px;
        }

        .acad-phil-step p {
          margin: 0;
          color: var(--muted);
          font-size: 13.5px;
          line-height: 1.55;
        }

        /* COURSES */
        .acad-courses-head {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 20px;
          padding-bottom: 20px;
          border-bottom: 1px solid var(--border);
          margin-bottom: 24px;
        }

        .acad-courses-head .up-heading {
          font-size: clamp(28px, 3.4vw, 42px);
          margin-bottom: 0;
        }

        .acad-course-controls {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }

        .acad-search-box {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 16px;
          border-radius: 999px;
          background: var(--up-surface);
          border: 1px solid var(--border);
          color: var(--muted);
          min-width: 230px;
        }

        .acad-search-box input {
          border: none;
          outline: none;
          background: transparent;
          color: var(--text);
          font-size: 14px;
          width: 100%;
        }

        .acad-count-pill {
          padding: 9px 16px;
          border-radius: 999px;
          background: var(--up-surface-soft);
          border: 1px solid var(--border);
          color: var(--brown);
          font-size: 13px;
          font-weight: 600;
        }

        .acad-cat-bar {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-bottom: 26px;
        }

        .acad-cat-pill {
          padding: 8px 18px;
          border-radius: 999px;
          border: 1px solid var(--border);
          background: var(--up-surface);
          color: var(--text);
          font-size: 13.5px;
          cursor: pointer;
          transition: all 0.25s ease;
        }

        .acad-cat-pill.active {
          background: var(--up-coffee-grad);
          color: #FFF8EF;
          border-color: transparent;
        }

        html[data-theme="dark"] .acad-cat-pill.active {
          background: var(--up-gold-grad);
          color: #1F140D;
        }

        .acad-course-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(305px, 1fr));
          gap: 24px;
        }

        .acad-course-card {
          display: flex;
          flex-direction: column;
        }

        .acad-course-img {
          position: relative;
          height: 215px;
          overflow: hidden;
          display: block;
          background: var(--champagne);
        }

        .acad-course-img img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          transition: transform 0.65s ease;
        }

        .acad-course-card:hover .acad-course-img img {
          transform: scale(1.06);
        }

        .acad-course-badge {
          position: absolute;
          top: 12px;
          left: 12px;
          padding: 5px 12px;
          border-radius: 999px;
          background: var(--up-surface-glass);
          border: 1px solid var(--border);
          color: var(--brown);
          font-size: 11px;
          font-weight: 600;
        }

        .acad-cert-badge {
          position: absolute;
          top: 12px;
          right: 12px;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 5px 11px;
          border-radius: 999px;
          background: var(--up-coffee-grad);
          color: #F4CE88;
          font-size: 11px;
          font-weight: 600;
        }

        .acad-course-body {
          padding: 20px;
          display: flex;
          flex-direction: column;
          flex: 1;
        }

        .acad-course-title-link {
          text-decoration: none;
        }

        .acad-course-body h3 {
          font-family: var(--font-serif);
          color: var(--brown);
          font-size: 22.5px;
          font-weight: 600;
          margin: 0 0 8px;
          line-height: 1.3;
        }

        .acad-course-desc {
          color: var(--muted);
          font-size: 14.5px;
          line-height: 1.65;
          margin: 0 0 12px;
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .acad-course-trainer {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          color: var(--muted);
          font-size: 14px;
          margin-bottom: 12px;
        }

        .acad-course-trainer svg {
          color: var(--primary);
        }

        .acad-course-trainer strong {
          color: var(--brown);
        }

        .acad-course-meta {
          margin-top: auto;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          padding: 12px 0;
          border-top: 1px solid var(--border);
          border-bottom: 1px solid var(--border);
          margin-bottom: 16px;
        }

        .acad-course-meta small {
          display: block;
          font-size: 11px;
          color: var(--muted);
          text-transform: uppercase;
          letter-spacing: 0.8px;
          margin-bottom: 3px;
        }

        .acad-course-meta strong {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          color: var(--brown);
          font-family: var(--font-serif);
          font-size: 17px;
        }

        .acad-course-actions {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .acad-enroll-btn {
          flex: 1;
          padding: 10px 18px;
          font-size: 13.5px;
        }

        .acad-details-btn {
          padding: 10px 16px;
          border-radius: 999px;
          border: 1px solid var(--border);
          color: var(--brown);
          font-size: 13.5px;
          font-weight: 600;
          text-decoration: none;
          transition: all 0.25s ease;
        }

        .acad-details-btn:hover {
          border-color: var(--gold);
          background: var(--champagne);
        }

        /* EXPERTS */
        .acad-experts-head {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 20px;
          margin-bottom: 34px;
        }

        .acad-experts-head .up-heading {
          font-size: clamp(28px, 3.4vw, 42px);
          margin-bottom: 0;
        }

        .acad-experts-sub {
          max-width: 410px;
        }

        .acad-experts-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
          gap: 22px;
        }

        .acad-expert-card {
          display: flex;
          flex-direction: column;
        }

        .acad-expert-media {
          height: 255px;
          background: var(--champagne);
          overflow: hidden;
          position: relative;
        }

        .acad-expert-media img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: top center;
          display: block;
          transition: transform 0.65s ease;
        }

        .acad-expert-card:hover .acad-expert-media img {
          transform: scale(1.06);
        }

        .acad-expert-fallback {
          width: 100%;
          height: 100%;
          place-items: center;
          background: var(--up-gold-grad);
          color: #FFFDF9;
          font-family: var(--font-serif);
          font-size: 54px;
        }

        .acad-expert-info {
          padding: 18px 20px 20px;
          display: flex;
          flex-direction: column;
          flex: 1;
        }

        .acad-expert-role {
          color: var(--primary);
          font-size: 11.5px;
          font-weight: 700;
          letter-spacing: 1px;
          text-transform: uppercase;
          margin-bottom: 5px;
        }

        .acad-expert-info h3 {
          font-family: var(--font-serif);
          color: var(--brown);
          font-size: 22px;
          margin: 0 0 6px;
        }

        .acad-expert-exp {
          color: var(--muted);
          font-size: 14px;
          font-weight: 600;
          margin: 0 0 8px;
        }

        .acad-expert-bio {
          color: var(--muted);
          font-size: 14px;
          line-height: 1.6;
          margin: 0 0 14px;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .acad-expert-btn {
          margin-top: auto;
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 0;
          border: none;
          background: transparent;
          color: var(--primary);
          font-size: 14.5px;
          font-weight: 700;
          cursor: pointer;
        }

        /* STUDIO VIDEOS */
        .acad-videos-head {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 20px;
          margin-bottom: 34px;
        }

        .acad-videos-head .up-heading {
          font-size: clamp(28px, 3.4vw, 42px);
          margin-bottom: 0;
        }

        .acad-videos-sub {
          max-width: 440px;
        }

        .acad-videos-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 24px;
        }

        @media (max-width: 1024px) {
          .acad-videos-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 640px) {
          .acad-videos-grid {
            grid-template-columns: 1fr;
          }
        }

        /* GALLERY */
        .acad-gallery-head {
          max-width: 620px;
          margin: 0 auto 36px;
          text-align: center;
        }

        .acad-gallery-head .up-heading {
          font-size: clamp(28px, 3.4vw, 42px);
        }

        .acad-gallery-grid {
          display: grid;
          grid-template-columns: 1.3fr 1fr 1fr;
          gap: 20px;
        }

        .acad-gallery-item {
          position: relative;
          height: 310px;
          border-radius: 20px;
          overflow: hidden;
          border: 1px solid var(--border);
          box-shadow: var(--up-card-shadow);
        }

        .acad-gallery-item img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          transition: transform 0.7s ease;
        }

        .acad-gallery-item:hover img {
          transform: scale(1.06);
        }

        .acad-gallery-item span {
          position: absolute;
          left: 16px;
          bottom: 16px;
          padding: 7px 14px;
          border-radius: 999px;
          background: rgba(43, 23, 13, 0.78);
          color: #FFF8EF;
          font-size: 12px;
          font-weight: 600;
          backdrop-filter: blur(6px);
        }

        /* STATES & MODAL */
        .acad-state {
          text-align: center;
          padding: 50px 24px;
          background: var(--up-surface);
          border: 1px solid var(--border);
          border-radius: 20px;
          color: var(--muted);
        }

        .acad-state svg {
          color: var(--gold);
          margin-bottom: 10px;
        }

        .acad-state h3 {
          font-family: var(--font-serif);
          color: var(--brown);
          margin: 0 0 8px;
        }

        .acad-state p {
          margin: 0 0 18px;
        }

        .acad-spinner {
          width: 34px;
          height: 34px;
          margin: 0 auto 12px;
          border: 2px solid var(--border);
          border-top-color: var(--primary);
          border-radius: 50%;
          animation: acadSpin 0.8s linear infinite;
        }

        @keyframes acadSpin {
          to { transform: rotate(360deg); }
        }

        .acad-modal {
          position: relative;
          max-width: 520px;
          padding: 28px;
          background: var(--up-surface);
          border-color: var(--border);
          color: var(--text);
        }

        .acad-modal-close {
          position: absolute;
          top: 16px;
          right: 16px;
          width: 34px;
          height: 34px;
          border-radius: 50%;
          border: 1px solid var(--border);
          background: var(--up-surface-soft);
          color: var(--brown);
          display: grid;
          place-items: center;
          cursor: pointer;
        }

        .acad-modal-header {
          display: flex;
          align-items: center;
          gap: 16px;
          margin-bottom: 18px;
        }

        .acad-modal-avatar {
          width: 78px;
          height: 78px;
          border-radius: 50%;
          overflow: hidden;
          border: 3px solid var(--gold);
          background: var(--up-gold-grad);
          color: #FFFDF9;
          display: grid;
          place-items: center;
          font-family: var(--font-serif);
          font-size: 28px;
          flex-shrink: 0;
        }

        .acad-modal-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .acad-modal-header h3 {
          font-family: var(--font-serif);
          color: var(--brown);
          font-size: 24px;
          margin: 4px 0;
        }

        .acad-modal-role {
          color: var(--muted);
          font-size: 13.5px;
          margin: 0;
        }

        .acad-modal-stats {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
          margin-bottom: 16px;
        }

        .acad-modal-stat {
          padding: 12px 14px;
          border-radius: 12px;
          background: var(--up-surface-soft);
          border: 1px solid var(--border);
        }

        .acad-modal-stat span {
          display: block;
          font-size: 11px;
          color: var(--muted);
          text-transform: uppercase;
        }

        .acad-modal-stat strong {
          color: var(--brown);
          font-size: 14.5px;
        }

        .acad-modal-bio {
          color: var(--muted);
          font-size: 14px;
          line-height: 1.7;
          margin: 0 0 16px;
        }

        .acad-modal-skills {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 20px;
        }

        .acad-modal-skills span {
          padding: 6px 12px;
          border-radius: 999px;
          background: var(--up-surface-soft);
          border: 1px solid var(--border);
          color: var(--brown);
          font-size: 12px;
        }

        @media (max-width: 960px) {
          .acad-hero-grid,
          .acad-phil-grid,
          .acad-gallery-grid {
            grid-template-columns: 1fr;
          }

          .acad-hero-frame {
            height: 350px;
          }

          .acad-hero-floating {
            left: 12px;
          }

          .acad-phil-image {
            height: 340px;
          }
        }

        @media (max-width: 560px) {
          .acad-search-box {
            min-width: 100%;
          }

          .acad-course-grid,
          .acad-experts-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </main>
  );
}
