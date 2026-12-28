import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { toast } from "react-toastify";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Clock,
  Crown,
  Hand,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { AllCourse, GetAllInstructors } from "../../services/AdminService";
import EloraVideoPlayer from "../Common/EloraVideoPlayer";

gsap.registerPlugin(ScrollTrigger);

const academyVideos = [
  {
    src: "/videos/videoo.mp4",
    poster: "/images/courseabout.jpg",
    badge: "Academy Tour",
    label: "Inside Elora Academy",
    title: "Watch Our Academy Video",
    subtitle:
      "Step inside Elora Beauty Academy for hands-on training and live studio mentorship.",
  },
  {
    src: "/videos/makeup.mp4",
    poster: "/images/makartistry.jpg",
    badge: "Makeup Artistry",
    label: "Bridal Makeup Studio",
    title: "Bridal & Editorial Makeup Techniques",
    subtitle:
      "Preview live blending, contouring, and luxury bridal artistry sessions.",
  },
  {
    src: "/videos/facemask.mp4",
    poster: "/images/facecare.jpg",
    badge: "Skin & Facial Care",
    label: "Skincare Rituals",
    title: "Clinical Skincare & Facial Rituals",
    subtitle:
      "Step-by-step skin prep and aesthetician hygiene taught by our experts.",
  },
];

const academyFeatures = [
  {
    icon: Crown,
    title: "Expert Trainers",
    desc: "Mentorship from certified studio educators.",
  },
  {
    icon: Hand,
    title: "Hands-on Practice",
    desc: "Live model training with salon equipment.",
  },
  {
    icon: Briefcase,
    title: "Career Support",
    desc: "Portfolio prep and placement guidance.",
  },
];

const ALL_COURSE_FILTERS = [
  "All Courses",
  "Hair",
  "Makeup",
  "Skin Care",
  "Nails",
  "Bridal",
];

function matchesCourseFilter(course, filter, getCatLabel) {
  if (!filter || filter === "All Courses") return true;
  const key = filter.toLowerCase();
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
  if (key === "hair") {
    return cat.includes("hair") || title.includes("hair");
  }
  if (key === "makeup") {
    return cat.includes("makeup") || title.includes("makeup");
  }
  if (key === "bridal") {
    return cat.includes("bridal") || title.includes("bridal");
  }
  return cat === key || title.includes(key);
}

export default function BeautyAcademy() {
  const pageRef = useRef(null);
  const courseTouchStartX = useRef(null);

  const [courses, setCourses] = useState([]);
  const [experts, setExperts] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [coursesError, setCoursesError] = useState(false);
  const [loadingExperts, setLoadingExperts] = useState(true);

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [showAllCourses] = useState(() =>
    typeof window !== "undefined" && window.location.hash === "#all-courses"
  );
  const [allCoursesSearch, setAllCoursesSearch] = useState("");
  const [allCoursesFilter, setAllCoursesFilter] = useState("All Courses");

  const [activeExpert, setActiveExpert] = useState(null);
  const [activeVideoIdx, setActiveVideoIdx] = useState(0);
  const [showPhilosophy, setShowPhilosophy] = useState(false);

  // Horizontal Courses Carousel state
  const [courseIndex, setCourseIndex] = useState(0);
  const [coursesPerView, setCoursesPerView] = useState(() => {
    if (typeof window === "undefined") return 4;
    if (window.innerWidth < 640) return 1;
    if (window.innerWidth < 980) return 2;
    if (window.innerWidth < 1260) return 3;
    return 4;
  });

  useEffect(() => {
    const onResize = () => {
      const w = window.innerWidth;
      setCoursesPerView(w < 640 ? 1 : w < 980 ? 2 : w < 1260 ? 3 : 4);
    };
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const getArray = (response) => {
    const data = response?.data?.data;
    if (Array.isArray(data)) return data;
    if (Array.isArray(response?.data)) return response.data;
    return [];
  };

  const fetchCourses = useCallback(async () => {
    try {
      setLoadingCourses(true);
      setCoursesError(false);
      const res = await AllCourse({});
      if (res.data?.status === true || res.data?.success === true) {
        setCourses(getArray(res).filter((c) => c.isDelete !== true));
      } else {
        setCourses([]);
        setCoursesError(true);
      }
    } catch (error) {
      console.log("Course Error:", error);
      setCoursesError(true);
      toast.error("Unable to load courses");
    } finally {
      setLoadingCourses(false);
    }
  }, []);

  const fetchExperts = useCallback(async () => {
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
  }, []);

  useEffect(() => {
    fetchCourses();
    fetchExperts();
  }, [fetchCourses, fetchExperts]);

  useEffect(() => {
    const hash = window.location.hash;
    if (hash) {
      const timer = setTimeout(() => {
        document.querySelector(hash)?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 280);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, []);

  // GSAP hero entrance, gentle floating & subtle scroll parallax
  useEffect(() => {
    const root = pageRef.current;
    if (!root) return undefined;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (prefersReduced) return undefined;

    const ctx = gsap.context(() => {
      gsap.from(".acad-hero-anim", {
        y: 26,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });

      gsap.from(".acad-hero-portrait", {
        scale: 0.95,
        opacity: 0,
        duration: 1.05,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });

      gsap.to(".acad-petal-drift", {
        y: -12,
        rotation: 6,
        duration: 3.4,
        repeat: -1,
        yoyo: true,
        stagger: 0.5,
        ease: "sine.inOut",
      });

      gsap.to(".acad-hero-parallax", {
        y: 26,
        ease: "none",
        scrollTrigger: {
          trigger: ".acad-editorial-hero",
          start: "top top",
          end: "bottom top",
          scrub: 0.8,
        },
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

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

  const directoryFilterTabs = useMemo(() => {
    const extras = courses
      .map((c) => getCategoryLabel(c.category))
      .filter(
        (cat) =>
          cat &&
          !ALL_COURSE_FILTERS.some(
            (base) => base.toLowerCase() === cat.toLowerCase()
          )
      );
    return [...ALL_COURSE_FILTERS, ...new Set(extras)];
  }, [courses]);

  const directoryCourses = useMemo(() => {
    const q = allCoursesSearch.trim().toLowerCase();
    return courses.filter((course) => {
      const matchesCat = matchesCourseFilter(
        course,
        allCoursesFilter,
        getCategoryLabel
      );
      const matchesQuery =
        !q ||
        (course.courseName || "").toLowerCase().includes(q) ||
        (course.description || "").toLowerCase().includes(q) ||
        getCategoryLabel(course.category).toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [courses, allCoursesSearch, allCoursesFilter]);

  // IntersectionObserver + fast-scroll sweep so sections never stay blank when scrolling fast
  useEffect(() => {
    const root = pageRef.current;
    if (!root) return undefined;

    const nodes = Array.from(root.querySelectorAll(".acad-reveal"));
    if (!nodes.length) return undefined;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    if (prefersReduced || typeof IntersectionObserver === "undefined") {
      nodes.forEach((el) => el.classList.add("is-visible"));
      return undefined;
    }

    const revealInOrAboveView = () => {
      const limit = window.innerHeight + 180;
      nodes.forEach((el) => {
        if (!el.classList.contains("is-visible")) {
          if (el.getBoundingClientRect().top <= limit) {
            el.classList.add("is-visible");
          }
        }
      });
    };

    revealInOrAboveView();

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

    nodes.forEach((el) => observer.observe(el));
    window.addEventListener("scroll", revealInOrAboveView, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", revealInOrAboveView);
    };
  }, [filteredCourses.length, experts.length, showPhilosophy]);

  const maxCourseIndex = Math.max(0, filteredCourses.length - coursesPerView);
  const safeCourseIndex = Math.min(courseIndex, maxCourseIndex);

  const handlePrevCourse = () => {
    if (maxCourseIndex <= 0) return;
    setCourseIndex((prev) => (prev <= 0 ? maxCourseIndex : prev - 1));
  };

  const handleNextCourse = () => {
    if (maxCourseIndex <= 0) return;
    setCourseIndex((prev) => (prev >= maxCourseIndex ? 0 : prev + 1));
  };

  const handleCourseTouchStart = (e) => {
    courseTouchStartX.current = e.touches[0].clientX;
  };

  const handleCourseTouchEnd = (e) => {
    if (courseTouchStartX.current === null) return;
    const diff = courseTouchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 42) {
      if (diff > 0) handleNextCourse();
      else handlePrevCourse();
    }
    courseTouchStartX.current = null;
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

  const handleBackToFeatured = () => {
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}#courses`
    );
    document.getElementById("courses")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const fallbackCourseImages = [
    "/images/haircare.jpg",
    "/images/makartistry.jpg",
    "/images/facecare.jpg",
    "/images/bridalmakeup.jpg",
  ];

  const activeVideo = academyVideos[activeVideoIdx] || academyVideos[0];
  const visibleExperts = experts;

  return (
    <main className="elora-academy-page" ref={pageRef}>
      {/* ====================================================================
          1. SPLIT HERO + INTEGRATED HORIZONTAL COURSES CAROUSEL
         ==================================================================== */}
      <section className="acad-editorial-hero" id="academy-home">
        {/* Background Light-to-Dark Editorial Sweep & Curved Gold Wave */}
        <div className="acad-hero-backdrop" aria-hidden="true">
          <div className="acad-hero-dark-sweep" />
          <svg
            className="acad-hero-gold-curves"
            viewBox="0 0 1440 520"
            preserveAspectRatio="none"
            fill="none"
          >
            <path
              d="M0 320 C 320 210, 680 390, 1440 175"
              stroke="url(#acadGoldGrad)"
              strokeWidth="1.6"
              opacity="0.7"
            />
            <path
              d="M-60 440 C 380 310, 880 480, 1480 280"
              stroke="url(#acadGoldGrad)"
              strokeWidth="1.2"
              opacity="0.55"
            />
            <defs>
              <linearGradient id="acadGoldGrad" x1="0" y1="0" x2="1440" y2="0">
                <stop offset="0%" stopColor="#C9954E" stopOpacity="0.2" />
                <stop offset="50%" stopColor="#E6BA74" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#C9954E" stopOpacity="0.3" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        {/* Floating Subtle Petals */}
        <span
          className="acad-petal acad-petal-1 acad-petal-drift"
          aria-hidden="true"
        />
        <span
          className="acad-petal acad-petal-2 acad-petal-drift"
          aria-hidden="true"
        />
        <span
          className="acad-petal acad-petal-3 acad-petal-drift"
          aria-hidden="true"
        />

        <div className="up-container acad-hero-stage">
          {/* LEFT HERO COPY */}
          <div className="acad-hero-left">
            <div className="acad-eyebrow-row acad-hero-anim">
              <span className="acad-line" />
              <span>LEARN · PRACTICE · GLOW</span>
              <span className="acad-line" />
            </div>

            <h1 className="acad-hero-heading acad-hero-anim">
              Beauty Academy
              <span className="acad-hero-script">at Elora</span>
            </h1>

            <p className="acad-hero-copy acad-hero-anim">
              Turn your passion into a profession with expert-led courses,
              hands-on training and international beauty techniques.
            </p>

            <div className="acad-hero-cta-row acad-hero-anim">
              <Link
                to="/courses"
                className="acad-btn-gold-shimmer"
              >
                <span>Courses</span>
                <ArrowRight size={15} />
              </Link>

              <Link
                to="/trainers"
                className="acad-btn-showcase-pill"
              >
                <span>Expert Trainers</span>
                <ArrowRight size={14} />
              </Link>

              <Link
                to="/student-showcase"
                className="acad-btn-showcase-pill"
              >
                <Sparkles size={14} />
                <span>Student Showcase</span>
              </Link>

              <button
                type="button"
                className="acad-btn-watch-video"
                onClick={() => goToSection("academy-videos")}
              >
                <span className="acad-watch-play-dot" aria-hidden="true">
                  <Play size={11} fill="currentColor" />
                </span>
                <span>Watch Video</span>
              </button>
            </div>
          </div>

          {/* CENTER/RIGHT PORTRAIT & DREAM · LEARN · EXCEL */}
          <div className="acad-hero-center-right">
            <div className="acad-hero-halo" aria-hidden="true" />
            <div className="acad-hero-portrait acad-hero-parallax">
              <img
                src="/images/imghome1.jpg"
                alt="Elora Beauty Academy luxury beauty model portrait"
              />
            </div>

            <div className="acad-dream-callout acad-hero-anim">
              <span className="acad-dream-script">Dream · Learn · Excel</span>
              <svg
                width="210"
                height="14"
                viewBox="0 0 210 14"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M2 10 Q105 1 208 8"
                  stroke="#D5A45C"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* ================================================================
            2. HORIZONTAL COURSES CAROUSEL (LIVE BACKEND)
           ================================================================ */}
        <div className="up-container acad-courses-band" id="courses">
          <div className="acad-courses-layout">
            {/* LEFT INTRO COLUMN */}
            <div className="acad-courses-intro acad-reveal">
              <div className="acad-courses-title-wrap">
                <h2>Our Courses</h2>
                <span className="acad-short-rule" aria-hidden="true" />
              </div>

              <p>
                Choose from our industry-focused beauty courses, designed for
                real skills and real careers.
              </p>

              {/* Compact Search + Category Filter (preserves live filtering) */}
              <div className="acad-filter-compact">
                <div className="acad-search-mini">
                  <Search size={14} />
                  <input
                    type="search"
                    placeholder="Search courses..."
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setCourseIndex(0);
                    }}
                    aria-label="Search academy courses"
                  />
                </div>

                {categories.length > 2 && (
                  <div className="acad-cat-mini-row">
                    {categories.slice(0, 4).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        className={`acad-cat-mini ${
                          selectedCategory === cat ? "active" : ""
                        }`}
                        onClick={() => {
                          setSelectedCategory(cat);
                          setCourseIndex(0);
                        }}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <Link
                to="/courses"
                className="acad-view-courses-pill"
              >
                <span>View All Courses ({courses.length})</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            {/* RIGHT CAROUSEL TRACK */}
            <div className="acad-courses-carousel-col">
              {loadingCourses ? (
                <div className="acad-state">
                  <div className="acad-spinner" />
                  <p>Loading beauty courses...</p>
                </div>
              ) : filteredCourses.length === 0 ? (
                <div className="acad-state">
                  <Sparkles size={24} />
                  <h3>No Matching Courses Found</h3>
                  <p>Reset your search or category to view all programs.</p>
                  <button
                    type="button"
                    className="acad-btn-gold-shimmer"
                    onClick={() => {
                      setSearch("");
                      setSelectedCategory("All");
                    }}
                  >
                    <span>Show All Courses</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              ) : (
                <>
                  <div className="acad-carousel-shell">
                    {filteredCourses.length > coursesPerView && (
                      <button
                        type="button"
                        className="acad-carousel-arrow acad-arrow-prev"
                        onClick={handlePrevCourse}
                        aria-label="Previous courses"
                      >
                        <ChevronLeft size={19} />
                      </button>
                    )}

                    <div
                      className="acad-carousel-viewport"
                      onTouchStart={handleCourseTouchStart}
                      onTouchEnd={handleCourseTouchEnd}
                    >
                      <div
                        className="acad-carousel-track"
                        style={{
                          "--acad-per-view": coursesPerView,
                          transform: `translate3d(calc(-${safeCourseIndex} * (100% / var(--acad-per-view))), 0, 0)`,
                        }}
                      >
                        {filteredCourses.map((course, index) => {
                          const catLabel = getCategoryLabel(course.category);
                          return (
                            <div
                              key={course._id || index}
                              className="acad-carousel-slide"
                            >
                              <article
                                className="acad-course-card acad-reveal"
                                style={{
                                  transitionDelay: `${(index % 4) * 70}ms`,
                                }}
                              >
                                <div className="acad-course-thumb">
                                  <Link
                                    to={`/coursedetails/${course._id}`}
                                    className="acad-course-img-link"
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
                                  </Link>

                                  {catLabel && (
                                    <span className="acad-course-cat-tag">
                                      {catLabel}
                                    </span>
                                  )}

                                  <button
                                    type="button"
                                    className="acad-course-play-badge"
                                    onClick={() => {
                                      setActiveVideoIdx(
                                        index % academyVideos.length
                                      );
                                      goToSection("academy-videos");
                                    }}
                                    aria-label={`Watch preview for ${course.courseName}`}
                                    title="Watch Studio Preview"
                                  >
                                    <Play size={13} fill="currentColor" />
                                  </button>
                                </div>

                                <div className="acad-course-card-body">
                                  <Link
                                    to={`/coursedetails/${course._id}`}
                                    className="acad-course-name-link"
                                  >
                                    <h3>{course.courseName}</h3>
                                  </Link>

                                  <p className="acad-course-summary">
                                    {course.description ||
                                      "Professional hands-on training crafted by Elora experts."}
                                  </p>

                                  <div className="acad-course-footer">
                                    <div className="acad-course-stats">
                                      {course.duration && (
                                        <span className="acad-course-dur">
                                          <Clock size={12} />
                                          {course.duration}
                                        </span>
                                      )}
                                      {course.fee != null &&
                                        course.fee !== "" && (
                                          <strong className="acad-course-price">
                                            ₹
                                            {Number(course.fee).toLocaleString(
                                              "en-IN"
                                            )}
                                          </strong>
                                        )}
                                    </div>

                                    <Link
                                      to={`/enrollstudent/${course._id}`}
                                      className="acad-enroll-pill"
                                    >
                                      <span>Enroll Now</span>
                                      <ArrowRight size={13} />
                                    </Link>
                                  </div>
                                </div>
                              </article>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {filteredCourses.length > coursesPerView && (
                      <button
                        type="button"
                        className="acad-carousel-arrow acad-arrow-next"
                        onClick={handleNextCourse}
                        aria-label="Next courses"
                      >
                        <ChevronRight size={19} />
                      </button>
                    )}
                  </div>

                  {maxCourseIndex > 0 && (
                    <div
                      className="acad-carousel-dots"
                      role="tablist"
                      aria-label="Courses carousel pagination"
                    >
                      {Array.from({ length: maxCourseIndex + 1 }).map(
                        (_, idx) => (
                          <button
                            key={idx}
                            type="button"
                            role="tab"
                            aria-selected={idx === safeCourseIndex}
                            aria-label={`Courses page ${idx + 1}`}
                            className={`acad-carousel-dot ${
                              idx === safeCourseIndex ? "active" : ""
                            }`}
                            onClick={() => setCourseIndex(idx)}
                          />
                        )
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          2B. COMPLETE VIEW ALL COURSES DIRECTORY SECTION (ALL LIVE COURSES)
         ==================================================================== */}
      {showAllCourses && (
        <section className="acad-all-courses-section" id="all-courses">
          <div className="up-container">
            <div className="acad-all-header">
              <div>
                <div className="acad-eyebrow-row">
                  <span className="acad-line" />
                  <span>Complete Course Catalog</span>
                  <span className="acad-line" />
                </div>
                <h2>
                  All Beauty Academy <em>Courses</em>
                </h2>
                <p>
                  {loadingCourses
                    ? "Loading complete beauty academy curriculum..."
                    : coursesError
                      ? "Unable to fetch courses from the server."
                      : `Showing ${directoryCourses.length} of ${courses.length} ${
                          courses.length === 1 ? "course" : "courses"
                        } available for enrollment.`}
                </p>
              </div>

              <button
                type="button"
                className="acad-back-featured-btn"
                onClick={handleBackToFeatured}
              >
                <ArrowLeft size={15} />
                <span>Back to Featured Courses</span>
              </button>
            </div>

            {/* SEARCH BAR & CATEGORY FILTERS */}
            <div className="acad-all-toolbar">
              <div className="acad-all-search">
                <Search size={17} className="acad-all-search-icon" />
                <input
                  type="text"
                  placeholder="Search courses by name..."
                  value={allCoursesSearch}
                  onChange={(e) => setAllCoursesSearch(e.target.value)}
                  aria-label="Search all beauty academy courses"
                />
                {allCoursesSearch && (
                  <button
                    type="button"
                    className="acad-all-clear-btn"
                    onClick={() => setAllCoursesSearch("")}
                    aria-label="Clear search"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              <div
                className="acad-all-filters"
                role="tablist"
                aria-label="Filter courses by category"
              >
                {directoryFilterTabs.map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={allCoursesFilter === tab}
                    className={`acad-all-filter-pill ${
                      allCoursesFilter === tab ? "active" : ""
                    }`}
                    onClick={() => setAllCoursesFilter(tab)}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {/* CONTENT STATES: SKELETON -> ERROR -> EMPTY -> NO MATCH -> FULL GRID */}
            {loadingCourses ? (
              <div
                className="acad-all-grid"
                aria-label="Loading all academy courses"
              >
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div key={idx} className="acad-skeleton-card">
                    <div className="acad-skeleton-img" />
                    <div className="acad-skeleton-body">
                      <div className="acad-skeleton-line wide" />
                      <div className="acad-skeleton-line" />
                      <div className="acad-skeleton-line short" />
                    </div>
                  </div>
                ))}
              </div>
            ) : coursesError ? (
              <div className="acad-state">
                <Sparkles size={26} />
                <h3>Unable to Load Courses</h3>
                <p>
                  There was an issue reaching the course database. Please try
                  again.
                </p>
                <button
                  type="button"
                  className="acad-btn-gold-shimmer"
                  onClick={fetchCourses}
                >
                  <RotateCcw size={15} />
                  <span>Retry</span>
                </button>
              </div>
            ) : courses.length === 0 ? (
              <div className="acad-state">
                <Sparkles size={26} />
                <h3>No Courses Available Right Now</h3>
                <p>
                  New beauty academy programs will appear here once published.
                </p>
              </div>
            ) : directoryCourses.length === 0 ? (
              <div className="acad-state acad-no-match">
                <Sparkles size={26} />
                <h3>No Matching Courses Found</h3>
                <p>
                  No courses matched{" "}
                  {allCoursesSearch ? `"${allCoursesSearch}"` : allCoursesFilter}
                  . Try another keyword or reset your filters.
                </p>
                <button
                  type="button"
                  className="acad-btn-gold-shimmer"
                  onClick={() => {
                    setAllCoursesSearch("");
                    setAllCoursesFilter("All Courses");
                  }}
                >
                  <RotateCcw size={14} />
                  <span>Clear Search &amp; Filters</span>
                </button>
              </div>
            ) : (
              <div
                className="acad-all-grid"
                key={`${allCoursesFilter}-${allCoursesSearch}`}
              >
                {directoryCourses.map((course, index) => {
                  const catLabel = getCategoryLabel(course.category);
                  return (
                    <article
                      key={course._id || index}
                      className="acad-all-card"
                      style={{ animationDelay: `${(index % 8) * 55}ms` }}
                    >
                      <div className="acad-all-card-thumb">
                        <Link
                          to={`/coursedetails/${course._id}`}
                          className="acad-course-img-link"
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
                        </Link>
                        {catLabel && (
                          <span className="acad-course-cat-tag">
                            {catLabel}
                          </span>
                        )}
                      </div>

                      <div className="acad-all-card-body">
                        <Link
                          to={`/coursedetails/${course._id}`}
                          className="acad-course-name-link"
                        >
                          <h3>{course.courseName}</h3>
                        </Link>

                        <p className="acad-all-card-desc">
                          {course.description ||
                            "Professional hands-on training crafted by Elora experts."}
                        </p>

                        <div className="acad-all-card-meta">
                          <span className="acad-all-dur">
                            <Clock size={13} />
                            {course.duration || "Flexible"}
                          </span>

                          {course.fee != null && course.fee !== "" && (
                            <strong className="acad-all-price">
                              ₹{Number(course.fee).toLocaleString("en-IN")}
                            </strong>
                          )}
                        </div>

                        <div className="acad-all-card-actions">
                          <Link
                            to={`/enrollstudent/${course._id}`}
                            className="acad-all-enroll-btn"
                          >
                            <span>Enroll Now</span>
                            <ArrowRight size={14} />
                          </Link>
                          <Link
                            to={`/coursedetails/${course._id}`}
                            className="acad-all-details-btn"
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
      )}

      {/* ====================================================================
          3. CINEMATIC VIDEO + ABOUT OUR ACADEMY SPLIT
         ==================================================================== */}
      <section className="acad-about-video-band" id="about-academy">
        <div className="up-container">
          <div className="acad-about-video-grid">
            {/* LEFT: CINEMATIC VIDEO PLAYER */}
            <div className="acad-video-panel acad-reveal" id="academy-videos">
              <div className="acad-cinematic-player-wrap">
                <EloraVideoPlayer
                  key={activeVideo.src}
                  src={activeVideo.src}
                  poster={activeVideo.poster}
                  badge={activeVideo.badge}
                  title={activeVideo.title}
                  subtitle={activeVideo.subtitle}
                />
              </div>

              <div
                className="acad-video-switcher"
                role="tablist"
                aria-label="Select studio video"
              >
                {academyVideos.map((vid, idx) => (
                  <button
                    key={vid.src}
                    type="button"
                    role="tab"
                    aria-selected={idx === activeVideoIdx}
                    className={`acad-video-tab ${
                      idx === activeVideoIdx ? "active" : ""
                    }`}
                    onClick={() => setActiveVideoIdx(idx)}
                  >
                    <Play size={11} fill="currentColor" />
                    <span>{vid.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* RIGHT: ABOUT ACADEMY + 3 PREMIUM FEATURE CARDS */}
            <div className="acad-about-panel acad-reveal">
              <div className="acad-about-top-split">
                <div className="acad-about-copy">
                  <div className="acad-about-heading-row">
                    <h2>About Our Academy</h2>
                    <span className="acad-long-rule" aria-hidden="true" />
                  </div>
                  <p>
                    Elora Beauty Academy is a place where art meets expertise.
                    Learn from industry professionals and build a successful
                    career in the beauty &amp; wellness industry.
                  </p>
                  <button
                    type="button"
                    className="acad-know-more-btn"
                    onClick={() => setShowPhilosophy((prev) => !prev)}
                  >
                    <span>
                      {showPhilosophy ? "Hide Learning Path" : "Know More"}
                    </span>
                    <ArrowRight size={14} />
                  </button>
                </div>

                {/* 3 FEATURE CARDS */}
                <div className="acad-features-row">
                  {academyFeatures.map((feat, idx) => {
                    const IconComp = feat.icon;
                    return (
                      <div
                        key={feat.title}
                        className="acad-feature-card acad-reveal"
                        style={{ transitionDelay: `${idx * 80}ms` }}
                      >
                        <div className="acad-feature-icon" aria-hidden="true">
                          <IconComp size={22} />
                        </div>
                        <h3>{feat.title}</h3>
                        <p>{feat.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {showPhilosophy && (
                <div className="acad-phil-drawer">
                  <div className="acad-phil-mini">
                    <span>01</span>
                    <div>
                      <strong>Discover</strong>
                      <p>
                        Explore makeup, hair artistry, skincare &amp; nail care.
                      </p>
                    </div>
                  </div>
                  <div className="acad-phil-mini">
                    <span>02</span>
                    <div>
                      <strong>Develop</strong>
                      <p>
                        Master real techniques through guided studio practice.
                      </p>
                    </div>
                  </div>
                  <div className="acad-phil-mini">
                    <span>03</span>
                    <div>
                      <strong>Become</strong>
                      <p>
                        Graduate certified with confidence and portfolio
                        readiness.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          4. MEET OUR EXPERT TRAINERS (CIRCULAR PORTRAITS + LIVE DATA)
         ==================================================================== */}
      <section className="acad-trainers-band" id="experts">
        <div className="up-container">
          <div className="acad-trainers-top acad-reveal">
            <div>
              <h2>Meet Our Expert Trainers</h2>
              <p>
                Learn from certified and experienced beauty professionals.
              </p>
            </div>

            {experts.length > 0 && (
              <Link
                to="/trainers"
                className="acad-view-trainers-btn"
                style={{ textDecoration: "none" }}
              >
                <span>Expert Trainers ({experts.length})</span>
                <ArrowRight size={14} />
              </Link>
            )}
          </div>

          {loadingExperts ? (
            <div className="acad-state">
              <div className="acad-spinner" />
              <p>Loading our beauty educators...</p>
            </div>
          ) : experts.length === 0 ? (
            <div className="acad-state">
              <Sparkles size={24} />
              <h3>Our experts will be introduced soon.</h3>
              <p>Trainer profiles from the academy will appear here.</p>
            </div>
          ) : (
            <div className="acad-trainers-strip">
              {visibleExperts.map((person, index) => {
                const img = getExpertImage(person);
                const name = getExpertName(person);

                return (
                  <button
                    type="button"
                    key={person._id || index}
                    className="acad-trainer-circle-card acad-reveal"
                    style={{ transitionDelay: `${(index % 6) * 60}ms` }}
                    onClick={() => setActiveExpert(person)}
                  >
                    <div className="acad-trainer-ring">
                      <div className="acad-trainer-photo">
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
                          className="acad-trainer-fallback"
                          style={{ display: img ? "none" : "grid" }}
                        >
                          {name.charAt(0).toUpperCase()}
                        </div>
                      </div>
                    </div>

                    <h3>{name}</h3>
                    <span>{getExpertRole(person)}</span>
                    {Number(person.experience) > 0 && (
                      <small>{person.experience} Yrs Experience</small>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ====================================================================
          5. ACADEMY GALLERY ANCHOR + STUDENT SHOWCASE ENTRY CARD
         ==================================================================== */}
      <section className="acad-gallery-strip" id="student-gallery">
        <div className="up-container">
          <div className="acad-gallery-row">
            <div className="acad-gallery-tile acad-reveal">
              <img
                src="/images/gall1.jpg"
                alt="Makeup artistry training session"
                loading="lazy"
              />
              <span>The Art of Makeup</span>
            </div>
            <div className="acad-gallery-tile acad-reveal">
              <img
                src="/images/gall2.jpg"
                alt="Professional studio brushes and palette"
                loading="lazy"
              />
              <span>Studio Craftsmanship</span>
            </div>
            <Link
              to="/student-showcase"
              className="acad-gallery-emblem acad-showcase-entry acad-reveal"
            >
              <Award size={24} />
              <strong>Student Showcase</strong>
              <span>Explore Student Work &amp; Reels</span>
              <span className="acad-showcase-entry-cta">
                <span>View Portfolio</span>
                <ArrowRight size={13} />
              </span>
            </Link>
            <div className="acad-gallery-tile acad-reveal">
              <img
                src="/images/galll3.jpg"
                alt="Hands-on beauty training session"
                loading="lazy"
              />
              <span>Hands-On Learning</span>
            </div>
            <div className="acad-gallery-tile acad-reveal">
              <img
                src="/images/Luxurious Sunlit Beauty Salon.png"
                alt="Sunlit luxury beauty studio at Elora"
                loading="lazy"
              />
              <span>Luxury Studio Space</span>
            </div>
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
                <span className="acad-modal-kicker">Academy Educator</span>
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
                className="acad-btn-gold-shimmer"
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
        /* ================================================================
           LIGHT MODE TOKENS (Soft Ivory, Warm Beige, Champagne Gold, Dark Brown)
           ================================================================ */
        .elora-academy-page {
          --acad-ivory: #FFF6EA;
          --acad-beige: #F5E4D0;
          --acad-gold: #C9954E;
          --acad-gold-light: #E7BC78;
          --acad-brown: #352014;
          --acad-muted: #6E4F3B;
          --acad-surface: #FFF9F1;
          --acad-border: rgba(201, 149, 78, 0.38);
          --acad-card-dark: linear-gradient(180deg, rgba(33, 21, 14, 0.88) 0%, rgba(16, 11, 8, 0.96) 100%);
          --acad-feature-bg: linear-gradient(160deg, #2D1B12 0%, #170E09 100%);
          --acad-shadow: 0 16px 38px rgba(53, 32, 20, 0.12);
          background: var(--acad-ivory);
          color: var(--acad-brown);
          overflow-x: clip;
          transition: background-color 0.35s ease, color 0.35s ease;
        }

        /* ================================================================
           DARK MODE TOKENS (Deep Black, Dark Chocolate, Champagne Gold, Warm Ivory)
           ================================================================ */
        html[data-theme="dark"] .elora-academy-page {
          --up-bg: #100B08;
          --up-surface: #21150E;
          --up-surface-soft: #2C1C13;
          --brown: #F8E9D5;
          --muted: #D8C3AA;
          --border: rgba(213, 164, 92, 0.36);
          --acad-ivory: #100B08;
          --acad-beige: #21150E;
          --acad-gold: #D5A45C;
          --acad-gold-light: #F0C987;
          --acad-brown: #F8E9D5;
          --acad-muted: #D8C3AA;
          --acad-surface: #21150E;
          --acad-border: rgba(213, 164, 92, 0.42);
          --acad-card-dark: linear-gradient(180deg, rgba(33, 21, 14, 0.94) 0%, rgba(16, 11, 8, 0.98) 100%);
          --acad-feature-bg: linear-gradient(160deg, #24160E 0%, #120B07 100%);
          --acad-shadow: 0 18px 44px rgba(0, 0, 0, 0.52);
        }

        .acad-reveal {
          opacity: 0;
          transform: translateY(22px);
          transition: opacity 0.65s ease, transform 0.65s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .acad-reveal.is-visible {
          opacity: 1;
          transform: translateY(0);
        }

        /* ================================================================
           1. SPLIT HERO & DECORATIVE CURVES
           ================================================================ */
        .acad-editorial-hero {
          position: relative;
          background: linear-gradient(135deg, var(--acad-ivory) 0%, var(--acad-beige) 52%, var(--acad-ivory) 100%);
          padding: clamp(28px, 4vw, 52px) 0 clamp(44px, 5vw, 68px);
          overflow: hidden;
        }

        .acad-hero-backdrop {
          position: absolute;
          inset: 0;
          pointer-events: none;
          z-index: 0;
        }

        .acad-hero-dark-sweep {
          position: absolute;
          top: 0;
          right: 0;
          width: 58%;
          height: 100%;
          background: radial-gradient(circle at 28% 35%, rgba(201, 149, 78, 0.24) 0%, #21150E 48%, #100B08 100%);
          clip-path: ellipse(92% 105% at 88% 38%);
        }

        html[data-theme="dark"] .acad-hero-dark-sweep {
          width: 72%;
          opacity: 0.92;
        }

        .acad-hero-gold-curves {
          position: absolute;
          left: 0;
          right: 0;
          top: 12%;
          width: 100%;
          height: 460px;
        }

        /* Floating Petals */
        .acad-petal {
          position: absolute;
          width: 14px;
          height: 22px;
          border-radius: 75% 25% 70% 30%;
          background: linear-gradient(135deg, #F6D8BE 0%, #D5A45C 100%);
          opacity: 0.65;
          pointer-events: none;
          z-index: 1;
          box-shadow: 0 4px 12px rgba(201, 149, 78, 0.28);
        }

        .acad-petal-1 {
          top: 14%;
          left: 34%;
          transform: rotate(28deg);
        }

        .acad-petal-2 {
          top: 22%;
          right: 6%;
          width: 18px;
          height: 26px;
          transform: rotate(-35deg);
        }

        .acad-petal-3 {
          bottom: 18%;
          right: 4%;
          transform: rotate(52deg);
        }

        .acad-hero-stage {
          position: relative;
          z-index: 2;
          display: grid;
          grid-template-columns: 0.95fr 1.25fr;
          align-items: center;
          gap: clamp(20px, 3vw, 40px);
          min-height: 360px;
        }

        .acad-hero-left {
          position: relative;
          z-index: 3;
          padding-bottom: 14px;
        }

        .acad-eyebrow-row {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          color: var(--acad-muted);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 2.3px;
          text-transform: uppercase;
          margin-bottom: 12px;
        }

        .acad-line {
          width: 22px;
          height: 1px;
          background: var(--acad-gold);
        }

        .acad-hero-heading {
          font-family: var(--font-serif);
          color: var(--acad-brown);
          font-size: clamp(36px, 4.4vw, 56px);
          font-weight: 600;
          line-height: 1.04;
          margin: 0 0 14px;
        }

        .acad-hero-script {
          display: block;
          font-style: italic;
          font-weight: 500;
          font-size: clamp(40px, 4.8vw, 62px);
          background: linear-gradient(135deg, #D5A45C 0%, #B87D32 55%, #8D591E 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin-top: 2px;
        }

        html[data-theme="dark"] .acad-hero-script {
          background: linear-gradient(135deg, #FAE2B2 0%, #D5A45C 60%, #A9722E 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .acad-hero-copy {
          color: var(--acad-muted);
          font-size: 15.5px;
          line-height: 1.68;
          max-width: 430px;
          margin: 0 0 22px;
        }

        .acad-hero-cta-row {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 12px;
        }

        .acad-btn-gold-shimmer {
          position: relative;
          overflow: hidden;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 11px 22px;
          border-radius: 999px;
          border: 1px solid rgba(213, 164, 92, 0.7);
          background: linear-gradient(135deg, #6E3D1C 0%, #352014 100%);
          color: #FFF6EA;
          font-size: 14px;
          font-weight: 600;
          text-decoration: none;
          cursor: pointer;
          box-shadow: 0 10px 24px rgba(53, 32, 20, 0.25);
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }

        .acad-btn-gold-shimmer::before {
          content: "";
          position: absolute;
          top: 0;
          left: -120%;
          width: 65%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255, 246, 234, 0.3), transparent);
          transform: skewX(-20deg);
          transition: left 0.6s ease;
        }

        .acad-btn-gold-shimmer:hover::before {
          left: 140%;
        }

        .acad-btn-gold-shimmer:hover {
          transform: translateY(-2px);
          box-shadow: 0 14px 30px rgba(201, 149, 78, 0.35);
        }

        html[data-theme="dark"] .acad-btn-gold-shimmer {
          background: linear-gradient(135deg, #E2B46E 0%, #C9954E 100%);
          color: #100B08;
        }

        .acad-btn-watch-video {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          padding: 9px 18px 9px 11px;
          border-radius: 999px;
          border: 1.5px solid var(--acad-gold);
          background: var(--acad-surface);
          color: var(--acad-brown);
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .acad-btn-showcase-pill {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 10px 18px;
          border-radius: 999px;
          border: 1.5px solid var(--acad-gold);
          background: linear-gradient(135deg, #F5D69D 0%, #C9954E 100%);
          color: #241106;
          font-size: 13.8px;
          font-weight: 700;
          text-decoration: none;
          box-shadow: 0 8px 20px rgba(201, 149, 78, 0.25);
          transition: transform 0.25s ease, box-shadow 0.25s ease;
        }

        .acad-btn-showcase-pill:hover {
          transform: translateY(-2px);
          box-shadow: 0 12px 26px rgba(201, 149, 78, 0.38);
        }

        .acad-btn-watch-video:hover {
          background: var(--acad-beige);
          transform: translateY(-2px);
        }

        .acad-watch-play-dot {
          width: 26px;
          height: 26px;
          border-radius: 50%;
          background: linear-gradient(135deg, #D5A45C 0%, #9E6827 100%);
          color: #FFFDF9;
          display: grid;
          place-items: center;
        }

        /* CENTER/RIGHT HERO PORTRAIT */
        .acad-hero-center-right {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: space-between;
          min-height: 350px;
        }

        .acad-hero-halo {
          position: absolute;
          left: 4%;
          width: 340px;
          height: 340px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(213, 164, 92, 0.45) 0%, rgba(213, 164, 92, 0.1) 58%, transparent 72%);
          pointer-events: none;
        }

        .acad-hero-portrait {
          position: relative;
          width: min(330px, 78vw);
          height: min(340px, 80vw);
          border-radius: 50%;
          overflow: hidden;
          border: 4px solid rgba(213, 164, 92, 0.85);
          box-shadow: 0 22px 54px rgba(16, 11, 8, 0.45);
          margin-left: clamp(0px, 3vw, 28px);
          background: #21150E;
        }

        .acad-hero-portrait img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center top;
          display: block;
          transition: transform 0.8s ease;
        }

        .acad-hero-portrait:hover img {
          transform: scale(1.05);
        }

        .acad-dream-callout {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          text-align: right;
          padding-right: 12px;
        }

        .acad-dream-script {
          font-family: var(--font-serif);
          font-style: italic;
          font-size: clamp(24px, 2.5vw, 34px);
          color: #F8E9D5;
          text-shadow: 0 2px 14px rgba(16, 11, 8, 0.55);
          transform: rotate(-6deg);
          margin-bottom: 6px;
        }

        /* ================================================================
           2. COURSES HORIZONTAL CAROUSEL BAND
           ================================================================ */
        .acad-courses-band {
          position: relative;
          z-index: 3;
          margin-top: 26px;
        }

        .acad-courses-layout {
          display: grid;
          grid-template-columns: 245px minmax(0, 1fr);
          gap: 24px;
          align-items: center;
        }

        .acad-courses-intro {
          background: var(--acad-surface);
          border: 1px solid var(--acad-border);
          border-radius: 20px;
          padding: 20px 18px;
          box-shadow: var(--acad-shadow);
        }

        .acad-courses-title-wrap {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 8px;
        }

        .acad-courses-intro h2 {
          font-family: var(--font-serif);
          color: var(--acad-brown);
          font-size: 26px;
          font-weight: 600;
          margin: 0;
          white-space: nowrap;
        }

        .acad-short-rule {
          flex: 1;
          height: 1px;
          background: linear-gradient(90deg, var(--acad-gold), transparent);
        }

        .acad-courses-intro p {
          color: var(--acad-muted);
          font-size: 13.5px;
          line-height: 1.55;
          margin: 0 0 14px;
        }

        .acad-filter-compact {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 14px;
        }

        .acad-search-mini {
          display: flex;
          align-items: center;
          gap: 7px;
          padding: 7px 11px;
          border-radius: 999px;
          background: var(--acad-ivory);
          border: 1px solid var(--acad-border);
          color: var(--acad-muted);
        }

        .acad-search-mini input {
          border: none;
          outline: none;
          background: transparent;
          color: var(--acad-brown);
          font-size: 12.5px;
          width: 100%;
        }

        .acad-cat-mini-row {
          display: flex;
          flex-wrap: wrap;
          gap: 5px;
        }

        .acad-cat-mini {
          padding: 4px 9px;
          border-radius: 999px;
          border: 1px solid var(--acad-border);
          background: transparent;
          color: var(--acad-brown);
          font-size: 11px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .acad-cat-mini.active {
          background: var(--acad-gold);
          color: #100B08;
          border-color: transparent;
        }

        .acad-view-courses-pill {
          width: 100%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 9px 14px;
          border-radius: 999px;
          border: 1px solid var(--acad-gold);
          background: var(--acad-beige);
          color: var(--acad-brown);
          font-size: 12.5px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.25s ease;
        }

        .acad-view-courses-pill:hover {
          background: var(--acad-gold);
          color: #100B08;
        }

        /* Carousel Track */
        .acad-courses-carousel-col {
          min-width: 0;
        }

        .acad-carousel-shell {
          position: relative;
          padding-inline: 18px;
        }

        .acad-carousel-viewport {
          overflow: hidden;
          margin-inline: -8px;
          padding-block: 8px 14px;
          touch-action: pan-y;
        }

        .acad-carousel-track {
          display: flex;
          will-change: transform;
          transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .acad-carousel-slide {
          flex: 0 0 calc(100% / var(--acad-per-view, 4));
          max-width: calc(100% / var(--acad-per-view, 4));
          padding-inline: 8px;
          display: flex;
        }

        .acad-course-card {
          width: 100%;
          display: flex;
          flex-direction: column;
          border-radius: 18px;
          overflow: hidden;
          border: 1px solid rgba(213, 164, 92, 0.45);
          background: var(--acad-card-dark);
          color: #F8E9D5;
          box-shadow: 0 14px 32px rgba(16, 11, 8, 0.28);
          transition: transform 0.35s ease, border-color 0.35s ease, box-shadow 0.35s ease;
        }

        .acad-course-card:hover {
          transform: translateY(-6px);
          border-color: #F0C987;
          box-shadow: 0 20px 44px rgba(201, 149, 78, 0.34);
        }

        .acad-course-thumb {
          position: relative;
          height: 150px;
          overflow: hidden;
        }

        .acad-course-img-link {
          display: block;
          width: 100%;
          height: 100%;
        }

        .acad-course-img-link img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          transition: transform 0.65s ease;
        }

        .acad-course-card:hover .acad-course-img-link img {
          transform: scale(1.07);
        }

        .acad-course-cat-tag {
          position: absolute;
          top: 10px;
          left: 10px;
          padding: 3px 10px;
          border-radius: 999px;
          background: rgba(16, 11, 8, 0.72);
          border: 1px solid rgba(213, 164, 92, 0.45);
          color: #F8E9D5;
          font-size: 10.5px;
          font-weight: 600;
          backdrop-filter: blur(6px);
        }

        .acad-course-play-badge {
          position: absolute;
          right: 10px;
          bottom: 10px;
          width: 34px;
          height: 34px;
          border-radius: 50%;
          border: 1.5px solid #F8E9D5;
          background: rgba(16, 11, 8, 0.78);
          color: #F0C987;
          display: grid;
          place-items: center;
          cursor: pointer;
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.35);
          transition: transform 0.25s ease, background 0.25s ease;
        }

        .acad-course-play-badge:hover {
          transform: scale(1.1);
          background: var(--acad-gold);
          color: #100B08;
        }

        .acad-course-card-body {
          padding: 14px 14px 16px;
          display: flex;
          flex-direction: column;
          flex: 1;
        }

        .acad-course-name-link {
          text-decoration: none;
        }

        .acad-course-card-body h3 {
          font-family: var(--font-serif);
          color: #FFF6EA;
          font-size: 18px;
          font-weight: 600;
          line-height: 1.25;
          margin: 0 0 6px;
        }

        .acad-course-summary {
          color: #D8C3AA;
          font-size: 12.8px;
          line-height: 1.5;
          margin: 0 0 12px;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .acad-course-footer {
          margin-top: auto;
          padding-top: 10px;
          border-top: 1px solid rgba(213, 164, 92, 0.24);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }

        .acad-course-stats {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .acad-course-dur {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          color: #D8C3AA;
          font-size: 11px;
        }

        .acad-course-price {
          color: #F0C987;
          font-family: var(--font-serif);
          font-size: 15px;
          font-weight: 700;
        }

        .acad-enroll-pill {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 7px 12px;
          border-radius: 999px;
          background: linear-gradient(135deg, #E7BC78 0%, #C9954E 100%);
          color: #100B08;
          font-size: 12px;
          font-weight: 700;
          text-decoration: none;
          white-space: nowrap;
          transition: transform 0.25s ease, filter 0.25s ease;
        }

        .acad-enroll-pill:hover {
          transform: translateY(-1px);
          filter: brightness(1.06);
        }

        .acad-carousel-arrow {
          position: absolute;
          top: 44%;
          transform: translateY(-50%);
          z-index: 4;
          width: 38px;
          height: 38px;
          border-radius: 50%;
          border: 1px solid var(--acad-gold);
          background: #21150E;
          color: #F8E9D5;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 8px 20px rgba(16, 11, 8, 0.35);
          transition: all 0.25s ease;
        }

        .acad-carousel-arrow:hover {
          background: var(--acad-gold);
          color: #100B08;
        }

        .acad-arrow-prev {
          left: -10px;
        }

        .acad-arrow-next {
          right: -10px;
        }

        .acad-carousel-dots {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          margin-top: 8px;
        }

        .acad-carousel-dot {
          width: 8px;
          height: 8px;
          border-radius: 999px;
          border: none;
          padding: 0;
          background: rgba(201, 149, 78, 0.35);
          cursor: pointer;
          transition: all 0.25s ease;
        }

        .acad-carousel-dot.active {
          width: 24px;
          background: var(--acad-gold);
        }

        /* ================================================================
           3. CINEMATIC VIDEO + ABOUT OUR ACADEMY SPLIT
           ================================================================ */
        .acad-about-video-band {
          padding-block: clamp(44px, 5vw, 68px);
          background: linear-gradient(180deg, var(--acad-beige) 0%, var(--acad-ivory) 100%);
        }

        .acad-about-video-grid {
          display: grid;
          grid-template-columns: 0.96fr 1.24fr;
          gap: clamp(22px, 3vw, 36px);
          align-items: start;
        }

        .acad-cinematic-player-wrap .elora-vp-card {
          border-radius: 20px;
          border: 1.5px solid var(--acad-gold);
          box-shadow: var(--acad-shadow);
        }

        .acad-video-switcher {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 12px;
        }

        .acad-video-tab {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 7px 14px;
          border-radius: 999px;
          border: 1px solid var(--acad-border);
          background: var(--acad-surface);
          color: var(--acad-brown);
          font-size: 12.5px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.25s ease;
        }

        .acad-video-tab.active {
          background: linear-gradient(135deg, #4B2415 0%, #21150E 100%);
          color: #FFF6EA;
          border-color: var(--acad-gold);
        }

        html[data-theme="dark"] .acad-video-tab.active {
          background: linear-gradient(135deg, #E2B46E 0%, #C9954E 100%);
          color: #100B08;
        }

        .acad-about-panel {
          background: var(--acad-surface);
          border: 1px solid var(--acad-border);
          border-radius: 22px;
          padding: clamp(22px, 3vw, 30px);
          box-shadow: var(--acad-shadow);
        }

        .acad-about-heading-row {
          display: flex;
          align-items: center;
          gap: 14px;
          margin-bottom: 10px;
        }

        .acad-about-copy h2 {
          font-family: var(--font-serif);
          color: var(--acad-brown);
          font-size: clamp(26px, 2.8vw, 33px);
          font-weight: 600;
          margin: 0;
          white-space: nowrap;
        }

        .acad-long-rule {
          flex: 1;
          height: 1px;
          background: linear-gradient(90deg, var(--acad-gold), transparent);
        }

        .acad-about-copy p {
          color: var(--acad-muted);
          font-size: 15px;
          line-height: 1.68;
          margin: 0 0 18px;
        }

        .acad-know-more-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 22px;
          border-radius: 999px;
          border: 1px solid rgba(213, 164, 92, 0.65);
          background: linear-gradient(135deg, #E7BC78 0%, #C9954E 100%);
          color: #100B08;
          font-size: 13.5px;
          font-weight: 700;
          cursor: pointer;
          transition: transform 0.25s ease, box-shadow 0.25s ease;
          margin-bottom: 22px;
        }

        .acad-know-more-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 22px rgba(201, 149, 78, 0.32);
        }

        .acad-features-row {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 14px;
        }

        .acad-feature-card {
          border-radius: 18px;
          padding: 18px 14px;
          background: var(--acad-feature-bg);
          border: 1px solid rgba(213, 164, 92, 0.42);
          color: #F8E9D5;
          text-align: center;
          box-shadow: 0 12px 26px rgba(16, 11, 8, 0.2);
          transition: transform 0.3s ease, border-color 0.3s ease;
        }

        .acad-feature-card:hover {
          transform: translateY(-4px);
          border-color: #F0C987;
        }

        .acad-feature-icon {
          width: 44px;
          height: 44px;
          margin: 0 auto 10px;
          border-radius: 12px;
          background: rgba(213, 164, 92, 0.16);
          border: 1px solid rgba(213, 164, 92, 0.45);
          color: #F0C987;
          display: grid;
          place-items: center;
        }

        .acad-feature-card h3 {
          font-family: var(--font-serif);
          color: #FFF6EA;
          font-size: 16.5px;
          font-weight: 600;
          margin: 0 0 5px;
        }

        .acad-feature-card p {
          color: #D8C3AA;
          font-size: 12px;
          line-height: 1.45;
          margin: 0;
        }

        .acad-phil-drawer {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 12px;
          margin-top: 18px;
          padding-top: 18px;
          border-top: 1px solid var(--acad-border);
        }

        .acad-phil-mini {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 12px;
          border-radius: 14px;
          background: var(--acad-ivory);
          border: 1px solid var(--acad-border);
        }

        .acad-phil-mini span {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: var(--acad-gold);
          color: #100B08;
          font-family: var(--font-serif);
          font-size: 13px;
          font-weight: 700;
          display: grid;
          place-items: center;
          flex-shrink: 0;
        }

        .acad-phil-mini strong {
          display: block;
          font-family: var(--font-serif);
          color: var(--acad-brown);
          font-size: 15px;
        }

        .acad-phil-mini p {
          margin: 2px 0 0;
          color: var(--acad-muted);
          font-size: 12px;
          line-height: 1.45;
        }

        /* ================================================================
           4. MEET OUR EXPERT TRAINERS (CIRCULAR PORTRAITS)
           ================================================================ */
        .acad-trainers-band {
          padding-block: clamp(40px, 5vw, 64px);
          background: var(--acad-ivory);
        }

        .acad-trainers-top {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 16px;
          margin-bottom: 28px;
        }

        .acad-trainers-top h2 {
          font-family: var(--font-serif);
          color: var(--acad-brown);
          font-size: clamp(26px, 3vw, 35px);
          font-weight: 600;
          margin: 0 0 4px;
        }

        .acad-trainers-top p {
          color: var(--acad-muted);
          font-size: 14.5px;
          margin: 0;
        }

        .acad-view-trainers-btn {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 10px 20px;
          border-radius: 999px;
          border: 1px solid var(--acad-gold);
          background: linear-gradient(135deg, #352014 0%, #21150E 100%);
          color: #FFF6EA;
          font-size: 13.5px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.25s ease;
        }

        .acad-view-trainers-btn:hover {
          background: var(--acad-gold);
          color: #100B08;
        }

        html[data-theme="dark"] .acad-view-trainers-btn {
          background: linear-gradient(135deg, #E2B46E 0%, #C9954E 100%);
          color: #100B08;
        }

        .acad-trainers-strip {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(172px, 1fr));
          gap: 18px;
        }

        .acad-trainer-circle-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 16px 12px;
          border-radius: 20px;
          border: 1px solid var(--acad-border);
          background: var(--acad-surface);
          cursor: pointer;
          transition: transform 0.35s ease, border-color 0.35s ease, box-shadow 0.35s ease;
        }

        .acad-trainer-circle-card:hover {
          transform: translateY(-5px);
          border-color: var(--acad-gold);
          box-shadow: var(--acad-shadow);
        }

        .acad-trainer-ring {
          padding: 4px;
          border-radius: 50%;
          background: linear-gradient(135deg, #F0C987 0%, #C9954E 100%);
          margin-bottom: 11px;
          transition: transform 0.4s ease;
        }

        .acad-trainer-circle-card:hover .acad-trainer-ring {
          transform: scale(1.06);
        }

        .acad-trainer-photo {
          width: 106px;
          height: 106px;
          border-radius: 50%;
          overflow: hidden;
          background: var(--acad-beige);
        }

        .acad-trainer-photo img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: top center;
          display: block;
        }

        .acad-trainer-fallback {
          width: 100%;
          height: 100%;
          place-items: center;
          background: linear-gradient(135deg, #C9954E, #7A4B19);
          color: #FFFDF9;
          font-family: var(--font-serif);
          font-size: 34px;
        }

        .acad-trainer-circle-card h3 {
          font-family: var(--font-serif);
          color: var(--acad-brown);
          font-size: 17.5px;
          margin: 0 0 3px;
        }

        .acad-trainer-circle-card span {
          color: var(--acad-gold);
          font-size: 12px;
          font-weight: 600;
        }

        .acad-trainer-circle-card small {
          margin-top: 3px;
          color: var(--acad-muted);
          font-size: 11px;
        }

        /* ================================================================
           5. GALLERY STRIP
           ================================================================ */
        .acad-gallery-strip {
          padding-bottom: clamp(44px, 5vw, 68px);
          background: var(--acad-ivory);
        }

        .acad-gallery-row {
          display: grid;
          grid-template-columns: 1fr 1fr 1.1fr 1fr 1fr;
          gap: 14px;
        }

        .acad-gallery-tile {
          position: relative;
          height: 170px;
          border-radius: 16px;
          overflow: hidden;
          border: 1px solid var(--acad-border);
        }

        .acad-gallery-tile img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          transition: transform 0.65s ease;
        }

        .acad-gallery-tile:hover img {
          transform: scale(1.07);
        }

        .acad-gallery-tile span {
          position: absolute;
          left: 10px;
          bottom: 10px;
          padding: 4px 10px;
          border-radius: 999px;
          background: rgba(16, 11, 8, 0.78);
          color: #F8E9D5;
          font-size: 11px;
          font-weight: 600;
        }

        .acad-gallery-emblem {
          height: 170px;
          border-radius: 16px;
          padding: 16px;
          background: linear-gradient(155deg, #352014 0%, #100B08 100%);
          border: 1.5px solid var(--acad-gold);
          color: #F8E9D5;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          gap: 6px;
        }

        .acad-gallery-emblem svg {
          color: #F0C987;
        }

        .acad-gallery-emblem strong {
          font-family: var(--font-serif);
          font-size: 22px;
          color: #F0C987;
        }

        .acad-gallery-emblem span {
          font-size: 11.5px;
          color: #D8C3AA;
        }

        .acad-showcase-entry {
          text-decoration: none;
          cursor: pointer;
          transition: transform 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease;
        }

        .acad-showcase-entry:hover {
          transform: translateY(-4px);
          border-color: #F4CF8E;
          box-shadow: 0 16px 34px rgba(201, 149, 78, 0.32);
        }

        .acad-showcase-entry-cta {
          margin-top: 4px;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 5px 12px;
          border-radius: 999px;
          background: linear-gradient(135deg, #F0CB8B 0%, #C9954E 100%);
          color: #241106 !important;
          font-size: 11.5px !important;
          font-weight: 700;
        }

        /* SHARED STATES & MODAL */
        .acad-state {
          text-align: center;
          padding: 42px 22px;
          background: var(--acad-surface);
          border: 1px solid var(--acad-border);
          border-radius: 18px;
          color: var(--acad-muted);
        }

        .acad-state svg {
          color: var(--acad-gold);
          margin-bottom: 8px;
        }

        .acad-state h3 {
          font-family: var(--font-serif);
          color: var(--acad-brown);
          margin: 0 0 6px;
        }

        .acad-spinner {
          width: 32px;
          height: 32px;
          margin: 0 auto 10px;
          border: 2px solid var(--acad-border);
          border-top-color: var(--acad-gold);
          border-radius: 50%;
          animation: acadSpin 0.8s linear infinite;
        }

        @keyframes acadSpin {
          to { transform: rotate(360deg); }
        }

        .acad-modal {
          position: relative;
          max-width: 500px;
          padding: 28px;
          background: var(--acad-surface);
          border: 1px solid var(--acad-border);
          color: var(--acad-brown);
        }

        .acad-modal-close {
          position: absolute;
          top: 16px;
          right: 16px;
          width: 34px;
          height: 34px;
          border-radius: 50%;
          border: 1px solid var(--acad-border);
          background: var(--acad-beige);
          color: var(--acad-brown);
          display: grid;
          place-items: center;
          cursor: pointer;
        }

        .acad-modal-header {
          display: flex;
          align-items: center;
          gap: 16px;
          margin-bottom: 16px;
        }

        .acad-modal-avatar {
          width: 74px;
          height: 74px;
          border-radius: 50%;
          overflow: hidden;
          border: 3px solid var(--acad-gold);
          background: linear-gradient(135deg, #D5A45C, #9E6827);
          color: #FFFDF9;
          display: grid;
          place-items: center;
          font-family: var(--font-serif);
          font-size: 26px;
          flex-shrink: 0;
        }

        .acad-modal-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .acad-modal-kicker {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 1.6px;
          text-transform: uppercase;
          color: var(--acad-gold);
        }

        .acad-modal-header h3 {
          font-family: var(--font-serif);
          color: var(--acad-brown);
          font-size: 23px;
          margin: 3px 0;
        }

        .acad-modal-role {
          color: var(--acad-muted);
          font-size: 13.5px;
          margin: 0;
        }

        .acad-modal-stats {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
          margin-bottom: 14px;
        }

        .acad-modal-stat {
          padding: 10px 12px;
          border-radius: 12px;
          background: var(--acad-beige);
          border: 1px solid var(--acad-border);
        }

        .acad-modal-stat span {
          display: block;
          font-size: 11px;
          color: var(--acad-muted);
          text-transform: uppercase;
        }

        .acad-modal-stat strong {
          color: var(--acad-brown);
          font-size: 14px;
        }

        .acad-modal-bio {
          color: var(--acad-muted);
          font-size: 14px;
          line-height: 1.65;
          margin: 0 0 14px;
        }

        .acad-modal-skills {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
          margin-bottom: 18px;
        }

        .acad-modal-skills span {
          padding: 5px 11px;
          border-radius: 999px;
          background: var(--acad-beige);
          border: 1px solid var(--acad-border);
          color: var(--acad-brown);
          font-size: 12px;
        }

        /* ================================================================
           2B. VIEW ALL COURSES DIRECTORY SECTION
           ================================================================ */
        .acad-all-courses-section {
          padding: clamp(46px, 5vw, 72px) 0;
          background: linear-gradient(180deg, var(--acad-ivory) 0%, var(--acad-beige) 100%);
          border-top: 1px solid var(--acad-border);
          border-bottom: 1px solid var(--acad-border);
          animation: acadCatalogFadeIn 0.45s ease both;
        }

        @keyframes acadCatalogFadeIn {
          from {
            opacity: 0;
            transform: translateY(14px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .acad-all-header {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 18px;
          margin-bottom: 24px;
        }

        .acad-all-header h2 {
          font-family: var(--font-serif);
          color: var(--acad-brown);
          font-size: clamp(28px, 3.2vw, 40px);
          font-weight: 600;
          margin: 4px 0 6px;
        }

        .acad-all-header h2 em {
          font-style: italic;
          color: var(--acad-gold);
        }

        .acad-all-header p {
          margin: 0;
          color: var(--acad-muted);
          font-size: 14.5px;
        }

        .acad-back-featured-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 20px;
          border-radius: 999px;
          border: 1.5px solid var(--acad-gold);
          background: var(--acad-surface);
          color: var(--acad-brown);
          font-size: 13.5px;
          font-weight: 600;
          cursor: pointer;
          box-shadow: 0 8px 20px rgba(53, 32, 20, 0.08);
          transition: all 0.28s ease;
        }

        .acad-back-featured-btn:hover {
          background: var(--acad-gold);
          color: #100B08;
          transform: translateY(-2px);
        }

        .acad-all-toolbar {
          display: flex;
          flex-direction: column;
          gap: 16px;
          margin-bottom: 28px;
        }

        .acad-all-search {
          position: relative;
          display: flex;
          align-items: center;
          max-width: 460px;
          width: 100%;
          background: var(--acad-surface);
          border: 1.5px solid var(--acad-border);
          border-radius: 999px;
          padding: 0 14px 0 16px;
          box-shadow: 0 6px 18px rgba(53, 32, 20, 0.06);
          transition: border-color 0.25s ease, box-shadow 0.25s ease;
        }

        .acad-all-search:focus-within {
          border-color: var(--acad-gold);
          box-shadow: 0 0 0 3px rgba(201, 149, 78, 0.22);
        }

        .acad-all-search-icon {
          color: var(--acad-gold);
          flex-shrink: 0;
        }

        .acad-all-search input {
          width: 100%;
          height: 44px;
          border: none;
          outline: none;
          background: transparent;
          color: var(--acad-brown);
          font-size: 14.5px;
          padding: 0 10px;
        }

        .acad-all-search input::placeholder {
          color: var(--acad-muted);
        }

        .acad-all-clear-btn {
          width: 26px;
          height: 26px;
          border-radius: 50%;
          border: 1px solid var(--acad-border);
          background: var(--acad-beige);
          color: var(--acad-brown);
          display: grid;
          place-items: center;
          cursor: pointer;
          flex-shrink: 0;
          transition: all 0.2s ease;
        }

        .acad-all-clear-btn:hover {
          background: var(--acad-gold);
          color: #100B08;
        }

        .acad-all-filters {
          display: flex;
          flex-wrap: wrap;
          gap: 9px;
        }

        .acad-all-filter-pill {
          padding: 8px 18px;
          border-radius: 999px;
          border: 1px solid var(--acad-border);
          background: var(--acad-surface);
          color: var(--acad-brown);
          font-size: 13.5px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.25s ease;
        }

        .acad-all-filter-pill:hover {
          border-color: var(--acad-gold);
          transform: translateY(-1px);
        }

        .acad-all-filter-pill.active {
          background: linear-gradient(135deg, #4B2415 0%, #21150E 100%);
          color: #FFF6EA;
          border-color: var(--acad-gold);
          box-shadow: 0 8px 20px rgba(53, 32, 20, 0.22);
        }

        html[data-theme="dark"] .acad-all-filter-pill.active {
          background: linear-gradient(135deg, #E2B46E 0%, #C9954E 100%);
          color: #100B08;
        }

        .acad-all-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 20px;
        }

        @keyframes acadCardStaggerIn {
          from {
            opacity: 0;
            transform: translateY(18px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .acad-all-card {
          display: flex;
          flex-direction: column;
          border-radius: 18px;
          overflow: hidden;
          border: 1px solid var(--acad-border);
          background: var(--acad-surface);
          box-shadow: var(--acad-shadow);
          transition: transform 0.35s ease, border-color 0.35s ease, box-shadow 0.35s ease;
          animation: acadCardStaggerIn 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        .acad-all-card:hover {
          transform: translateY(-6px);
          border-color: var(--acad-gold);
          box-shadow: 0 20px 44px rgba(201, 149, 78, 0.28);
        }

        .acad-all-card-thumb {
          position: relative;
          height: 182px;
          overflow: hidden;
          background: var(--acad-beige);
        }

        .acad-all-card:hover .acad-all-card-thumb img {
          transform: scale(1.07);
        }

        .acad-all-card-body {
          padding: 16px 17px 18px;
          display: flex;
          flex-direction: column;
          flex: 1;
        }

        .acad-all-card-body h3 {
          font-family: var(--font-serif);
          color: var(--acad-brown);
          font-size: 19.5px;
          font-weight: 600;
          line-height: 1.28;
          margin: 0 0 7px;
        }

        .acad-all-card-desc {
          color: var(--acad-muted);
          font-size: 13.5px;
          line-height: 1.55;
          margin: 0 0 12px;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .acad-all-card-meta {
          margin-top: auto;
          padding-top: 11px;
          border-top: 1px solid var(--acad-border);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          margin-bottom: 13px;
        }

        .acad-all-dur {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          color: var(--acad-muted);
          font-size: 12.5px;
        }

        .acad-all-price {
          font-family: var(--font-serif);
          color: var(--acad-gold);
          font-size: 18.5px;
          font-weight: 700;
        }

        .acad-all-card-actions {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .acad-all-enroll-btn {
          position: relative;
          overflow: hidden;
          flex: 1;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 9px 14px;
          border-radius: 999px;
          background: linear-gradient(135deg, #4B2415 0%, #21150E 100%);
          color: #FFF6EA;
          border: 1px solid rgba(213, 164, 92, 0.55);
          font-size: 13px;
          font-weight: 700;
          text-decoration: none;
          transition: transform 0.25s ease, box-shadow 0.25s ease;
        }

        .acad-all-enroll-btn::before {
          content: "";
          position: absolute;
          top: 0;
          left: -120%;
          width: 65%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255, 246, 234, 0.28), transparent);
          transform: skewX(-20deg);
          transition: left 0.55s ease;
        }

        .acad-all-enroll-btn:hover::before {
          left: 140%;
        }

        .acad-all-enroll-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 8px 20px rgba(201, 149, 78, 0.34);
        }

        html[data-theme="dark"] .acad-all-enroll-btn {
          background: linear-gradient(135deg, #E2B46E 0%, #C9954E 100%);
          color: #100B08;
        }

        .acad-all-details-btn {
          padding: 8px 13px;
          border-radius: 999px;
          border: 1px solid var(--acad-border);
          color: var(--acad-brown);
          font-size: 12.5px;
          font-weight: 600;
          text-decoration: none;
          transition: all 0.25s ease;
        }

        .acad-all-details-btn:hover {
          border-color: var(--acad-gold);
          background: var(--acad-beige);
        }

        /* LOADING SKELETON */
        .acad-skeleton-card {
          border-radius: 18px;
          overflow: hidden;
          border: 1px solid var(--acad-border);
          background: var(--acad-surface);
        }

        .acad-skeleton-img {
          height: 182px;
          background: var(--acad-beige);
          animation: acadPulse 1.4s ease-in-out infinite;
        }

        .acad-skeleton-body {
          padding: 18px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .acad-skeleton-line {
          height: 13px;
          border-radius: 999px;
          background: var(--acad-beige);
          animation: acadPulse 1.4s ease-in-out infinite;
        }

        .acad-skeleton-line.wide {
          height: 18px;
          width: 75%;
        }

        .acad-skeleton-line.short {
          width: 48%;
        }

        @keyframes acadPulse {
          0%, 100% { opacity: 0.55; }
          50% { opacity: 0.95; }
        }

        /* ================================================================
           RESPONSIVE BREAKPOINTS
           ================================================================ */
        @media (max-width: 1180px) {
          .acad-all-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }

        @media (max-width: 1080px) {
          .acad-hero-stage {
            grid-template-columns: 1fr;
            text-align: center;
          }

          .acad-hero-copy {
            margin-inline: auto;
          }

          .acad-hero-cta-row {
            justify-content: center;
          }

          .acad-hero-center-right {
            justify-content: center;
            gap: 24px;
            flex-wrap: wrap;
          }

          .acad-hero-dark-sweep {
            width: 100%;
            height: 54%;
            top: auto;
            bottom: 0;
            clip-path: none;
            opacity: 0.28;
          }

          .acad-courses-layout,
          .acad-about-video-grid {
            grid-template-columns: 1fr;
          }

          .acad-gallery-row {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }

        @media (max-width: 900px) {
          .acad-all-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 720px) {
          .acad-features-row,
          .acad-phil-drawer {
            grid-template-columns: 1fr;
          }

          .acad-gallery-row {
            grid-template-columns: 1fr;
          }

          .acad-about-copy h2 {
            white-space: normal;
          }

          .acad-long-rule {
            display: none;
          }

          .acad-dream-script {
            color: var(--acad-gold);
          }

          .acad-carousel-shell {
            padding-inline: 12px;
          }

          .acad-arrow-prev {
            left: -6px;
          }

          .acad-arrow-next {
            right: -6px;
          }
        }

        @media (max-width: 580px) {
          .acad-all-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .acad-reveal {
            opacity: 1;
            transform: none;
            transition: none;
          }

          .acad-carousel-track {
            transition: none;
          }

          .acad-all-courses-section,
          .acad-all-card {
            animation: none;
          }
        }
      `}</style>
    </main>
  );
}
