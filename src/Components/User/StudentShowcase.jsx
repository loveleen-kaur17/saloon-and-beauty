import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  ChevronLeft,
  ChevronRight,
  Crown,
  Expand,
  Film,
  Flower2,
  GraduationCap,
  Heart,
  MoveHorizontal,
  Palette,
  Play,
  Quote,
  RotateCcw,
  Scissors,
  Sparkles,
  Star,
  UserRound,
  X,
} from "lucide-react";
import {
  AllCourse,
  GetAllEnrollments,
  GetAllInstructors,
  GetMyEnrollments,
} from "../../services/AdminService";
import { GetAllServices } from "../../services/AuthService";
import { BASE_URL } from "../../endpoints";
import EloraVideoPlayer from "../Common/EloraVideoPlayer";

const SHOWCASE_CATEGORIES = [
  { key: "All", label: "All", icon: Sparkles },
  { key: "Makeup", label: "Makeup", icon: Palette },
  { key: "Bridal", label: "Bridal", icon: Crown },
  { key: "Hair", label: "Hair", icon: Scissors },
  { key: "Nails", label: "Nails", icon: Sparkles },
  { key: "Skin Care", label: "Skin Care", icon: Flower2 },
];

const SHOWCASE_VIDEOS = [
  {
    src: "/videos/videoo.mp4",
    poster: "/images/courseabout.jpg",
    badge: "Academy Reel",
    category: "Bridal",
    title: "Creativity in Action",
    subtitle: "Live bridal and studio training inside Elora Beauty Academy.",
  },
  {
    src: "/videos/makeup.mp4",
    poster: "/images/makartistry.jpg",
    badge: "Makeup Lab",
    category: "Makeup",
    title: "Contour & Editorial Precision",
    subtitle: "Hands-on brushwork and skin-luminous foundation techniques.",
  },
  {
    src: "/videos/facemask.mp4",
    poster: "/images/facecare.jpg",
    badge: "Skin Therapy",
    category: "Skin Care",
    title: "Facial & Dermal Practice",
    subtitle: "Guided aesthetician rituals practiced by academy learners.",
  },
];

function extractList(res) {
  if (Array.isArray(res?.data?.data)) return res.data.data;
  if (Array.isArray(res?.data?.result)) return res.data.result;
  if (Array.isArray(res?.data?.reviews)) return res.data.reviews;
  if (Array.isArray(res?.data)) return res.data;
  return [];
}

function inferShowcaseCategory(record = {}) {
  const catText =
    typeof record.category === "object"
      ? record.category?.categoryName || ""
      : record.category || "";
  const haystack = `${catText} ${record.courseName || ""} ${
    record.serviceName || ""
  } ${record.description || ""}`.toLowerCase();

  if (haystack.includes("bridal")) return "Bridal";
  if (
    haystack.includes("nail") ||
    haystack.includes("manicure") ||
    haystack.includes("pedicure")
  ) {
    return "Nails";
  }
  if (haystack.includes("hair")) return "Hair";
  if (haystack.includes("skin") || haystack.includes("facial")) return "Skin Care";
  if (haystack.includes("makeup")) return "Makeup";
  return "Makeup";
}

function pickRelatedVideo(category) {
  return (
    SHOWCASE_VIDEOS.find((v) => v.category === category) || SHOWCASE_VIDEOS[0]
  );
}

export default function StudentShowcase() {
  const compareRef = useRef(null);
  const draggingRef = useRef(false);

  const [activeCategory, setActiveCategory] = useState("All");
  const [visibleCount, setVisibleCount] = useState(6);
  const [activeReelIdx, setActiveReelIdx] = useState(0);
  const [sliderPos, setSliderPos] = useState(50);

  // Selected portfolio detail modal state
  const [selectedPortfolioIdx, setSelectedPortfolioIdx] = useState(null);
  const [modalMediaIdx, setModalMediaIdx] = useState(0);

  // Live backend project state
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [courses, setCourses] = useState([]);
  const [services, setServices] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [reviewIdx, setReviewIdx] = useState(0);

  // Scroll smoothly to top on entry
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const loadShowcaseData = useCallback(async ({ resetLoading = false } = {}) => {
    try {
      if (resetLoading) {
        setLoading(true);
      }
      setFetchError("");

      const token = localStorage.getItem("token");
      const userType = Number(localStorage.getItem("userType"));

      // Public endpoints run for every visitor; authenticated enrollment fetch runs only when signed in
      const enrollmentPromise = token
        ? userType === 1
          ? GetAllEnrollments({})
          : GetMyEnrollments()
        : Promise.resolve({ data: { data: [] } });

      const [courseRes, instRes, srvRes, revRes, enrollRes] =
        await Promise.allSettled([
          AllCourse({}),
          GetAllInstructors(),
          GetAllServices(),
          axios.get(`${BASE_URL}/api/reviews/approved`),
          enrollmentPromise,
        ]);

      const loadedCourses =
        courseRes.status === "fulfilled"
          ? extractList(courseRes.value).filter((c) => c?.isDelete !== true)
          : [];
      const loadedInstructors =
        instRes.status === "fulfilled" ? extractList(instRes.value) : [];
      const loadedServices =
        srvRes.status === "fulfilled"
          ? extractList(srvRes.value).filter((s) => s?.isDelete !== true)
          : [];
      const loadedReviews =
        revRes.status === "fulfilled" ? extractList(revRes.value) : [];
      const loadedEnrollments =
        enrollRes.status === "fulfilled"
          ? extractList(enrollRes.value).filter(
              (e) => e?.isDelete !== true && e?.status !== "Cancelled"
            )
          : [];

      if (
        courseRes.status === "rejected" &&
        srvRes.status === "rejected" &&
        enrollRes.status === "rejected"
      ) {
        setFetchError(
          "Unable to connect to the Elora backend API right now. Please try again."
        );
      }

      setCourses(loadedCourses);
      setInstructors(loadedInstructors);
      setServices(loadedServices);
      setReviews(loadedReviews);
      setEnrollments(loadedEnrollments);
    } catch (err) {
      console.error("StudentShowcase load error:", err);
      setFetchError("Failed to load academy showcase records.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) loadShowcaseData();
    });
    return () => {
      active = false;
    };
  }, [loadShowcaseData]);

  // Build portfolio showcase items strictly from real backend database records
  const portfolioItems = useMemo(() => {
    const items = [];
    const instructorById = new Map();
    instructors.forEach((inst) => {
      if (inst?._id) instructorById.set(String(inst._id), inst);
    });

    const courseById = new Map();
    courses.forEach((crs) => {
      if (crs?._id) courseById.set(String(crs._id), crs);
    });

    // 1. Enrolled student work mapped to real enrollment + course + trainer records (when authenticated)
    enrollments.forEach((enr, idx) => {
      const courseObj =
        (enr.courseId && typeof enr.courseId === "object"
          ? enr.courseId
          : courseById.get(String(enr.courseId))) || null;

      const trainerId =
        enr.trainerId?._id || enr.trainerId || courseObj?.trainerId?._id || courseObj?.trainerId;
      const trainerObj =
        (enr.trainerId && typeof enr.trainerId === "object"
          ? enr.trainerId
          : instructorById.get(String(trainerId))) || null;

      const primaryImage =
        enr.portfolioImage ||
        enr.image ||
        courseObj?.image ||
        trainerObj?.profileImage ||
        trainerObj?.image ||
        "";

      if (!primaryImage) return;

      const category = inferShowcaseCategory(courseObj || enr);
      const relatedVideo = pickRelatedVideo(category);
      const galleryImages = [
        primaryImage,
        courseObj?.image,
        trainerObj?.profileImage || trainerObj?.image,
      ].filter((img, i, arr) => Boolean(img) && arr.indexOf(img) === i);

      items.push({
        id: `enroll-${enr._id || idx}`,
        recordType: "enrollment",
        studentId: enr.userId?._id || enr.userId || enr._id,
        studentName: enr.name || enr.userId?.name || "Enrolled Student",
        studentAvatar: enr.userId?.profileImage || "",
        title: courseObj?.courseName || enr.courseName || "Academy Coursework",
        courseName: courseObj?.courseName || enr.courseName || "Elora Program",
        trainerName:
          enr.trainerName || trainerObj?.name || "Elora Academy Faculty",
        category,
        description:
          courseObj?.description ||
          "Hands-on student work trained under certified Elora educators.",
        image: primaryImage,
        images: galleryImages,
        videoUrl: enr.videoUrl || relatedVideo?.src || "",
        videoPoster: relatedVideo?.poster || primaryImage,
        courseId: courseObj?._id || null,
        size: idx % 3 === 0 ? "tall" : idx % 3 === 1 ? "medium" : "wide",
      });
    });

    // 2. Live Academy Courses from database (each course paired with its assigned educator & studio visual)
    courses.forEach((course, idx) => {
      if (!course?.image) return;
      const trainerId = course.trainerId?._id || course.trainerId;
      const trainerObj =
        (course.trainerId && typeof course.trainerId === "object"
          ? course.trainerId
          : instructorById.get(String(trainerId))) || null;

      const category = inferShowcaseCategory(course);
      const relatedVideo = pickRelatedVideo(category);
      const matchingService = services.find(
        (s) => inferShowcaseCategory(s) === category && s.image
      );

      const galleryImages = [
        course.image,
        matchingService?.image,
        trainerObj?.profileImage || trainerObj?.image,
      ].filter((img, i, arr) => Boolean(img) && arr.indexOf(img) === i);

      items.push({
        id: `course-${course._id || idx}`,
        recordType: "course",
        studentId: trainerObj?._id || course._id,
        studentName:
          trainerObj?.name || course.trainerName || "Elora Academy Cohort",
        studentAvatar: trainerObj?.profileImage || trainerObj?.image || "",
        title: course.courseName || "Beauty Academy Program",
        courseName: course.courseName || "Certification Course",
        trainerName:
          trainerObj?.name || course.trainerName || "Elora Faculty",
        category,
        description:
          course.description ||
          "Practical studio portfolio crafted in our certified academy training.",
        image: course.image,
        images: galleryImages,
        videoUrl: course.videoUrl || relatedVideo?.src || "",
        videoPoster: relatedVideo?.poster || course.image,
        courseId: course._id,
        size: idx % 3 === 0 ? "tall" : "medium",
      });
    });

    // 3. Live Beauty Treatments / Studio Works from public Services database
    services.forEach((srv, idx) => {
      if (!srv?.image) return;
      const category = inferShowcaseCategory(srv);
      const relatedVideo = pickRelatedVideo(category);
      const instructor = instructors[idx % Math.max(1, instructors.length)] || null;

      items.push({
        id: `service-${srv._id || idx}`,
        recordType: "studio",
        studentId: instructor?._id || srv._id,
        studentName: instructor?.name || "Elora Studio Artist",
        studentAvatar: instructor?.profileImage || instructor?.image || "",
        title: srv.serviceName || "Elora Studio Craft",
        courseName: `${category} Studio Craft`,
        trainerName: instructor?.name || "Elora Faculty",
        category,
        description:
          srv.description ||
          "Signature Elora beauty technique demonstrated in our salon & academy.",
        image: srv.image,
        images: [srv.image],
        videoUrl: relatedVideo?.src || "",
        videoPoster: relatedVideo?.poster || srv.image,
        courseId: null,
        size: idx % 2 === 0 ? "medium" : "wide",
      });
    });

    return items;
  }, [enrollments, courses, services, instructors]);

  const filteredPortfolio = useMemo(() => {
    if (activeCategory === "All") return portfolioItems;
    return portfolioItems.filter((item) => item.category === activeCategory);
  }, [portfolioItems, activeCategory]);

  const visiblePortfolio = useMemo(
    () => filteredPortfolio.slice(0, visibleCount),
    [filteredPortfolio, visibleCount]
  );

  // Before / After draggable slider pointer & touch handlers
  const updateSliderFromClientX = useCallback((clientX) => {
    const el = compareRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSliderPos(Math.max(8, Math.min(92, pct)));
  }, []);

  useEffect(() => {
    const handlePointerMove = (e) => {
      if (!draggingRef.current) return;
      updateSliderFromClientX(e.clientX);
    };

    const handlePointerUp = () => {
      draggingRef.current = false;
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
    };
  }, [updateSliderFromClientX]);

  // Portfolio Details Modal handlers + Escape/Arrow navigation
  const openPortfolioDetails = useCallback(
    (item) => {
      const idx = filteredPortfolio.findIndex((x) => x.id === item?.id);
      setSelectedPortfolioIdx(idx >= 0 ? idx : 0);
      setModalMediaIdx(0);
    },
    [filteredPortfolio]
  );

  const closePortfolioDetails = useCallback(() => {
    setSelectedPortfolioIdx(null);
    setModalMediaIdx(0);
  }, []);

  const showPrevPortfolio = useCallback(() => {
    setModalMediaIdx(0);
    setSelectedPortfolioIdx((prev) => {
      if (prev === null || filteredPortfolio.length === 0) return prev;
      return prev <= 0 ? filteredPortfolio.length - 1 : prev - 1;
    });
  }, [filteredPortfolio.length]);

  const showNextPortfolio = useCallback(() => {
    setModalMediaIdx(0);
    setSelectedPortfolioIdx((prev) => {
      if (prev === null || filteredPortfolio.length === 0) return prev;
      return prev >= filteredPortfolio.length - 1 ? 0 : prev + 1;
    });
  }, [filteredPortfolio.length]);

  useEffect(() => {
    if (selectedPortfolioIdx === null) return undefined;

    const onKeyDown = (e) => {
      if (e.key === "Escape") closePortfolioDetails();
      else if (e.key === "ArrowLeft") showPrevPortfolio();
      else if (e.key === "ArrowRight") showNextPortfolio();
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [
    selectedPortfolioIdx,
    closePortfolioDetails,
    showPrevPortfolio,
    showNextPortfolio,
  ]);

  const activePortfolio =
    selectedPortfolioIdx !== null
      ? filteredPortfolio[selectedPortfolioIdx] || null
      : null;

  // Achievement cards strictly reflecting real backend data
  const achievementCards = useMemo(
    () => [
      {
        icon: GraduationCap,
        value: courses.length > 0 ? String(courses.length) : "0",
        label: "Academy Courses",
        sub: "Active Curriculum",
      },
      {
        icon: Award,
        value: instructors.length > 0 ? String(instructors.length) : "0",
        label: "Expert Trainers",
        sub: "Certified Educators",
      },
      {
        icon: Crown,
        value: reviews.length > 0 ? String(reviews.length) : "0",
        label: "Approved Reviews",
        sub: "Verified Feedback",
      },
      {
        icon: Heart,
        value: services.length > 0 ? String(services.length) : "0",
        label: "Studio Specialties",
        sub: "Practice Disciplines",
      },
    ],
    [courses.length, instructors.length, reviews.length, services.length]
  );

  const activeReview = reviews[reviewIdx] || null;
  const activeRating = activeReview
    ? Math.max(0, Math.min(5, Number(activeReview.rating) || 0))
    : 0;

  const activeReel = SHOWCASE_VIDEOS[activeReelIdx] || SHOWCASE_VIDEOS[0];

  // Featured stage items pulled dynamically from filtered real portfolio items (no hardcoded static card array)
  const featuredPrimary = filteredPortfolio[0] || portfolioItems[0] || null;
  const featuredNails =
    filteredPortfolio.find((i) => i.category === "Nails") ||
    filteredPortfolio[1] ||
    null;
  const featuredHair =
    filteredPortfolio.find((i) => i.category === "Hair") ||
    filteredPortfolio[2] ||
    null;
  const featuredMakeup =
    filteredPortfolio.find((i) => i.category === "Makeup") ||
    filteredPortfolio[3] ||
    null;

  return (
    <main className="elora-showcase-page">
      {/* ====================================================================
          1. HERO SECTION — MATCHING REFERENCE IN LIGHT & DARK MODES
         ==================================================================== */}
      <section className="ss-hero">
        <div className="ss-hero-bg" aria-hidden="true">
          <div className="ss-hero-glow-right" />
          <svg
            className="ss-hero-curves"
            viewBox="0 0 1440 420"
            preserveAspectRatio="none"
            fill="none"
          >
            <path
              d="M-40 310 C 320 205, 820 405, 1480 185"
              stroke="url(#ssGoldCurve)"
              strokeWidth="1.5"
              opacity="0.7"
            />
            <path
              d="M120 390 C 560 285, 980 420, 1490 260"
              stroke="url(#ssGoldCurve)"
              strokeWidth="1.1"
              opacity="0.5"
            />
            <defs>
              <linearGradient id="ssGoldCurve" x1="0" y1="0" x2="1440" y2="0">
                <stop offset="0%" stopColor="#C9954E" stopOpacity="0.15" />
                <stop offset="50%" stopColor="#E7BC78" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#C9954E" stopOpacity="0.25" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        <span className="ss-petal ss-petal-a" aria-hidden="true" />
        <span className="ss-petal ss-petal-b" aria-hidden="true" />
        <span className="ss-petal ss-petal-c" aria-hidden="true" />

        <div className="up-container ss-hero-container">
          <div className="ss-hero-left">
            <Link to="/beauty" className="ss-back-pill">
              <ArrowLeft size={14} />
              <span>Back to Academy</span>
            </Link>

            <div className="ss-eyebrow">
              <span className="ss-eyebrow-line" />
              <span>OUR STUDENTS, OUR PRIDE</span>
              <span className="ss-eyebrow-line" />
            </div>

            <h1 className="ss-hero-title">
              Student <em>Showcase</em>
            </h1>

            <p className="ss-hero-subtitle">
              Every masterpiece begins with learning. Explore the creativity,
              passion and talent crafted inside Elora Beauty Academy.
            </p>

            <div className="ss-hero-cta-row">
              <button
                type="button"
                className="ss-shimmer-btn"
                onClick={() =>
                  document
                    .getElementById("showcase-gallery")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
              >
                <span>Explore Student Work</span>
                <ArrowRight size={15} />
              </button>

              <button
                type="button"
                className="ss-outline-pill"
                onClick={() =>
                  document
                    .getElementById("showcase-reels")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
              >
                <Play size={13} fill="currentColor" />
                <span>Watch Reels</span>
              </button>
            </div>
          </div>

          <div className="ss-hero-right">
            <div className="ss-hero-portrait-frame">
              <img
                src="/images/imghome1.jpg"
                alt="Elora Beauty Academy bridal makeup showcase model"
              />
            </div>

            <svg
              className="ss-floral-ornament"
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
                fill="#E8A99A"
                fillOpacity="0.34"
              />
              <circle cx="80" cy="116" r="14" fill="#F2BEB3" fillOpacity="0.35" />
              <circle cx="80" cy="116" r="5" fill="#D6A04B" fillOpacity="0.65" />
            </svg>
          </div>
        </div>
      </section>

      {/* ====================================================================
          2. CATEGORY FILTER BAR + 4-COLUMN EDITORIAL STAGE
         ==================================================================== */}
      <section className="ss-stage-section" id="showcase-gallery">
        <div className="up-container">
          <div
            className="ss-filter-bar"
            role="tablist"
            aria-label="Filter student showcase by beauty specialty"
          >
            {SHOWCASE_CATEGORIES.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={activeCategory === key}
                className={`ss-filter-pill ${
                  activeCategory === key ? "active" : ""
                }`}
                onClick={() => {
                  setActiveCategory(key);
                  setVisibleCount(6);
                }}
              >
                <Icon size={14} />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {/* 4-COLUMN EDITORIAL HIGHLIGHT STAGE (POPULATED FROM REAL RECORDS) */}
          {portfolioItems.length > 0 && (
            <div className="ss-editorial-grid">
              {/* COLUMN 1 */}
              <div className="ss-editorial-col">
                {featuredPrimary && (
                  <button
                    type="button"
                    className="ss-tile ss-tile-square"
                    onClick={() => openPortfolioDetails(featuredPrimary)}
                  >
                    <img
                      src={featuredPrimary.image}
                      alt={featuredPrimary.title}
                      loading="lazy"
                    />
                    <span className="ss-tile-tag">
                      {featuredPrimary.category}
                    </span>
                    <div className="ss-tile-caption">
                      <strong>{featuredPrimary.title}</strong>
                      <span>{featuredPrimary.studentName}</span>
                    </div>
                  </button>
                )}

                {featuredNails && (
                  <button
                    type="button"
                    className="ss-tile ss-tile-short"
                    onClick={() => openPortfolioDetails(featuredNails)}
                  >
                    <img
                      src={featuredNails.image}
                      alt={featuredNails.title}
                      loading="lazy"
                    />
                    <span className="ss-tile-tag">{featuredNails.category}</span>
                    <div className="ss-tile-caption">
                      <strong>{featuredNails.title}</strong>
                      <span>{featuredNails.studentName}</span>
                    </div>
                  </button>
                )}
              </div>

              {/* COLUMN 2: INTERACTIVE BEFORE & AFTER SLIDER */}
              <div className="ss-editorial-col ss-before-after-col">
                <div
                  ref={compareRef}
                  className="ss-compare-card"
                  role="slider"
                  tabIndex={0}
                  aria-label="Before and After makeup transformation comparison"
                  aria-valuemin={8}
                  aria-valuemax={92}
                  aria-valuenow={Math.round(sliderPos)}
                  onPointerDown={(e) => {
                    draggingRef.current = true;
                    updateSliderFromClientX(e.clientX);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowLeft")
                      setSliderPos((p) => Math.max(8, p - 4));
                    else if (e.key === "ArrowRight")
                      setSliderPos((p) => Math.min(92, p + 4));
                  }}
                >
                  <img
                    src="/images/bridalmakeup.jpg"
                    alt="After luxury bridal makeup transformation"
                    className="ss-compare-img"
                    draggable={false}
                  />

                  <div
                    className="ss-compare-before"
                    style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
                  >
                    <img
                      src="/images/imghome2.jpg"
                      alt="Before natural skin prep look"
                      className="ss-compare-img ss-compare-img-before"
                      draggable={false}
                    />
                  </div>

                  <div
                    className="ss-compare-divider"
                    style={{ left: `${sliderPos}%` }}
                    aria-hidden="true"
                  >
                    <span className="ss-compare-handle">
                      <MoveHorizontal size={16} />
                    </span>
                  </div>

                  <span className="ss-compare-label is-before">Before</span>
                  <span className="ss-compare-label is-after">After</span>
                </div>
              </div>

              {/* COLUMN 3 */}
              <div className="ss-editorial-col">
                {featuredHair && (
                  <button
                    type="button"
                    className="ss-tile ss-tile-square"
                    onClick={() => openPortfolioDetails(featuredHair)}
                  >
                    <img
                      src={featuredHair.image}
                      alt={featuredHair.title}
                      loading="lazy"
                    />
                    <span className="ss-tile-tag">{featuredHair.category}</span>
                    <div className="ss-tile-caption">
                      <strong>{featuredHair.title}</strong>
                      <span>{featuredHair.studentName}</span>
                    </div>
                  </button>
                )}

                {featuredMakeup && (
                  <button
                    type="button"
                    className="ss-tile ss-tile-short"
                    onClick={() => openPortfolioDetails(featuredMakeup)}
                  >
                    <img
                      src={featuredMakeup.image}
                      alt={featuredMakeup.title}
                      loading="lazy"
                    />
                    <span className="ss-tile-tag">
                      {featuredMakeup.category}
                    </span>
                    <div className="ss-tile-caption">
                      <strong>{featuredMakeup.title}</strong>
                      <span>{featuredMakeup.studentName}</span>
                    </div>
                  </button>
                )}
              </div>

              {/* COLUMN 4: TALL MUTED AUTOPLAY REEL */}
              <div className="ss-editorial-col ss-reel-featured-col">
                <div className="ss-featured-reel-card">
                  <EloraVideoPlayer
                    key={activeReel.src}
                    src={activeReel.src}
                    poster={activeReel.poster}
                    badge={activeReel.badge}
                    aspectRatio="9 / 14"
                    loop
                  />

                  <div className="ss-featured-reel-overlay">
                    <strong>{activeReel.title}</strong>
                    <button
                      type="button"
                      className="ss-reel-jump"
                      onClick={() =>
                        document
                          .getElementById("showcase-reels")
                          ?.scrollIntoView({ behavior: "smooth" })
                      }
                    >
                      <span>Watch Our Students&apos; Work</span>
                      <ArrowRight size={13} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* FULL STUDENT PORTFOLIO GALLERY (GUARANTEED VISIBLE WHILE SCROLLING) */}
          <div className="ss-masonry-header">
            <div>
              <h2>
                Student Portfolio <em>Gallery</em>
              </h2>
              <p>
                {loading
                  ? "Fetching portfolio and academy works from backend..."
                  : `Displaying ${visiblePortfolio.length} of ${
                      filteredPortfolio.length
                    } ${
                      filteredPortfolio.length === 1 ? "portfolio" : "portfolios"
                    } in ${activeCategory}.`}
              </p>
            </div>
          </div>

          {loading ? (
            <div className="ss-grid-gallery" aria-label="Loading portfolios">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="ss-skeleton-card">
                  <div className="ss-skeleton-media" />
                  <div className="ss-skeleton-body">
                    <div className="ss-skeleton-line wide" />
                    <div className="ss-skeleton-line" />
                    <div className="ss-skeleton-line short" />
                  </div>
                </div>
              ))}
            </div>
          ) : fetchError ? (
            <div className="ss-state-panel">
              <Sparkles size={28} />
              <h3>Unable to Load Showcase Data</h3>
              <p>{fetchError}</p>
              <button
                type="button"
                className="ss-shimmer-btn"
                onClick={() => loadShowcaseData({ resetLoading: true })}
              >
                <RotateCcw size={14} />
                <span>Retry</span>
              </button>
            </div>
          ) : filteredPortfolio.length === 0 ? (
            <div className="ss-state-panel">
              <GraduationCap size={30} />
              <h3>
                No Approved Portfolios in &ldquo;{activeCategory}&rdquo; Yet
              </h3>
              <p>
                No portfolio items matched this category in the connected
                database. Choose another specialty or view all available academy
                works.
              </p>
              {activeCategory !== "All" && (
                <button
                  type="button"
                  className="ss-shimmer-btn"
                  onClick={() => {
                    setActiveCategory("All");
                    setVisibleCount(6);
                  }}
                >
                  <span>Show All Categories</span>
                  <ArrowRight size={14} />
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="ss-grid-gallery" key={activeCategory}>
                {visiblePortfolio.map((item, idx) => (
                  <article
                    key={item.id}
                    className="ss-portfolio-card"
                    style={{ animationDelay: `${(idx % 6) * 55}ms` }}
                  >
                    <div className="ss-portfolio-media">
                      <img
                        src={item.image}
                        alt={item.title}
                        loading="lazy"
                      />

                      <span className="ss-masonry-badge">{item.category}</span>

                      {item.videoUrl && (
                        <span className="ss-video-chip" title="Includes Reel">
                          <Film size={12} />
                          <span>Reel</span>
                        </span>
                      )}

                      <button
                        type="button"
                        className="ss-masonry-expand"
                        onClick={() => openPortfolioDetails(item)}
                        aria-label={`Inspect ${item.title}`}
                      >
                        <Expand size={14} />
                      </button>
                    </div>

                    <div className="ss-portfolio-body">
                      <div className="ss-student-row">
                        <div className="ss-student-avatar">
                          {item.studentAvatar ? (
                            <img
                              src={item.studentAvatar}
                              alt={item.studentName}
                            />
                          ) : (
                            <UserRound size={15} />
                          )}
                        </div>
                        <div className="ss-student-meta">
                          <strong>{item.studentName}</strong>
                          <span>{item.courseName}</span>
                        </div>
                      </div>

                      <h3 className="ss-portfolio-title">{item.title}</h3>
                      <p className="ss-portfolio-desc">{item.description}</p>

                      <div className="ss-portfolio-actions">
                        <button
                          type="button"
                          className="ss-view-portfolio-btn"
                          onClick={() => openPortfolioDetails(item)}
                        >
                          <span>View Portfolio</span>
                          <ArrowRight size={14} />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {visibleCount < filteredPortfolio.length && (
                <div className="ss-load-more-wrap">
                  <button
                    type="button"
                    className="ss-shimmer-btn"
                    onClick={() => setVisibleCount((prev) => prev + 6)}
                  >
                    <span>
                      Load More Showcase (
                      {filteredPortfolio.length - visibleCount} more)
                    </span>
                    <ArrowRight size={15} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* ====================================================================
          3. STUDENT VIDEO REELS (VIEWPORT MUTED AUTOPLAY, PAUSES OFF-SCREEN)
         ==================================================================== */}
      <section className="ss-reels-section" id="showcase-reels">
        <div className="up-container">
          <div className="ss-section-heading">
            <div className="ss-eyebrow">
              <span className="ss-eyebrow-line" />
              <span>IN THE STUDIO</span>
              <span className="ss-eyebrow-line" />
            </div>
            <h2>
              Creativity <em>in Motion</em>
            </h2>
            <p>
              Videos automatically preview muted when visible on screen and
              pause when scrolling away.
            </p>
          </div>

          <div className="ss-reels-grid">
            {SHOWCASE_VIDEOS.map((vid, idx) => (
              <div
                key={vid.src}
                className={`ss-reel-wrap ${
                  idx === activeReelIdx ? "is-selected" : ""
                }`}
                onClick={() => setActiveReelIdx(idx)}
              >
                <EloraVideoPlayer
                  src={vid.src}
                  poster={vid.poster}
                  badge={vid.badge}
                  title={vid.title}
                  subtitle={vid.subtitle}
                  aspectRatio="16 / 10"
                  loop
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          4. TESTIMONIALS & ACHIEVEMENTS SPLIT CARD
         ==================================================================== */}
      <section className="ss-social-proof-section">
        <div className="up-container">
          <div className="ss-proof-panel">
            <div className="ss-testimonial-col">
              <div className="ss-testimonial-head">
                <Quote size={20} className="ss-quote-mark" />
                <h3>What Our Students Say</h3>
              </div>

              {loading ? (
                <p className="ss-review-empty">Loading verified reviews...</p>
              ) : activeReview ? (
                <div className="ss-testimonial-card">
                  <div className="ss-testimonial-avatar">
                    {activeReview.user?.profileImage ? (
                      <img
                        src={activeReview.user.profileImage}
                        alt={
                          activeReview.user?.name ||
                          activeReview.userName ||
                          "Student"
                        }
                      />
                    ) : (
                      <span>
                        {(
                          activeReview.user?.name ||
                          activeReview.userName ||
                          activeReview.name ||
                          "E"
                        )
                          .charAt(0)
                          .toUpperCase()}
                      </span>
                    )}
                  </div>

                  <div className="ss-testimonial-content">
                    <p>
                      “{activeReview.comment || activeReview.review || ""}”
                    </p>
                    <div className="ss-testimonial-meta">
                      <div>
                        <strong>
                          —{" "}
                          {activeReview.user?.name ||
                            activeReview.userName ||
                            activeReview.name ||
                            "Elora Learner"}
                        </strong>
                        <span>
                          {activeReview.courseName || "Elora Beauty Academy"}
                        </span>
                      </div>

                      <div
                        className="ss-stars"
                        aria-label={`${activeRating} out of 5 stars`}
                      >
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            size={14}
                            fill={i < activeRating ? "currentColor" : "none"}
                          />
                        ))}
                      </div>
                    </div>

                    {reviews.length > 1 && (
                      <div className="ss-review-nav">
                        <button
                          type="button"
                          onClick={() =>
                            setReviewIdx((p) =>
                              p <= 0 ? reviews.length - 1 : p - 1
                            )
                          }
                          aria-label="Previous testimonial"
                        >
                          <ChevronLeft size={15} />
                        </button>
                        <span>
                          {reviewIdx + 1} / {reviews.length}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setReviewIdx((p) =>
                              p >= reviews.length - 1 ? 0 : p + 1
                            )
                          }
                          aria-label="Next testimonial"
                        >
                          <ChevronRight size={15} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="ss-review-empty-box">
                  <p>
                    Approved testimonials from the academy database will appear
                    here automatically.
                  </p>
                </div>
              )}
            </div>

            <div className="ss-proof-divider" aria-hidden="true" />

            <div className="ss-achievements-col">
              {achievementCards.map(({ icon: Icon, value, label, sub }) => (
                <div key={label} className="ss-achieve-item">
                  <div className="ss-achieve-circle">
                    <Icon size={21} />
                  </div>
                  <strong>{value}</strong>
                  <span>{label}</span>
                  <small>{sub}</small>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          5. BOTTOM ENROLLMENT CTA BANNER
         ==================================================================== */}
      <section className="ss-cta-section">
        <div className="up-container">
          <div className="ss-cta-banner">
            <div className="ss-cta-copy">
              <h2>Be a Part of Our Beauty Academy</h2>
              <p>Learn. Practice. Grow.</p>
              <div className="ss-cta-buttons">
                <Link
                  to={
                    courses[0]?._id
                      ? `/enrollstudent/${courses[0]._id}`
                      : "/beauty#courses"
                  }
                  className="ss-shimmer-btn"
                >
                  <span>Enroll Now</span>
                  <ArrowRight size={15} />
                </Link>

                <Link to="/beauty" className="ss-cta-back-link">
                  <ArrowLeft size={14} />
                  <span>Back to Academy</span>
                </Link>
              </div>
            </div>

            <div className="ss-cta-visual">
              <img
                src="/images/galll3.jpg"
                alt="Elora Beauty Academy studio practice"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          PORTFOLIO DETAILS MODAL (IMAGES + VIDEO + PREV/NEXT + ESCAPE)
         ==================================================================== */}
      {activePortfolio && (
        <div
          className="ss-lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={activePortfolio.title}
          onClick={closePortfolioDetails}
        >
          <div
            className="ss-lightbox-box"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="ss-lightbox-close"
              onClick={closePortfolioDetails}
              aria-label="Close portfolio details"
            >
              <X size={20} />
            </button>

            {filteredPortfolio.length > 1 && (
              <button
                type="button"
                className="ss-lightbox-arrow is-prev"
                onClick={showPrevPortfolio}
                aria-label="Previous portfolio"
              >
                <ChevronLeft size={22} />
              </button>
            )}

            <div className="ss-modal-grid">
              {/* MEDIA VIEWPORT (IMAGES + VIDEO REEL SWITCHER) */}
              <div className="ss-modal-media-col">
                <div className="ss-lightbox-media">
                  {activePortfolio.videoUrl &&
                  modalMediaIdx === activePortfolio.images.length ? (
                    <div className="ss-modal-video-wrap">
                      <EloraVideoPlayer
                        src={activePortfolio.videoUrl}
                        poster={activePortfolio.videoPoster}
                        badge={`${activePortfolio.category} Reel`}
                        aspectRatio="16 / 10"
                        loop
                      />
                    </div>
                  ) : (
                    <img
                      src={
                        activePortfolio.images[modalMediaIdx] ||
                        activePortfolio.image
                      }
                      alt={activePortfolio.title}
                    />
                  )}
                </div>

                {(activePortfolio.images.length > 1 ||
                  Boolean(activePortfolio.videoUrl)) && (
                  <div className="ss-modal-thumbs">
                    {activePortfolio.images.map((imgUrl, idx) => (
                      <button
                        key={imgUrl + idx}
                        type="button"
                        className={`ss-modal-thumb ${
                          modalMediaIdx === idx ? "active" : ""
                        }`}
                        onClick={() => setModalMediaIdx(idx)}
                      >
                        <img src={imgUrl} alt="" />
                      </button>
                    ))}

                    {activePortfolio.videoUrl && (
                      <button
                        type="button"
                        className={`ss-modal-thumb is-video-tab ${
                          modalMediaIdx === activePortfolio.images.length
                            ? "active"
                            : ""
                        }`}
                        onClick={() =>
                          setModalMediaIdx(activePortfolio.images.length)
                        }
                      >
                        <Play size={16} fill="currentColor" />
                        <span>Reel</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* PORTFOLIO METADATA SIDEBAR */}
              <div className="ss-modal-info-col">
                <span className="ss-lightbox-cat">
                  {activePortfolio.category}
                </span>

                <h3>{activePortfolio.title}</h3>

                <div className="ss-modal-student">
                  <div className="ss-student-avatar">
                    {activePortfolio.studentAvatar ? (
                      <img
                        src={activePortfolio.studentAvatar}
                        alt={activePortfolio.studentName}
                      />
                    ) : (
                      <UserRound size={16} />
                    )}
                  </div>
                  <div>
                    <strong>{activePortfolio.studentName}</strong>
                    <span>{activePortfolio.courseName}</span>
                  </div>
                </div>

                <p className="ss-modal-desc">{activePortfolio.description}</p>

                <div className="ss-modal-meta-list">
                  <div>
                    <span>Category</span>
                    <strong>{activePortfolio.category}</strong>
                  </div>
                  <div>
                    <span>Mentor / Lead</span>
                    <strong>{activePortfolio.trainerName}</strong>
                  </div>
                  <div>
                    <span>Media Items</span>
                    <strong>
                      {activePortfolio.images.length}{" "}
                      {activePortfolio.images.length === 1 ? "Photo" : "Photos"}
                      {activePortfolio.videoUrl ? " · 1 Video Reel" : ""}
                    </strong>
                  </div>
                </div>

                <div className="ss-modal-footer-btns">
                  {activePortfolio.courseId && (
                    <Link
                      to={`/coursedetails/${activePortfolio.courseId}`}
                      className="ss-shimmer-btn"
                      onClick={closePortfolioDetails}
                    >
                      <span>View Course</span>
                      <ArrowRight size={14} />
                    </Link>
                  )}

                  {filteredPortfolio.length > 1 && (
                    <div className="ss-modal-pager">
                      <button
                        type="button"
                        onClick={showPrevPortfolio}
                        aria-label="Previous portfolio item"
                      >
                        <ChevronLeft size={16} />
                        <span>Prev</span>
                      </button>
                      <span>
                        {selectedPortfolioIdx + 1} / {filteredPortfolio.length}
                      </span>
                      <button
                        type="button"
                        onClick={showNextPortfolio}
                        aria-label="Next portfolio item"
                      >
                        <span>Next</span>
                        <ChevronRight size={16} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {filteredPortfolio.length > 1 && (
              <button
                type="button"
                className="ss-lightbox-arrow is-next"
                onClick={showNextPortfolio}
                aria-label="Next portfolio"
              >
                <ChevronRight size={22} />
              </button>
            )}
          </div>
        </div>
      )}

      <style>{`
        /* ================================================================
           LIGHT MODE TOKENS (Warm Beige, Ivory, Champagne Gold, Dark Brown)
           ================================================================ */
        .elora-showcase-page {
          --ss-bg: #FFF6EA;
          --ss-bg-alt: #F6E6D2;
          --ss-surface: #FFF9F1;
          --ss-surface-card: #FFFFFF;
          --ss-text: #352014;
          --ss-muted: #6E4F3B;
          --ss-gold: #C9954E;
          --ss-gold-bright: #E7BC78;
          --ss-border: rgba(201, 149, 78, 0.36);
          --ss-pill-bg: #FFF8EE;
          --ss-pill-active-bg: linear-gradient(135deg, #352014 0%, #57331D 100%);
          --ss-pill-active-text: #FFF6EA;
          --ss-shadow: 0 14px 36px rgba(53, 32, 20, 0.11);
          --ss-glow: 0 16px 40px rgba(201, 149, 78, 0.28);
          background: var(--ss-bg);
          color: var(--ss-text);
          overflow-x: clip;
          scroll-behavior: smooth;
        }

        /* ================================================================
           DARK MODE TOKENS (Deep Black, Dark Chocolate, Metallic Gold, Cream)
           ================================================================ */
        html[data-theme="dark"] .elora-showcase-page {
          --ss-bg: #100B08;
          --ss-bg-alt: #1C120C;
          --ss-surface: #21150E;
          --ss-surface-card: #281A12;
          --ss-text: #F8E9D5;
          --ss-muted: #D8C3AA;
          --ss-gold: #D5A45C;
          --ss-gold-bright: #F4CF8E;
          --ss-border: rgba(213, 164, 92, 0.4);
          --ss-pill-bg: #261810;
          --ss-pill-active-bg: linear-gradient(135deg, #F0CB8B 0%, #C9954E 100%);
          --ss-pill-active-text: #241106;
          --ss-shadow: 0 18px 46px rgba(0, 0, 0, 0.55);
          --ss-glow: 0 18px 44px rgba(213, 164, 92, 0.34);
        }

        @keyframes ssCardReveal {
          from {
            opacity: 0.01;
            transform: translateY(14px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* ---- 1. HERO SECTION ---- */
        .ss-hero {
          position: relative;
          background: linear-gradient(135deg, var(--ss-bg) 0%, var(--ss-bg-alt) 58%, var(--ss-bg) 100%);
          padding: clamp(26px, 3.6vw, 44px) 0 clamp(26px, 3.4vw, 38px);
          overflow: hidden;
        }

        .ss-hero-bg {
          position: absolute;
          inset: 0;
          pointer-events: none;
        }

        .ss-hero-glow-right {
          position: absolute;
          top: -15%;
          right: -6%;
          width: 52%;
          height: 130%;
          background: radial-gradient(circle at 60% 45%, rgba(201, 149, 78, 0.28) 0%, transparent 68%);
        }

        .ss-hero-curves {
          position: absolute;
          inset: auto 0 0 0;
          width: 100%;
          height: 360px;
        }

        .ss-petal {
          position: absolute;
          width: 15px;
          height: 22px;
          border-radius: 75% 25% 70% 30%;
          background: linear-gradient(135deg, #F5CEC3 0%, #D5A45C 100%);
          opacity: 0.65;
          pointer-events: none;
          animation: ssPetalFloat 5.4s ease-in-out infinite alternate;
        }

        .ss-petal-a { top: 20%; left: 48%; animation-delay: 0s; }
        .ss-petal-b { top: 68%; left: 4%; animation-delay: 1.2s; }
        .ss-petal-c { bottom: 16%; right: 6%; animation-delay: 2.1s; }

        @keyframes ssPetalFloat {
          from { transform: translateY(0) rotate(14deg); }
          to { transform: translateY(-14px) rotate(32deg); }
        }

        .ss-hero-container {
          position: relative;
          z-index: 2;
          display: grid;
          grid-template-columns: 1.15fr 0.85fr;
          align-items: center;
          gap: clamp(20px, 3vw, 44px);
        }

        .ss-back-pill {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 7px 15px;
          border-radius: 999px;
          background: var(--ss-pill-bg);
          border: 1px solid var(--ss-border);
          color: var(--ss-text);
          font-size: 12.5px;
          font-weight: 600;
          text-decoration: none;
          margin-bottom: 18px;
          transition: transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
        }

        .ss-back-pill:hover {
          transform: translateX(-3px);
          border-color: var(--ss-gold);
          box-shadow: var(--ss-glow);
        }

        .ss-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          font-size: 11.5px;
          font-weight: 700;
          letter-spacing: 2.2px;
          text-transform: uppercase;
          color: var(--ss-muted);
          margin-bottom: 10px;
        }

        .ss-eyebrow-line {
          width: 24px;
          height: 1px;
          background: var(--ss-gold);
        }

        .ss-hero-title {
          font-family: var(--font-serif);
          font-size: clamp(38px, 4.8vw, 60px);
          font-weight: 600;
          line-height: 1.05;
          margin: 0 0 14px;
          color: var(--ss-text);
        }

        .ss-hero-title em {
          font-style: italic;
          font-weight: 500;
          background: linear-gradient(135deg, #D5A45C 0%, #B4792B 60%, #8E5B1E 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        html[data-theme="dark"] .ss-hero-title em {
          background: linear-gradient(135deg, #FAE2B2 0%, #D5A45C 65%, #AA732E 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .ss-hero-subtitle {
          font-size: 16px;
          line-height: 1.68;
          color: var(--ss-muted);
          max-width: 500px;
          margin: 0 0 22px;
        }

        .ss-hero-cta-row {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 12px;
        }

        .ss-shimmer-btn {
          position: relative;
          overflow: hidden;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 12px 24px;
          border-radius: 999px;
          border: 1px solid rgba(255, 244, 222, 0.55);
          background: linear-gradient(135deg, #E8BE76 0%, #C68D42 100%);
          color: #241106;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          text-decoration: none;
          box-shadow: 0 10px 24px rgba(198, 141, 66, 0.3);
          transition: transform 0.25s ease, box-shadow 0.25s ease;
        }

        .ss-shimmer-btn::after {
          content: "";
          position: absolute;
          top: 0;
          left: -80%;
          width: 60%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.45), transparent);
          transform: skewX(-20deg);
          transition: left 0.55s ease;
        }

        .ss-shimmer-btn:hover::after { left: 130%; }
        .ss-shimmer-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 14px 30px rgba(198, 141, 66, 0.42);
        }

        .ss-outline-pill {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 11px 20px;
          border-radius: 999px;
          border: 1px solid var(--ss-border);
          background: var(--ss-pill-bg);
          color: var(--ss-text);
          font-size: 13.8px;
          font-weight: 600;
          cursor: pointer;
          transition: border-color 0.25s ease, transform 0.25s ease;
        }

        .ss-outline-pill:hover {
          border-color: var(--ss-gold);
          transform: translateY(-2px);
        }

        .ss-hero-right {
          position: relative;
          display: flex;
          justify-content: center;
          align-items: center;
        }

        .ss-hero-portrait-frame {
          width: min(360px, 100%);
          aspect-ratio: 4 / 4.2;
          border-radius: 210px 210px 28px 28px;
          overflow: hidden;
          border: 2px solid var(--ss-border);
          box-shadow: var(--ss-shadow);
          background: var(--ss-surface);
        }

        .ss-hero-portrait-frame img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center 20%;
          display: block;
        }

        .ss-floral-ornament {
          position: absolute;
          right: -6px;
          bottom: 4px;
          width: 115px;
          height: 150px;
          pointer-events: none;
        }

        /* ---- 2. FILTER BAR + 4-COLUMN EDITORIAL STAGE ---- */
        .ss-stage-section {
          padding: 26px 0 46px;
        }

        .ss-filter-bar {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: center;
          gap: 10px;
          margin-bottom: 24px;
        }

        .ss-filter-pill {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 10px 19px;
          border-radius: 999px;
          border: 1px solid var(--ss-border);
          background: var(--ss-pill-bg);
          color: var(--ss-text);
          font-size: 13.8px;
          font-weight: 600;
          cursor: pointer;
          transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease, background 0.25s ease;
        }

        .ss-filter-pill:hover {
          transform: translateY(-2px);
          border-color: var(--ss-gold);
          box-shadow: 0 8px 18px rgba(201, 149, 78, 0.2);
        }

        .ss-filter-pill.active {
          background: var(--ss-pill-active-bg);
          color: var(--ss-pill-active-text);
          border-color: var(--ss-gold);
          box-shadow: var(--ss-glow);
        }

        .ss-editorial-grid {
          display: grid;
          grid-template-columns: 1fr 1.18fr 1fr 1.05fr;
          gap: 14px;
          align-items: stretch;
          margin-bottom: 42px;
        }

        .ss-editorial-col {
          display: flex;
          flex-direction: column;
          gap: 14px;
          min-width: 0;
        }

        .ss-tile {
          position: relative;
          width: 100%;
          padding: 0;
          border-radius: 18px;
          overflow: hidden;
          border: 1.5px solid var(--ss-border);
          background: var(--ss-surface);
          box-shadow: var(--ss-shadow);
          cursor: pointer;
          text-align: left;
          transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.35s ease, box-shadow 0.35s ease;
        }

        .ss-tile-square { height: 228px; }
        .ss-tile-short { height: 170px; }

        .ss-tile:hover {
          transform: translateY(-4px);
          border-color: var(--ss-gold-bright);
          box-shadow: var(--ss-glow);
        }

        .ss-tile img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          transition: transform 0.55s ease;
        }

        .ss-tile:hover img { transform: scale(1.06); }

        .ss-tile-tag {
          position: absolute;
          top: 10px;
          left: 10px;
          padding: 4px 10px;
          border-radius: 999px;
          background: rgba(24, 13, 8, 0.78);
          color: #F4CF8E;
          border: 1px solid rgba(213, 164, 92, 0.45);
          font-size: 11px;
          font-weight: 700;
        }

        .ss-tile-caption {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          padding: 26px 13px 11px;
          background: linear-gradient(to top, rgba(20, 11, 6, 0.88), transparent);
          color: #FFF7EB;
        }

        .ss-tile-caption strong {
          display: block;
          font-size: 13.5px;
          line-height: 1.25;
        }

        .ss-tile-caption span {
          font-size: 11.5px;
          color: #E8CAA0;
        }

        /* ---- BEFORE & AFTER COMPARISON SLIDER ---- */
        .ss-compare-card {
          position: relative;
          width: 100%;
          height: 100%;
          min-height: 412px;
          border-radius: 20px;
          overflow: hidden;
          border: 1.5px solid var(--ss-border);
          box-shadow: var(--ss-shadow);
          user-select: none;
          touch-action: none;
          cursor: ew-resize;
        }

        .ss-compare-card:hover {
          border-color: var(--ss-gold-bright);
          box-shadow: var(--ss-glow);
        }

        .ss-compare-img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center 22%;
          pointer-events: none;
        }

        .ss-compare-img-before {
          filter: saturate(0.75) contrast(0.92) brightness(1.03);
        }

        .ss-compare-before {
          position: absolute;
          inset: 0;
        }

        .ss-compare-divider {
          position: absolute;
          top: 0;
          bottom: 0;
          width: 2px;
          background: linear-gradient(to bottom, rgba(255, 240, 210, 0.35), #E7BC78, rgba(255, 240, 210, 0.35));
          transform: translateX(-50%);
          z-index: 3;
          pointer-events: none;
        }

        .ss-compare-handle {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 42px;
          height: 42px;
          border-radius: 50%;
          background: linear-gradient(135deg, #FFF7E8 0%, #E7BC78 100%);
          color: #2C1508;
          border: 2px solid #FFFFFF;
          box-shadow: 0 8px 22px rgba(0, 0, 0, 0.35);
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }

        .ss-compare-label {
          position: absolute;
          bottom: 12px;
          z-index: 4;
          padding: 4px 12px;
          border-radius: 999px;
          background: rgba(20, 11, 6, 0.78);
          color: #FFF4DC;
          border: 1px solid rgba(213, 164, 92, 0.45);
          font-size: 11.5px;
          font-weight: 700;
          pointer-events: none;
        }

        .ss-compare-label.is-before { left: 12px; }
        .ss-compare-label.is-after { right: 12px; }

        /* ---- FEATURED VIDEO REEL COLUMN ---- */
        .ss-featured-reel-card {
          position: relative;
          height: 100%;
          min-height: 412px;
          border-radius: 20px;
          overflow: hidden;
          border: 1.5px solid var(--ss-border);
          box-shadow: var(--ss-shadow);
          background: #1B0F08;
          transition: transform 0.35s ease, border-color 0.35s ease, box-shadow 0.35s ease;
        }

        .ss-featured-reel-card:hover {
          transform: translateY(-4px);
          border-color: var(--ss-gold-bright);
          box-shadow: var(--ss-glow);
        }

        .ss-featured-reel-card .elora-vp-card,
        .ss-featured-reel-card .elora-vp-stage {
          height: 100%;
          border: none;
          border-radius: 0;
        }

        .ss-featured-reel-overlay {
          position: absolute;
          left: 14px;
          right: 14px;
          bottom: 52px;
          z-index: 2;
          pointer-events: none;
          color: #FFF6E8;
          text-shadow: 0 2px 10px rgba(0, 0, 0, 0.65);
        }

        .ss-featured-reel-overlay strong {
          display: block;
          font-family: var(--font-serif);
          font-size: 19px;
          margin-bottom: 3px;
        }

        .ss-reel-jump {
          pointer-events: auto;
          background: transparent;
          border: none;
          padding: 0;
          color: #F4CF8E;
          font-size: 12.5px;
          font-weight: 700;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          cursor: pointer;
        }

        /* ---- PORTFOLIO GRID GALLERY (NEVER BLANK WHILE SCROLLING) ---- */
        .ss-masonry-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          flex-wrap: wrap;
          gap: 12px;
          margin-bottom: 20px;
        }

        .ss-masonry-header h2 {
          font-family: var(--font-serif);
          font-size: clamp(26px, 3vw, 34px);
          margin: 0 0 4px;
          color: var(--ss-text);
        }

        .ss-masonry-header h2 em {
          font-style: italic;
          color: var(--ss-gold);
        }

        .ss-masonry-header p {
          margin: 0;
          color: var(--ss-muted);
          font-size: 14px;
        }

        .ss-grid-gallery {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 18px;
          align-items: stretch;
        }

        .ss-portfolio-card {
          display: flex;
          flex-direction: column;
          border-radius: 18px;
          overflow: hidden;
          border: 1.5px solid var(--ss-border);
          background: var(--ss-surface-card);
          box-shadow: var(--ss-shadow);
          animation: ssCardReveal 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
          transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.35s ease, box-shadow 0.35s ease;
        }

        .ss-portfolio-card:hover {
          transform: translateY(-5px);
          border-color: var(--ss-gold-bright);
          box-shadow: var(--ss-glow);
        }

        .ss-portfolio-media {
          position: relative;
          height: 235px;
          overflow: hidden;
          background: var(--ss-surface);
        }

        .ss-portfolio-media img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          transition: transform 0.55s ease;
        }

        .ss-portfolio-card:hover .ss-portfolio-media img {
          transform: scale(1.06);
        }

        .ss-masonry-badge {
          position: absolute;
          top: 12px;
          left: 12px;
          padding: 4px 11px;
          border-radius: 999px;
          background: rgba(24, 13, 8, 0.82);
          color: #F4CF8E;
          border: 1px solid rgba(213, 164, 92, 0.45);
          font-size: 11px;
          font-weight: 700;
        }

        .ss-video-chip {
          position: absolute;
          bottom: 12px;
          left: 12px;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 4px 10px;
          border-radius: 999px;
          background: rgba(24, 13, 8, 0.82);
          color: #FFF4DC;
          border: 1px solid rgba(213, 164, 92, 0.45);
          font-size: 11px;
          font-weight: 700;
        }

        .ss-masonry-expand {
          position: absolute;
          top: 12px;
          right: 12px;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          border: 1px solid rgba(213, 164, 92, 0.45);
          background: rgba(24, 13, 8, 0.78);
          color: #FFF4DC;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: transform 0.25s ease, background 0.25s ease;
        }

        .ss-masonry-expand:hover,
        .ss-portfolio-card:hover .ss-masonry-expand {
          transform: scale(1.08);
          background: #C9954E;
          color: #241106;
        }

        .ss-portfolio-body {
          padding: 15px 17px 17px;
          display: flex;
          flex-direction: column;
          flex: 1;
        }

        .ss-student-row {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 10px;
        }

        .ss-student-avatar {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          border: 1.5px solid var(--ss-gold);
          background: linear-gradient(135deg, #F0CB8B 0%, #C9954E 100%);
          color: #241106;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          flex-shrink: 0;
        }

        .ss-student-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .ss-student-meta {
          min-width: 0;
        }

        .ss-student-meta strong {
          display: block;
          font-size: 13.5px;
          color: var(--ss-text);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .ss-student-meta span {
          display: block;
          font-size: 11.8px;
          color: var(--ss-muted);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .ss-portfolio-title {
          font-family: var(--font-serif);
          font-size: 19px;
          line-height: 1.25;
          margin: 0 0 6px;
          color: var(--ss-text);
        }

        .ss-portfolio-desc {
          margin: 0 0 14px;
          font-size: 13.2px;
          line-height: 1.55;
          color: var(--ss-muted);
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .ss-portfolio-actions {
          margin-top: auto;
        }

        .ss-view-portfolio-btn {
          width: 100%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          height: 40px;
          border-radius: 999px;
          border: 1px solid rgba(213, 164, 92, 0.52);
          background: var(--ss-pill-active-bg);
          color: var(--ss-pill-active-text);
          font-size: 13.5px;
          font-weight: 700;
          cursor: pointer;
          transition: transform 0.25s ease, box-shadow 0.25s ease;
        }

        .ss-view-portfolio-btn:hover {
          transform: translateY(-2px);
          box-shadow: var(--ss-glow);
        }

        .ss-load-more-wrap {
          display: flex;
          justify-content: center;
          margin-top: 26px;
        }

        /* ---- LOADING SKELETON & STATES ---- */
        .ss-skeleton-card {
          border-radius: 18px;
          overflow: hidden;
          border: 1.5px solid var(--ss-border);
          background: var(--ss-surface-card);
        }

        .ss-skeleton-media {
          height: 235px;
          background: var(--ss-bg-alt);
          animation: ssPulse 1.4s ease-in-out infinite;
        }

        .ss-skeleton-body {
          padding: 18px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .ss-skeleton-line {
          height: 12px;
          border-radius: 999px;
          background: var(--ss-bg-alt);
          animation: ssPulse 1.4s ease-in-out infinite;
        }

        .ss-skeleton-line.wide { width: 78%; height: 16px; }
        .ss-skeleton-line.short { width: 46%; }

        @keyframes ssPulse {
          0%, 100% { opacity: 0.55; }
          50% { opacity: 0.95; }
        }

        .ss-state-panel {
          text-align: center;
          padding: 46px 24px;
          border-radius: 20px;
          background: var(--ss-surface);
          border: 1.5px solid var(--ss-border);
          color: var(--ss-muted);
        }

        .ss-state-panel svg {
          color: var(--ss-gold);
          margin-bottom: 8px;
        }

        .ss-state-panel h3 {
          font-family: var(--font-serif);
          font-size: 24px;
          margin: 0 0 8px;
          color: var(--ss-text);
        }

        .ss-state-panel p {
          max-width: 520px;
          margin: 0 auto 18px;
          font-size: 14.5px;
          line-height: 1.6;
        }

        /* ---- 3. VIDEO REELS BAND ---- */
        .ss-reels-section {
          padding: 42px 0;
          background: linear-gradient(180deg, var(--ss-bg-alt) 0%, var(--ss-bg) 100%);
        }

        .ss-section-heading {
          text-align: center;
          max-width: 600px;
          margin: 0 auto 28px;
        }

        .ss-section-heading h2 {
          font-family: var(--font-serif);
          font-size: clamp(28px, 3.4vw, 40px);
          margin: 0 0 8px;
          color: var(--ss-text);
        }

        .ss-section-heading h2 em {
          font-style: italic;
          color: var(--ss-gold);
        }

        .ss-section-heading p {
          margin: 0;
          color: var(--ss-muted);
          font-size: 14.5px;
        }

        .ss-reels-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 18px;
        }

        .ss-reel-wrap {
          border-radius: 18px;
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }

        .ss-reel-wrap:hover { transform: translateY(-4px); }

        .ss-reel-wrap .elora-vp-card {
          border-radius: 18px;
          border: 1.5px solid var(--ss-border);
          background: var(--ss-surface-card);
          box-shadow: var(--ss-shadow);
          overflow: hidden;
        }

        .ss-reel-wrap:hover .elora-vp-card,
        .ss-reel-wrap.is-selected .elora-vp-card {
          border-color: var(--ss-gold);
          box-shadow: var(--ss-glow);
        }

        /* ---- 4. TESTIMONIALS & ACHIEVEMENTS PANEL ---- */
        .ss-social-proof-section {
          padding: 36px 0 28px;
        }

        .ss-proof-panel {
          display: grid;
          grid-template-columns: 1.12fr 1px 1fr;
          gap: 28px;
          align-items: center;
          padding: 26px 28px;
          border-radius: 22px;
          background: var(--ss-surface);
          border: 1.5px solid var(--ss-border);
          box-shadow: var(--ss-shadow);
        }

        .ss-proof-divider {
          width: 1px;
          height: 110px;
          background: var(--ss-border);
        }

        .ss-testimonial-head {
          display: flex;
          align-items: center;
          gap: 9px;
          margin-bottom: 14px;
        }

        .ss-quote-mark { color: var(--ss-gold); }

        .ss-testimonial-head h3 {
          font-family: var(--font-serif);
          font-size: 24px;
          margin: 0;
          color: var(--ss-text);
        }

        .ss-testimonial-card {
          display: flex;
          align-items: flex-start;
          gap: 16px;
        }

        .ss-testimonial-avatar {
          width: 62px;
          height: 62px;
          border-radius: 50%;
          border: 2px solid var(--ss-gold);
          overflow: hidden;
          flex-shrink: 0;
          background: linear-gradient(135deg, #F0CB8B 0%, #C9954E 100%);
          color: #241106;
          display: grid;
          place-items: center;
          font-family: var(--font-serif);
          font-size: 24px;
          font-weight: 700;
          box-shadow: 0 6px 18px rgba(201, 149, 78, 0.25);
        }

        .ss-testimonial-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .ss-testimonial-content p {
          margin: 0 0 10px;
          font-size: 14.8px;
          line-height: 1.62;
          color: var(--ss-text);
          font-style: italic;
        }

        .ss-testimonial-meta {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 8px;
        }

        .ss-testimonial-meta strong {
          display: block;
          font-size: 13.8px;
          color: var(--ss-text);
        }

        .ss-testimonial-meta span {
          font-size: 12px;
          color: var(--ss-muted);
        }

        .ss-stars {
          display: inline-flex;
          gap: 3px;
          color: var(--ss-gold);
        }

        .ss-review-nav {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          margin-top: 10px;
        }

        .ss-review-nav button {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          border: 1px solid var(--ss-border);
          background: var(--ss-pill-bg);
          color: var(--ss-text);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }

        .ss-review-nav span {
          font-size: 12px;
          color: var(--ss-muted);
        }

        .ss-review-empty,
        .ss-review-empty-box p {
          margin: 0;
          color: var(--ss-muted);
          font-size: 14px;
        }

        .ss-achievements-col {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 12px;
          text-align: center;
        }

        .ss-achieve-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
        }

        .ss-achieve-circle {
          width: 50px;
          height: 50px;
          border-radius: 50%;
          border: 1.5px solid var(--ss-gold);
          background: var(--ss-pill-bg);
          color: var(--ss-gold);
          display: grid;
          place-items: center;
          margin-bottom: 4px;
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }

        .ss-achieve-item:hover .ss-achieve-circle {
          transform: translateY(-3px);
          box-shadow: var(--ss-glow);
        }

        .ss-achieve-item strong {
          font-family: var(--font-serif);
          font-size: 20px;
          color: var(--ss-text);
        }

        .ss-achieve-item span {
          font-size: 11.8px;
          font-weight: 700;
          color: var(--ss-text);
          line-height: 1.25;
        }

        .ss-achieve-item small {
          font-size: 10.8px;
          color: var(--ss-muted);
        }

        /* ---- 5. BOTTOM ENROLL CTA BANNER ---- */
        .ss-cta-section {
          padding: 10px 0 54px;
        }

        .ss-cta-banner {
          display: grid;
          grid-template-columns: 1.15fr 0.85fr;
          align-items: center;
          border-radius: 24px;
          overflow: hidden;
          background: linear-gradient(125deg, #21120A 0%, #3A1F10 55%, #5C351B 100%);
          border: 1.5px solid rgba(213, 164, 92, 0.45);
          box-shadow: var(--ss-shadow);
          color: #FFF6EA;
        }

        .ss-cta-copy {
          padding: clamp(24px, 3.6vw, 40px);
        }

        .ss-cta-copy h2 {
          font-family: var(--font-serif);
          font-size: clamp(26px, 3.2vw, 38px);
          margin: 0 0 8px;
          color: #FFF6EA;
        }

        .ss-cta-copy p {
          margin: 0 0 20px;
          color: #E7C9A2;
          font-size: 15.5px;
        }

        .ss-cta-buttons {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 14px;
        }

        .ss-cta-back-link {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #F4CF8E;
          font-size: 13.8px;
          font-weight: 600;
          text-decoration: none;
        }

        .ss-cta-back-link:hover { text-decoration: underline; }

        .ss-cta-visual {
          height: 100%;
          min-height: 220px;
          max-height: 280px;
          overflow: hidden;
        }

        .ss-cta-visual img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          -webkit-mask-image: linear-gradient(to left, rgba(0,0,0,1) 65%, rgba(0,0,0,0) 100%);
          mask-image: linear-gradient(to left, rgba(0,0,0,1) 65%, rgba(0,0,0,0) 100%);
        }

        /* ---- PORTFOLIO DETAILS MODAL ---- */
        .ss-lightbox-backdrop {
          position: fixed;
          inset: 0;
          z-index: 3000;
          background: rgba(14, 9, 6, 0.86);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }

        .ss-lightbox-box {
          position: relative;
          width: min(980px, 100%);
          max-height: 90vh;
          overflow-y: auto;
          border-radius: 22px;
          background: var(--ss-surface);
          border: 1.5px solid var(--ss-gold);
          box-shadow: 0 26px 70px rgba(0, 0, 0, 0.65);
        }

        .ss-modal-grid {
          display: grid;
          grid-template-columns: 1.25fr 0.95fr;
          min-height: 440px;
        }

        .ss-modal-media-col {
          background: #140C07;
          display: flex;
          flex-direction: column;
        }

        .ss-lightbox-media {
          flex: 1;
          min-height: 320px;
          max-height: 58vh;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }

        .ss-lightbox-media img {
          width: 100%;
          height: 100%;
          max-height: 58vh;
          object-fit: contain;
          display: block;
        }

        .ss-modal-video-wrap {
          width: 100%;
          padding: 12px;
        }

        .ss-modal-thumbs {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 14px;
          background: rgba(16, 10, 6, 0.95);
          border-top: 1px solid rgba(213, 164, 92, 0.28);
          overflow-x: auto;
        }

        .ss-modal-thumb {
          width: 62px;
          height: 46px;
          padding: 0;
          border-radius: 9px;
          border: 1.5px solid rgba(213, 164, 92, 0.35);
          overflow: hidden;
          cursor: pointer;
          background: #24140B;
          flex-shrink: 0;
          color: #F4CF8E;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 4px;
          font-size: 11px;
          font-weight: 700;
        }

        .ss-modal-thumb.active {
          border-color: #F4CF8E;
          box-shadow: 0 0 0 2px rgba(213, 164, 92, 0.45);
        }

        .ss-modal-thumb img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .ss-modal-info-col {
          padding: 26px 24px 22px;
          display: flex;
          flex-direction: column;
        }

        .ss-lightbox-cat {
          align-self: flex-start;
          padding: 4px 11px;
          border-radius: 999px;
          background: rgba(201, 149, 78, 0.18);
          color: var(--ss-gold);
          font-size: 11.5px;
          font-weight: 700;
          margin-bottom: 10px;
        }

        .ss-modal-info-col h3 {
          font-family: var(--font-serif);
          font-size: 25px;
          margin: 0 0 14px;
          color: var(--ss-text);
          line-height: 1.2;
        }

        .ss-modal-student {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 11px 13px;
          border-radius: 14px;
          background: var(--ss-bg-alt);
          border: 1px solid var(--ss-border);
          margin-bottom: 14px;
        }

        .ss-modal-student strong {
          display: block;
          font-size: 14px;
          color: var(--ss-text);
        }

        .ss-modal-student span {
          display: block;
          font-size: 12px;
          color: var(--ss-muted);
        }

        .ss-modal-desc {
          margin: 0 0 16px;
          font-size: 14px;
          line-height: 1.62;
          color: var(--ss-muted);
        }

        .ss-modal-meta-list {
          display: grid;
          gap: 8px;
          padding: 12px 14px;
          border-radius: 14px;
          border: 1px solid var(--ss-border);
          background: var(--ss-surface-card);
          margin-bottom: 18px;
        }

        .ss-modal-meta-list div {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          font-size: 12.8px;
        }

        .ss-modal-meta-list span { color: var(--ss-muted); }
        .ss-modal-meta-list strong { color: var(--ss-text); }

        .ss-modal-footer-btns {
          margin-top: auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 10px;
        }

        .ss-modal-pager {
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }

        .ss-modal-pager button {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 7px 12px;
          border-radius: 999px;
          border: 1px solid var(--ss-border);
          background: var(--ss-pill-bg);
          color: var(--ss-text);
          font-size: 12.5px;
          font-weight: 600;
          cursor: pointer;
        }

        .ss-modal-pager span {
          font-size: 12.5px;
          color: var(--ss-muted);
        }

        .ss-lightbox-close,
        .ss-lightbox-arrow {
          position: absolute;
          z-index: 4;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          border: 1px solid rgba(213, 164, 92, 0.55);
          background: rgba(24, 13, 8, 0.82);
          color: #FFF4DC;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: background 0.25s ease, transform 0.25s ease;
        }

        .ss-lightbox-close:hover,
        .ss-lightbox-arrow:hover {
          background: #C9954E;
          color: #241106;
        }

        .ss-lightbox-close { top: 14px; right: 14px; }
        .ss-lightbox-arrow.is-prev { left: 12px; top: 44%; }
        .ss-lightbox-arrow.is-next { right: 12px; top: 44%; }

        /* ---- RESPONSIVE ---- */
        @media (max-width: 1100px) {
          .ss-editorial-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .ss-grid-gallery {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .ss-proof-panel {
            grid-template-columns: 1fr;
          }
          .ss-proof-divider {
            width: 100%;
            height: 1px;
          }
          .ss-achievements-col {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 820px) {
          .ss-hero-container,
          .ss-reels-grid,
          .ss-cta-banner,
          .ss-modal-grid {
            grid-template-columns: 1fr;
          }
          .ss-hero-right { order: -1; }
          .ss-hero-portrait-frame { width: min(290px, 85%); }
          .ss-cta-visual img {
            -webkit-mask-image: none;
            mask-image: none;
          }
        }

        @media (max-width: 600px) {
          .ss-editorial-grid,
          .ss-grid-gallery {
            grid-template-columns: 1fr;
          }
          .ss-tile-square,
          .ss-tile-short { height: 220px; }
          .ss-compare-card,
          .ss-featured-reel-card { min-height: 360px; }
          .ss-proof-panel { padding: 20px 16px; }
        }

        @media (prefers-reduced-motion: reduce) {
          .ss-petal,
          .ss-shimmer-btn::after,
          .ss-portfolio-card,
          .ss-tile img,
          .ss-portfolio-media img {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>
    </main>
  );
}
