import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Crown,
  Flower2,
  Palette,
  Play,
  RotateCcw,
  Scissors,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { AllCourse } from "../../services/AdminService";
import EloraVideoPlayer from "../Common/EloraVideoPlayer";
import "../../styles/academy-courses.css";

const COURSE_FILTER_TABS = [
  { key: "All Courses", label: "All Courses", icon: Sparkles },
  { key: "Hair", label: "Hair", icon: Scissors },
  { key: "Makeup", label: "Makeup", icon: Palette },
  { key: "Skin Care", label: "Skin Care", icon: Flower2 },
  { key: "Nails", label: "Nails", icon: Sparkles },
  { key: "Bridal", label: "Bridal", icon: Crown },
];

const FALLBACK_COURSE_IMAGES = [
  "/images/haircare.jpg",
  "/images/makartistry.jpg",
  "/images/facecare.jpg",
  "/images/bridalmakeup.jpg",
];

const COURSE_VIDEOS = [
  {
    src: "/videos/videoo.mp4",
    poster: "/images/courseabout.jpg",
    badge: "Academy Tour",
    title: "Inside Elora Beauty Academy",
    subtitle:
      "Preview hands-on classroom training and live studio mentorship.",
  },
  {
    src: "/videos/makeup.mp4",
    poster: "/images/makartistry.jpg",
    badge: "Makeup Artistry",
    title: "Bridal & Editorial Makeup Studio",
    subtitle: "Learn live contouring, eyeshadow blending, and bridal finishes.",
  },
  {
    src: "/videos/facemask.mp4",
    poster: "/images/facecare.jpg",
    badge: "Skin & Facial Care",
    title: "Clinical Skincare & Facial Rituals",
    subtitle: "Practical skin prep and aesthetician care protocols.",
  },
];

function getCatLabel(cat) {
  if (!cat) return "";
  return typeof cat === "object" ? cat.categoryName || "" : String(cat);
}

function matchesCourseCategory(course, filterKey) {
  if (!filterKey || filterKey === "All Courses") return true;
  const key = filterKey.toLowerCase();
  const cat = getCatLabel(course?.category).toLowerCase();
  const title = (course?.courseName || "").toLowerCase();
  const desc = (course?.description || "").toLowerCase();

  if (key === "skin care") {
    return (
      cat.includes("skin") ||
      cat.includes("facial") ||
      title.includes("skin") ||
      title.includes("facial")
    );
  }
  if (key === "nails") {
    return (
      cat.includes("nail") ||
      title.includes("nail") ||
      desc.includes("manicure") ||
      desc.includes("pedicure")
    );
  }
  if (key === "hair") return cat.includes("hair") || title.includes("hair");
  if (key === "makeup") return cat.includes("makeup") || title.includes("makeup");
  if (key === "bridal") return cat.includes("bridal") || title.includes("bridal");
  return cat === key || title.includes(key);
}

function pickCourseVideo(course) {
  const text = `${getCatLabel(course?.category)} ${
    course?.courseName || ""
  }`.toLowerCase();
  if (text.includes("skin") || text.includes("facial")) return COURSE_VIDEOS[2];
  if (text.includes("makeup") || text.includes("bridal"))
    return COURSE_VIDEOS[1];
  return COURSE_VIDEOS[0];
}

export default function AcademyCourses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [activeFilter, setActiveFilter] = useState("All Courses");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeVideo, setActiveVideo] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const fetchCourses = useCallback(async ({ showSpinner = false } = {}) => {
    try {
      if (showSpinner) setLoading(true);
      setLoadError("");

      const res = await AllCourse({});
      if (res?.data?.status === true || res?.data?.success === true) {
        const list = Array.isArray(res.data.data)
          ? res.data.data.filter((c) => c?.isDelete !== true)
          : [];
        setCourses(list);
      } else {
        setCourses([]);
        setLoadError("Unable to load courses from the server.");
      }
    } catch (err) {
      console.error("AcademyCourses fetch error:", err);
      setCourses([]);
      setLoadError("Unable to reach the course catalog right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    Promise.resolve().then(() => {
      if (mounted) fetchCourses();
    });
    return () => {
      mounted = false;
    };
  }, [fetchCourses]);

  useEffect(() => {
    if (!activeVideo) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setActiveVideo(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [activeVideo]);

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return courses.filter((course) => {
      const catOk = matchesCourseCategory(course, activeFilter);
      const searchOk =
        !q ||
        (course.courseName || "").toLowerCase().includes(q) ||
        (course.description || "").toLowerCase().includes(q) ||
        getCatLabel(course.category).toLowerCase().includes(q);
      return catOk && searchOk;
    });
  }, [courses, activeFilter, searchQuery]);

  return (
    <main className="elora-courses-page">
      {/* ====================================================================
          1. HERO SECTION — OUR COURSES
         ==================================================================== */}
      <section className="ac-hero">
        <div className="ac-hero-backdrop" aria-hidden="true">
          <div className="ac-hero-glow" />
          <svg
            className="ac-hero-curves"
            viewBox="0 0 1440 380"
            preserveAspectRatio="none"
            fill="none"
          >
            <path
              d="M-40 295 C 320 190, 820 385, 1480 165"
              stroke="url(#acGoldCurve)"
              strokeWidth="1.5"
              opacity="0.72"
            />
            <path
              d="M120 365 C 540 265, 980 390, 1490 230"
              stroke="url(#acGoldCurve)"
              strokeWidth="1.1"
              opacity="0.52"
            />
            <defs>
              <linearGradient id="acGoldCurve" x1="0" y1="0" x2="1440" y2="0">
                <stop offset="0%" stopColor="#C9954E" stopOpacity="0.18" />
                <stop offset="50%" stopColor="#E7BC78" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#C9954E" stopOpacity="0.28" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        <span className="ac-petal ac-petal-1" aria-hidden="true" />
        <span className="ac-petal ac-petal-2" aria-hidden="true" />
        <span className="ac-petal ac-petal-3" aria-hidden="true" />

        <div className="up-container ac-hero-grid">
          <div>
            <Link to="/beauty" className="ac-back-pill">
              <ArrowLeft size={14} />
              <span>Back to Academy</span>
            </Link>

            <div className="ac-eyebrow">
              <span className="ac-eyebrow-line" />
              <span>LEARN · PRACTICE · GROW</span>
              <span className="ac-eyebrow-line" />
            </div>

            <h1 className="ac-hero-title">
              Our <em>Courses</em>
            </h1>

            <p className="ac-hero-copy">
              Discover our professional beauty courses designed to turn your
              passion into a successful career.
            </p>

            <div className="ac-hero-actions">
              <button
                type="button"
                className="ac-shimmer-btn"
                onClick={() =>
                  document
                    .getElementById("courses-catalog")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
              >
                <span>Explore Courses</span>
                <ArrowRight size={15} />
              </button>

              <button
                type="button"
                className="ac-watch-btn"
                onClick={() => setActiveVideo(COURSE_VIDEOS[0])}
              >
                <span className="ac-watch-dot" aria-hidden="true">
                  <Play size={11} fill="currentColor" />
                </span>
                <span>Watch Video</span>
              </button>
            </div>
          </div>

          <div className="ac-hero-visual">
            <div className="ac-portrait-wrap">
              <img
                src="/images/imghome1.jpg"
                alt="Elora Beauty Academy luxury beauty portrait"
              />
            </div>

            <svg
              className="ac-hero-floral"
              viewBox="0 0 130 170"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M112 155 C94 106, 86 64, 98 14"
                stroke="#C9954E"
                strokeWidth="1.4"
              />
              <path
                d="M95 58 C74 42, 62 56, 76 72 C84 70, 92 64, 95 58 Z"
                fill="#D6A04B"
                fillOpacity="0.28"
              />
              <path
                d="M93 96 C66 84, 54 104, 72 118 C82 114, 90 105, 93 96 Z"
                fill="#F0C987"
                fillOpacity="0.34"
              />
              <circle cx="80" cy="116" r="14" fill="#F4CF8E" fillOpacity="0.36" />
              <circle cx="80" cy="116" r="5" fill="#D6A04B" fillOpacity="0.7" />
            </svg>
          </div>
        </div>
      </section>

      {/* ====================================================================
          2. SEARCH & CATEGORY FILTERS + 4-COLUMN COURSES GRID
         ==================================================================== */}
      <section className="ac-catalog-section" id="courses-catalog">
        <div className="up-container">
          <div className="ac-toolbar-card">
            <div
              className="ac-filter-pills"
              role="tablist"
              aria-label="Filter courses by category"
            >
              {COURSE_FILTER_TABS.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={activeFilter === key}
                  className={`ac-filter-pill ${
                    activeFilter === key ? "active" : ""
                  }`}
                  onClick={() => setActiveFilter(key)}
                >
                  <Icon size={14} />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            <div className="ac-search-box">
              <input
                type="text"
                placeholder="Search courses..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search beauty courses"
              />
              {searchQuery ? (
                <button
                  type="button"
                  className="ac-clear-search"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                >
                  <X size={15} />
                </button>
              ) : (
                <Search size={16} />
              )}
            </div>
          </div>

          {!loading && !loadError && (
            <div className="ac-results-meta">
              <span>
                Showing {filteredCourses.length} of {courses.length}{" "}
                {courses.length === 1 ? "course" : "courses"}
              </span>
            </div>
          )}

          {loading ? (
            <div className="ac-courses-grid" aria-label="Loading courses">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div key={idx} className="ac-skeleton-card">
                  <div className="ac-skeleton-img" />
                  <div className="ac-skeleton-body">
                    <div className="ac-skeleton-line wide" />
                    <div className="ac-skeleton-line" />
                    <div className="ac-skeleton-line short" />
                  </div>
                </div>
              ))}
            </div>
          ) : loadError ? (
            <div className="ac-state-panel">
              <Sparkles size={28} />
              <h3>Unable to Load Courses</h3>
              <p>{loadError}</p>
              <button
                type="button"
                className="ac-shimmer-btn"
                onClick={() => fetchCourses({ showSpinner: true })}
              >
                <RotateCcw size={14} />
                <span>Retry</span>
              </button>
            </div>
          ) : courses.length === 0 ? (
            <div className="ac-state-panel">
              <Sparkles size={28} />
              <h3>No Courses Published Yet</h3>
              <p>Academy courses will appear here once added to the database.</p>
            </div>
          ) : filteredCourses.length === 0 ? (
            <div className="ac-state-panel">
              <Sparkles size={28} />
              <h3>No Matching Courses Found</h3>
              <p>
                No courses matched{" "}
                {searchQuery ? `"${searchQuery}"` : activeFilter}. Try another
                keyword or reset filters.
              </p>
              <button
                type="button"
                className="ac-shimmer-btn"
                onClick={() => {
                  setSearchQuery("");
                  setActiveFilter("All Courses");
                }}
              >
                <RotateCcw size={14} />
                <span>Reset Search &amp; Filters</span>
              </button>
            </div>
          ) : (
            <div
              className="ac-courses-grid"
              key={`${activeFilter}-${searchQuery}`}
            >
              {filteredCourses.map((course, idx) => {
                const catLabel = getCatLabel(course.category);
                return (
                  <article
                    key={course._id || idx}
                    className="ac-course-card"
                    style={{ animationDelay: `${(idx % 8) * 50}ms` }}
                  >
                    <div className="ac-course-thumb">
                      <Link
                        to={`/coursedetails/${course._id}`}
                        className="ac-thumb-link"
                      >
                        <img
                          src={
                            course.image ||
                            FALLBACK_COURSE_IMAGES[
                              idx % FALLBACK_COURSE_IMAGES.length
                            ]
                          }
                          alt={course.courseName}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src =
                              FALLBACK_COURSE_IMAGES[
                                idx % FALLBACK_COURSE_IMAGES.length
                              ];
                          }}
                        />
                      </Link>

                      {catLabel && (
                        <span className="ac-course-cat-pill">{catLabel}</span>
                      )}

                      <button
                        type="button"
                        className="ac-card-play-btn"
                        onClick={() => setActiveVideo(pickCourseVideo(course))}
                        aria-label={`Watch studio preview for ${course.courseName}`}
                        title="Watch Studio Preview"
                      >
                        <Play size={13} fill="currentColor" />
                      </button>
                    </div>

                    <div className="ac-course-body">
                      <Link
                        to={`/coursedetails/${course._id}`}
                        className="ac-course-title-link"
                      >
                        <h3>{course.courseName}</h3>
                      </Link>

                      <p className="ac-course-desc">
                        {course.description ||
                          "Hands-on professional beauty certification at Elora Academy."}
                      </p>

                      <div className="ac-course-meta">
                        <span className="ac-course-duration">
                          <Clock size={13} />
                          {course.duration || "Flexible"}
                        </span>

                        {course.fee != null && course.fee !== "" && (
                          <strong className="ac-course-fee">
                            ₹{Number(course.fee).toLocaleString("en-IN")}
                          </strong>
                        )}
                      </div>

                      <Link
                        to={`/enrollstudent/${course._id}`}
                        className="ac-card-enroll-btn"
                      >
                        <span>Enroll Now</span>
                        <ArrowRight size={14} />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ====================================================================
          3. BOTTOM JOIN OUR ACADEMY BANNER
         ==================================================================== */}
      <section className="ac-cta-section">
        <div className="up-container">
          <div className="ac-cta-banner">
            <div className="ac-cta-copy">
              <div className="ac-cta-kicker">
                <span>JOIN OUR ACADEMY</span>
              </div>
              <h2>Be a Part of Our Beauty Academy</h2>
              <p>Learn. Practice. Grow.</p>

              <div className="ac-cta-btns">
                <Link
                  to={
                    courses[0]?._id
                      ? `/enrollstudent/${courses[0]._id}`
                      : "/beauty"
                  }
                  className="ac-cta-enroll"
                >
                  <span>Enroll Now</span>
                  <ArrowRight size={15} />
                </Link>

                <Link to="/beauty" className="ac-cta-back">
                  <ArrowLeft size={14} />
                  <span>Back to Academy</span>
                </Link>
              </div>
            </div>

            <div className="ac-cta-visual">
              <img
                src="/images/galll3.jpg"
                alt="Elora Beauty Academy certified students"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>

      {/* STUDIO VIDEO MODAL */}
      {activeVideo && (
        <div
          className="ac-video-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={activeVideo.title}
          onClick={() => setActiveVideo(null)}
        >
          <div
            className="ac-video-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="ac-video-close"
              onClick={() => setActiveVideo(null)}
              aria-label="Close video preview"
            >
              <X size={18} />
            </button>

            <EloraVideoPlayer
              key={activeVideo.src}
              src={activeVideo.src}
              poster={activeVideo.poster}
              badge={activeVideo.badge}
              title={activeVideo.title}
              subtitle={activeVideo.subtitle}
              aspectRatio="16 / 9"
              loop
            />
          </div>
        </div>
      )}
    </main>
  );
}
