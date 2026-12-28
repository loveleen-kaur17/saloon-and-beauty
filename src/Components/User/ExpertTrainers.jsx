import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Clock,
  Crown,
  Film,
  Flower2,
  Palette,
  Play,
  RotateCcw,
  Scissors,
  Search,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { AllCourse, GetAllInstructors } from "../../services/AdminService";
import { BASE_URL } from "../../endpoints";
import EloraVideoPlayer from "../Common/EloraVideoPlayer";
import "../../styles/expert-trainers.css";

gsap.registerPlugin(ScrollTrigger);

const TRAINER_CATEGORY_TABS = [
  { key: "All Trainers", label: "All Trainers", icon: Users },
  { key: "Makeup Experts", label: "Makeup Experts", icon: Palette },
  { key: "Hair Experts", label: "Hair Experts", icon: Scissors },
  { key: "Skin Care Experts", label: "Skin Care Experts", icon: Flower2 },
  { key: "Nail Artists", label: "Nail Artists", icon: Sparkles },
  { key: "Bridal Experts", label: "Bridal Experts", icon: Crown },
];

const TRAINER_VIDEOS = [
  {
    src: "/videos/makeup.mp4",
    poster: "/images/makartistry.jpg",
    badge: "Makeup Workshop",
    category: "Makeup",
    title: "Live Bridal & Editorial Techniques",
    subtitle: "Watch our senior makeup educators demonstrate blending & contour.",
  },
  {
    src: "/videos/facemask.mp4",
    poster: "/images/facecare.jpg",
    badge: "Skin Therapy",
    category: "Skin Care",
    title: "Clinical Skincare & Facial Training",
    subtitle: "Hands-on dermal protocols led by academy skin specialists.",
  },
  {
    src: "/videos/videoo.mp4",
    poster: "/images/courseabout.jpg",
    badge: "Academy Mentors",
    category: "Bridal",
    title: "Studio Mentorship at Elora",
    subtitle: "Guidance from consultation through portfolio completion.",
  },
];

function extractArray(res) {
  if (Array.isArray(res?.data?.data)) return res.data.data;
  if (Array.isArray(res?.data?.result)) return res.data.result;
  if (Array.isArray(res?.data?.reviews)) return res.data.reviews;
  if (Array.isArray(res?.data)) return res.data;
  return [];
}

function getTrainerName(person) {
  return (
    person?.name ||
    person?.fullName ||
    person?.username ||
    person?.userName ||
    "Beauty Educator"
  );
}

function getTrainerSpec(person) {
  return (
    person?.specialization ||
    person?.categoryName ||
    person?.qualification ||
    "Beauty Professional"
  );
}

function getTrainerImage(person) {
  return (
    person?.profileImage ||
    person?.image ||
    person?.photo ||
    person?.profilePic ||
    ""
  );
}

function getTrainerTag(person) {
  const haystack = `${getTrainerSpec(person)} ${
    Array.isArray(person?.skills) ? person.skills.join(" ") : ""
  } ${person?.bio || ""}`.toLowerCase();

  if (haystack.includes("bridal")) return "Bridal";
  if (haystack.includes("nail")) return "Nails";
  if (haystack.includes("skin") || haystack.includes("facial"))
    return "Skin Care";
  if (haystack.includes("hair")) return "Hair";
  if (haystack.includes("makeup")) return "Makeup";
  return "Beauty";
}

function matchesTrainerTab(person, tabKey) {
  if (!tabKey || tabKey === "All Trainers") return true;
  const tag = getTrainerTag(person).toLowerCase();
  const fullText = `${getTrainerSpec(person)} ${
    Array.isArray(person?.skills) ? person.skills.join(" ") : ""
  } ${person?.bio || ""}`.toLowerCase();

  if (tabKey === "Makeup Experts")
    return tag === "makeup" || fullText.includes("makeup");
  if (tabKey === "Hair Experts")
    return tag === "hair" || fullText.includes("hair");
  if (tabKey === "Skin Care Experts")
    return (
      tag === "skin care" ||
      fullText.includes("skin") ||
      fullText.includes("facial")
    );
  if (tabKey === "Nail Artists")
    return tag === "nails" || fullText.includes("nail");
  if (tabKey === "Bridal Experts")
    return tag === "bridal" || fullText.includes("bridal");
  return true;
}

function pickTrainerVideo(person) {
  const tag = getTrainerTag(person);
  return TRAINER_VIDEOS.find((v) => v.category === tag) || TRAINER_VIDEOS[0];
}

export default function ExpertTrainers() {
  const pageRef = useRef(null);

  const [trainers, setTrainers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [activeCategory, setActiveCategory] = useState("All Trainers");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTrainer, setSelectedTrainer] = useState(null);
  const [activeVideoModal, setActiveVideoModal] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const loadData = useCallback(async ({ showSpinner = false } = {}) => {
    try {
      if (showSpinner) setLoading(true);
      setLoadError("");

      const [instRes, crsRes, revRes] = await Promise.allSettled([
        GetAllInstructors(),
        AllCourse({}),
        axios.get(`${BASE_URL}/api/reviews/approved`),
      ]);

      const loadedTrainers =
        instRes.status === "fulfilled"
          ? extractArray(instRes.value).filter((t) => t?.isDelete !== true)
          : [];
      const loadedCourses =
        crsRes.status === "fulfilled"
          ? extractArray(crsRes.value).filter((c) => c?.isDelete !== true)
          : [];
      const loadedReviews =
        revRes.status === "fulfilled" ? extractArray(revRes.value) : [];

      if (instRes.status === "rejected") {
        setLoadError("Unable to connect to the trainers directory right now.");
      }

      setTrainers(loadedTrainers);
      setCourses(loadedCourses);
      setReviews(loadedReviews);
    } catch (err) {
      console.error("ExpertTrainers load error:", err);
      setLoadError("Unable to load academy trainers.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) loadData();
    });
    return () => {
      active = false;
    };
  }, [loadData]);

  // Subtle GSAP hero & parallax entrance (respecting prefers-reduced-motion)
  useEffect(() => {
    const root = pageRef.current;
    if (!root) return undefined;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (prefersReduced) return undefined;

    const ctx = gsap.context(() => {
      gsap.from(".et-hero-anim", {
        y: 22,
        opacity: 0,
        duration: 0.78,
        stagger: 0.09,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });

      gsap.to(".et-hero-parallax", {
        y: 24,
        ease: "none",
        scrollTrigger: {
          trigger: ".et-hero",
          start: "top top",
          end: "bottom top",
          scrub: 0.75,
        },
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!selectedTrainer && !activeVideoModal) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") {
        setSelectedTrainer(null);
        setActiveVideoModal(null);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [selectedTrainer, activeVideoModal]);

  const filteredTrainers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return trainers.filter((person) => {
      const catOk = matchesTrainerTab(person, activeCategory);
      const skillsText = Array.isArray(person.skills)
        ? person.skills.join(" ")
        : "";
      const searchOk =
        !q ||
        getTrainerName(person).toLowerCase().includes(q) ||
        getTrainerSpec(person).toLowerCase().includes(q) ||
        skillsText.toLowerCase().includes(q);
      return catOk && searchOk;
    });
  }, [trainers, activeCategory, searchQuery]);

  // Subtle 3D tilt following cursor on desktop hover (no-op on touch/reduced-motion)
  const handleCardMouseMove = (e) => {
    const prefersReduced = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    )?.matches;
    if (prefersReduced || window.innerWidth < 768) return;
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `translateY(-5px) rotateX(${(-y * 4).toFixed(
      2
    )}deg) rotateY(${(x * 4).toFixed(2)}deg)`;
  };

  const handleCardMouseLeave = (e) => {
    e.currentTarget.style.transform = "";
  };

  const selectedTrainerCourses = useMemo(() => {
    if (!selectedTrainer) return [];
    const tid = String(selectedTrainer._id || "");
    const tName = getTrainerName(selectedTrainer).toLowerCase();
    return courses.filter((c) => {
      const cid = String(c.trainerId?._id || c.trainerId || "");
      const cname = String(c.trainerName || c.trainerId?.name || "").toLowerCase();
      return (tid && cid === tid) || (tName && cname === tName);
    });
  }, [selectedTrainer, courses]);

  const selectedTrainerVideo = selectedTrainer
    ? selectedTrainer.videoUrl
      ? {
          src: selectedTrainer.videoUrl,
          poster: getTrainerImage(selectedTrainer) || "/images/courseabout.jpg",
          badge: "Trainer Reel",
          title: `${getTrainerName(selectedTrainer)} — Studio Session`,
          subtitle: getTrainerSpec(selectedTrainer),
        }
      : pickTrainerVideo(selectedTrainer)
    : null;

  return (
    <main className="elora-trainers-page" ref={pageRef}>
      {/* ====================================================================
          1. HERO SECTION — OUR EXPERT TRAINERS
         ==================================================================== */}
      <section className="et-hero">
        <div className="et-hero-backdrop" aria-hidden="true">
          <div className="et-hero-halo et-hero-parallax" />
          <svg
            className="et-hero-curves"
            viewBox="0 0 1440 380"
            preserveAspectRatio="none"
            fill="none"
          >
            <path
              d="M-40 295 C 320 190, 820 385, 1480 165"
              stroke="url(#etGoldCurve)"
              strokeWidth="1.5"
              opacity="0.72"
            />
            <path
              d="M120 365 C 540 265, 980 390, 1490 230"
              stroke="url(#etGoldCurve)"
              strokeWidth="1.1"
              opacity="0.52"
            />
            <defs>
              <linearGradient id="etGoldCurve" x1="0" y1="0" x2="1440" y2="0">
                <stop offset="0%" stopColor="#C9954E" stopOpacity="0.18" />
                <stop offset="50%" stopColor="#E7BC78" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#C9954E" stopOpacity="0.28" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        <span className="et-petal et-petal-1" aria-hidden="true" />
        <span className="et-petal et-petal-2" aria-hidden="true" />
        <span className="et-petal et-petal-3" aria-hidden="true" />

        <div className="up-container et-hero-grid">
          <div>
            <Link to="/beauty" className="et-back-pill et-hero-anim">
              <ArrowLeft size={14} />
              <span>Back to Academy</span>
            </Link>

            <div className="et-eyebrow et-hero-anim">
              <span className="et-eyebrow-line" />
              <span>LEARN FROM THE BEST</span>
              <span className="et-eyebrow-line" />
            </div>

            <h1 className="et-hero-title et-hero-anim">
              Our <em>Expert Trainers</em>
            </h1>

            <p className="et-hero-copy et-hero-anim">
              Learn from industry professionals who are passionate about sharing
              their knowledge and skills.
            </p>

            <div className="et-hero-actions et-hero-anim">
              <Link to="/courses" className="et-shimmer-btn">
                <span>Explore Courses</span>
                <ArrowRight size={15} />
              </Link>

              <button
                type="button"
                className="et-watch-btn"
                onClick={() => setActiveVideoModal(TRAINER_VIDEOS[0])}
              >
                <span className="et-watch-dot" aria-hidden="true">
                  <Play size={11} fill="currentColor" />
                </span>
                <span>Watch Video</span>
              </button>
            </div>
          </div>

          <div className="et-hero-visual et-hero-anim">
            <div className="et-portrait-wrap">
              <img
                src="/images/imghome1.jpg"
                alt="Elora Beauty Academy educator portrait"
              />
            </div>

            <svg
              className="et-hero-floral"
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
              <circle cx="80" cy="116" r="14" fill="#E8A99A" fillOpacity="0.36" />
              <circle cx="80" cy="116" r="5" fill="#D6A04B" fillOpacity="0.7" />
            </svg>
          </div>
        </div>
      </section>

      {/* ====================================================================
          2. FILTER BAR + 4-COLUMN TRAINER CARDS GRID
         ==================================================================== */}
      <section className="et-directory-section" id="trainers-directory">
        <div className="up-container">
          <div className="et-toolbar-card">
            <div
              className="et-filter-pills"
              role="tablist"
              aria-label="Filter trainers by specialty"
            >
              {TRAINER_CATEGORY_TABS.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === key}
                  className={`et-filter-pill ${
                    activeCategory === key ? "active" : ""
                  }`}
                  onClick={() => setActiveCategory(key)}
                >
                  <Icon size={14} />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            <div className="et-search-box">
              <input
                type="text"
                placeholder="Search trainers or skills..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search expert trainers"
              />
              {searchQuery ? (
                <button
                  type="button"
                  className="et-clear-search"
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
            <div className="et-results-meta">
              <span>
                Showing {filteredTrainers.length} of {trainers.length}{" "}
                {trainers.length === 1 ? "trainer" : "trainers"}
              </span>
            </div>
          )}

          {loading ? (
            <div className="et-trainers-grid" aria-label="Loading trainers">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div key={idx} className="et-skeleton-card">
                  <div className="et-skeleton-img" />
                  <div className="et-skeleton-body">
                    <div className="et-skeleton-line wide" />
                    <div className="et-skeleton-line" />
                    <div className="et-skeleton-line short" />
                  </div>
                </div>
              ))}
            </div>
          ) : loadError ? (
            <div className="et-state-panel">
              <Sparkles size={28} />
              <h3>Unable to Load Expert Trainers</h3>
              <p>{loadError}</p>
              <button
                type="button"
                className="et-shimmer-btn"
                onClick={() => loadData({ showSpinner: true })}
              >
                <RotateCcw size={14} />
                <span>Retry</span>
              </button>
            </div>
          ) : trainers.length === 0 ? (
            <div className="et-state-panel">
              <Users size={28} />
              <h3>No Trainers Published Yet</h3>
              <p>Academy educators from the database will appear here.</p>
            </div>
          ) : filteredTrainers.length === 0 ? (
            <div className="et-state-panel">
              <Sparkles size={28} />
              <h3>No Matching Trainers Found</h3>
              <p>
                No trainers matched{" "}
                {searchQuery ? `"${searchQuery}"` : activeCategory}. Reset
                filters to browse all educators.
              </p>
              <button
                type="button"
                className="et-shimmer-btn"
                onClick={() => {
                  setSearchQuery("");
                  setActiveCategory("All Trainers");
                }}
              >
                <RotateCcw size={14} />
                <span>Show All Trainers</span>
              </button>
            </div>
          ) : (
            <div
              className="et-trainers-grid"
              key={`${activeCategory}-${searchQuery}`}
            >
              {filteredTrainers.map((person, idx) => {
                const name = getTrainerName(person);
                const spec = getTrainerSpec(person);
                const img = getTrainerImage(person);
                const tag = getTrainerTag(person);

                return (
                  <article
                    key={person._id || idx}
                    className="et-trainer-card"
                    style={{ animationDelay: `${(idx % 8) * 55}ms` }}
                    onMouseMove={handleCardMouseMove}
                    onMouseLeave={handleCardMouseLeave}
                  >
                    <div className="et-card-media">
                      {img ? (
                        <img src={img} alt={name} loading="lazy" />
                      ) : (
                        <div className="et-avatar-placeholder">
                          <div className="et-avatar-circle">
                            {name.charAt(0).toUpperCase()}
                          </div>
                        </div>
                      )}

                      <span className="et-spec-pill">{tag}</span>

                      {person.experience != null && person.experience !== "" && (
                        <span className="et-exp-pill">
                          <Clock size={11} />
                          {person.experience} Yrs Exp.
                        </span>
                      )}
                    </div>

                    <div className="et-card-body">
                      <h3>{name}</h3>
                      <span className="et-card-role">{spec}</span>

                      <p className="et-card-intro">
                        {person.bio ||
                          `Certified Elora Beauty Academy educator specializing in ${spec.toLowerCase()}.`}
                      </p>

                      <div className="et-card-footer">
                        <button
                          type="button"
                          className="et-shimmer-btn et-card-btn"
                          onClick={() => setSelectedTrainer(person)}
                        >
                          <span>View Profile</span>
                          <ArrowRight size={14} />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ====================================================================
          3. STUDIO DEMO & MENTORSHIP VIDEOS (VIEWPORT MUTED AUTOPLAY)
         ==================================================================== */}
      <section className="et-videos-section" id="trainer-videos">
        <div className="up-container">
          <div className="et-section-heading">
            <div className="et-eyebrow">
              <span className="et-eyebrow-line" />
              <span>IN ACTION</span>
              <span className="et-eyebrow-line" />
            </div>
            <h2>
              Educator <em>Studio Sessions</em>
            </h2>
            <p>
              Preview training reels automatically muted when in view, and
              paused when scrolling away.
            </p>
          </div>

          <div className="et-videos-grid">
            {TRAINER_VIDEOS.map((vid) => (
              <div key={vid.src} className="et-video-wrap">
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
          4. BOTTOM JOIN ACADEMY CTA BANNER
         ==================================================================== */}
      <section className="et-cta-section">
        <div className="up-container">
          <div className="et-cta-banner">
            <div className="et-cta-copy">
              <div className="et-cta-kicker">
                <span>JOIN OUR ACADEMY</span>
              </div>
              <h2>Learn from the Best</h2>
              <p>Become a professional beauty expert with Elora Academy.</p>

              <div className="et-cta-btns">
                <Link
                  to={
                    courses[0]?._id
                      ? `/enrollstudent/${courses[0]._id}`
                      : "/courses"
                  }
                  className="et-shimmer-btn"
                >
                  <span>Enroll Now</span>
                  <ArrowRight size={15} />
                </Link>

                <Link to="/beauty" className="et-cta-back">
                  <ArrowLeft size={14} />
                  <span>Back to Academy</span>
                </Link>
              </div>
            </div>

            <div className="et-cta-visual">
              <img
                src="/images/galll3.jpg"
                alt="Elora Beauty Academy certified team"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          TRAINER PROFILE MODAL
         ==================================================================== */}
      {selectedTrainer && (
        <div
          className="et-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={getTrainerName(selectedTrainer)}
          onClick={() => setSelectedTrainer(null)}
        >
          <div
            className="et-modal-box"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="et-modal-close"
              onClick={() => setSelectedTrainer(null)}
              aria-label="Close trainer profile"
            >
              <X size={18} />
            </button>

            <div className="et-modal-hero">
              <div className="et-modal-photo">
                {getTrainerImage(selectedTrainer) ? (
                  <img
                    src={getTrainerImage(selectedTrainer)}
                    alt={getTrainerName(selectedTrainer)}
                  />
                ) : (
                  <div className="et-avatar-placeholder">
                    <div className="et-avatar-circle">
                      {getTrainerName(selectedTrainer).charAt(0).toUpperCase()}
                    </div>
                  </div>
                )}
              </div>

              <div className="et-modal-info">
                <span className="et-modal-kicker">
                  {getTrainerTag(selectedTrainer)} Specialist
                </span>
                <h3>{getTrainerName(selectedTrainer)}</h3>
                <p className="et-modal-spec">
                  {getTrainerSpec(selectedTrainer)}
                </p>

                <p className="et-modal-bio">
                  {selectedTrainer.bio ||
                    "Certified educator mentoring beauty professionals with practical salon techniques and personalized guidance at Elora Beauty Academy."}
                </p>

                <div className="et-modal-badges">
                  {selectedTrainer.experience != null &&
                    selectedTrainer.experience !== "" && (
                      <span className="et-modal-badge">
                        <Clock size={13} />
                        {selectedTrainer.experience} Years Experience
                      </span>
                    )}
                  {selectedTrainer.qualification && (
                    <span className="et-modal-badge">
                      <Award size={13} />
                      {selectedTrainer.qualification}
                    </span>
                  )}
                  <span className="et-modal-badge">
                    <BookOpen size={13} />
                    {selectedTrainerCourses.length} Courses Listed
                  </span>
                  {reviews.length > 0 && (
                    <span className="et-modal-badge">
                      <Sparkles size={13} />
                      {reviews.length} Approved Student &amp; Client Reviews
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="et-modal-sections">
              <div className="et-modal-panel">
                <h4>
                  <BookOpen size={17} />
                  <span>Courses Taught</span>
                </h4>

                {selectedTrainerCourses.length > 0 ? (
                  <div className="et-modal-courses">
                    {selectedTrainerCourses.map((crs) => (
                      <Link
                        key={crs._id}
                        to={`/coursedetails/${crs._id}`}
                        className="et-modal-course-item"
                        onClick={() => setSelectedTrainer(null)}
                      >
                        <div>
                          <strong>{crs.courseName}</strong>
                          <span>
                            {crs.duration || "Academy Program"}
                            {crs.fee != null && crs.fee !== ""
                              ? ` · ₹${Number(crs.fee).toLocaleString("en-IN")}`
                              : ""}
                          </span>
                        </div>
                        <ArrowRight size={15} />
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="et-modal-empty">
                    No courses are currently assigned directly to this educator
                    in the database. Browse all programs on the{" "}
                    <Link
                      to="/courses"
                      onClick={() => setSelectedTrainer(null)}
                    >
                      Courses page
                    </Link>
                    .
                  </p>
                )}
              </div>

              <div className="et-modal-panel">
                <h4>
                  <Film size={17} />
                  <span>Studio Session Preview</span>
                </h4>

                {selectedTrainerVideo && (
                  <EloraVideoPlayer
                    key={selectedTrainerVideo.src}
                    src={selectedTrainerVideo.src}
                    poster={selectedTrainerVideo.poster}
                    badge={selectedTrainerVideo.badge}
                    title={selectedTrainerVideo.title}
                    aspectRatio="16 / 10"
                    loop
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* HERO WATCH VIDEO MODAL */}
      {activeVideoModal && (
        <div
          className="et-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={activeVideoModal.title}
          onClick={() => setActiveVideoModal(null)}
        >
          <div
            className="et-modal-box"
            style={{ width: "min(820px, 100%)", padding: 0, overflow: "hidden" }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="et-modal-close"
              style={{ zIndex: 5 }}
              onClick={() => setActiveVideoModal(null)}
              aria-label="Close video preview"
            >
              <X size={18} />
            </button>

            <EloraVideoPlayer
              key={activeVideoModal.src}
              src={activeVideoModal.src}
              poster={activeVideoModal.poster}
              badge={activeVideoModal.badge}
              title={activeVideoModal.title}
              subtitle={activeVideoModal.subtitle}
              aspectRatio="16 / 9"
              loop
            />
          </div>
        </div>
      )}
    </main>
  );
}
