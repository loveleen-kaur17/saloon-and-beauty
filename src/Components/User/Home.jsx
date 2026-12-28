import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Award,
  ChevronLeft,
  ChevronRight,
  Clock,
  GraduationCap,
  Sparkles,
  User,
  Users,
} from "lucide-react";

import HeroSection from "./HeroSection";
import CustomerReviews from "./CustomerReviews";
import {
  AllCourse,
  AllServices,
  GetAllInstructors,
} from "../../services/AdminService";

export default function Home() {
  const [services, setServices] = useState([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [servicesError, setServicesError] = useState(false);

  const [courses, setCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);

  const [trainers, setTrainers] = useState([]);
  const [loadingTrainers, setLoadingTrainers] = useState(true);

  // Services carousel state
  const [serviceIndex, setServiceIndex] = useState(0);
  const [cardsPerView, setCardsPerView] = useState(() => {
    if (typeof window === "undefined") return 3;
    if (window.innerWidth < 680) return 1;
    if (window.innerWidth < 1060) return 2;
    return 3;
  });
  const [isCarouselPaused, setIsCarouselPaused] = useState(false);
  const touchStartX = useRef(null);

  // Courses carousel state (independent from Trainers column)
  const [courseIndex, setCourseIndex] = useState(0);
  const [coursesPerView, setCoursesPerView] = useState(() => {
    if (typeof window === "undefined") return 3;
    if (window.innerWidth < 680) return 1;
    if (window.innerWidth < 1180) return 2;
    return 3;
  });
  const courseTouchStartX = useRef(null);

  useEffect(() => {
    const updateViewCount = () => {
      const w = window.innerWidth;
      setCardsPerView(w < 680 ? 1 : w < 1060 ? 2 : 3);
      setCoursesPerView(w < 680 ? 1 : w < 1180 ? 2 : 3);
    };
    window.addEventListener("resize", updateViewCount, { passive: true });
    return () => window.removeEventListener("resize", updateViewCount);
  }, []);

  const maxCourseIndex = Math.max(0, courses.length - coursesPerView);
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

  const maxServiceIndex = Math.max(0, services.length - cardsPerView);
  const safeServiceIndex = Math.min(serviceIndex, maxServiceIndex);

  useEffect(() => {
    if (maxServiceIndex <= 0 || isCarouselPaused) return undefined;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (prefersReduced) return undefined;

    const timer = setInterval(() => {
      setServiceIndex((prev) => (prev >= maxServiceIndex ? 0 : prev + 1));
    }, 4500);

    return () => clearInterval(timer);
  }, [maxServiceIndex, isCarouselPaused]);

  const handlePrevService = () => {
    if (maxServiceIndex <= 0) return;
    setServiceIndex((prev) => (prev <= 0 ? maxServiceIndex : prev - 1));
  };

  const handleNextService = () => {
    if (maxServiceIndex <= 0) return;
    setServiceIndex((prev) => (prev >= maxServiceIndex ? 0 : prev + 1));
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
    setIsCarouselPaused(true);
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 42) {
      if (diff > 0) handleNextService();
      else handlePrevService();
    }
    touchStartX.current = null;
    setIsCarouselPaused(false);
  };

  // Fetch live backend data for Homepage sections
  useEffect(() => {
    let mounted = true;

    const loadServices = async () => {
      try {
        const res = await AllServices();
        if (!mounted) return;
        if (res.data?.status === true || res.data?.success === true) {
          const list = Array.isArray(res.data.data)
            ? res.data.data.filter((s) => s.isDelete !== true)
            : [];
          setServices(list);
          setServicesError(false);
        } else {
          setServices([]);
        }
      } catch (err) {
        if (mounted) {
          setServices([]);
          setServicesError(true);
        }
      } finally {
        if (mounted) setLoadingServices(false);
      }
    };

    const loadCourses = async () => {
      try {
        const res = await AllCourse({});
        if (!mounted) return;
        if (res.data?.status === true || res.data?.success === true) {
          const list = Array.isArray(res.data.data)
            ? res.data.data.filter((c) => c.isDelete !== true)
            : [];
          setCourses(list);
        } else {
          setCourses([]);
        }
      } catch (err) {
        if (mounted) setCourses([]);
      } finally {
        if (mounted) setLoadingCourses(false);
      }
    };

    const loadTrainers = async () => {
      try {
        const res = await GetAllInstructors();
        if (!mounted) return;
        if (res.data?.status === true || res.data?.success === true) {
          const list = Array.isArray(res.data.data) ? res.data.data : [];
          setTrainers(list);
        } else {
          setTrainers([]);
        }
      } catch (err) {
        if (mounted) setTrainers([]);
      } finally {
        if (mounted) setLoadingTrainers(false);
      }
    };

    loadServices();
    loadCourses();
    loadTrainers();

    return () => {
      mounted = false;
    };
  }, []);

  // Scroll reveal for homepage sections & cards (fast-scroll safe: never leaves sections blank)
  useEffect(() => {
    const items = Array.from(document.querySelectorAll(".home-reveal"));
    if (!items.length) return undefined;

    const revealVisible = () => {
      const limit = window.innerHeight + 180;
      items.forEach((el) => {
        if (!el.classList.contains("is-visible")) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= limit) {
            el.classList.add("is-visible");
          }
        }
      });
    };

    revealVisible();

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

    items.forEach((el) => observer.observe(el));
    window.addEventListener("scroll", revealVisible, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", revealVisible);
    };
  }, [services.length, courses.length, trainers.length]);

  const getCategoryLabel = (cat) => {
    if (!cat) return "";
    return typeof cat === "object" ? cat.categoryName || "" : cat;
  };

  const getTrainerName = (trainer) => {
    if (!trainer) return "";
    if (typeof trainer === "object") {
      return trainer.name || trainer.fullName || trainer.username || "";
    }
    const found = trainers.find((t) => String(t._id) === String(trainer));
    return found?.name || found?.fullName || "";
  };

  const serviceFallbackImages = [
    "/images/facecare.jpg",
    "/images/haircare.jpg",
    "/images/bridalmakeup.jpg",
    "/images/nailss.jpg",
  ];

  const courseFallbackImages = [
    "/images/makartistry.jpg",
    "/images/courseabout.jpg",
    "/images/gall4.jpg",
    "/images/accessrymakeup.jpg",
  ];

  return (
    <main className="elora-home">
      {/* 1. HERO SECTION */}
      <HeroSection />

      {/* 2. ABOUT ELORA SECTION */}
      <section className="up-section elora-home-about">
        <div className="up-container elora-home-about-grid">
          {/* Left Luxury Collage */}
          <div className="elora-about-collage home-reveal">
            <div className="elora-about-circle-img">
              <img
                src="/images/Luxurious Sunlit Beauty Salon.png"
                alt="Elora Beauty Academy luxury salon studio"
                loading="lazy"
              />
            </div>

            <div className="elora-about-tile elora-about-tile-top">
              <img
                src="/images/aboutimg1.jpg"
                alt="Skincare treatment at Elora"
                loading="lazy"
              />
            </div>

            <div className="elora-about-tile elora-about-tile-mid">
              <img
                src="/images/about2.jpg"
                alt="Hair styling artistry"
                loading="lazy"
              />
            </div>

            <div className="elora-about-tile elora-about-tile-btm">
              <img
                src="/images/service1.jpg"
                alt="Nail and beauty care"
                loading="lazy"
              />
            </div>
          </div>

          {/* Center Editorial Text */}
          <div className="elora-about-copy home-reveal">
            <span className="up-eyebrow">
              <span className="up-eyebrow-line" />
              About Elora
            </span>

            <h2 className="up-heading elora-about-title">
              Where Beauty Meets <em>Professional Excellence</em>
            </h2>

            <p className="up-subtitle">
              At Elora Beauty Academy, we are dedicated to enhancing your
              natural beauty and empowering you with professional beauty skills.
              Join our academy and be a part of a growing community of beauty
              professionals while enjoying refined salon care.
            </p>

            <div className="elora-about-cta">
              <Link to="/about" className="up-btn up-btn-gold">
                <span>Know More</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>

          {/* Right Live Backend Highlights */}
          <div className="elora-about-stats home-reveal">
            <div className="elora-stat-box">
              <span className="elora-stat-icon">
                <Sparkles size={20} />
              </span>
              <strong>
                {loadingServices ? "—" : services.length}
              </strong>
              <span>Salon Services</span>
            </div>

            <div className="elora-stat-box">
              <span className="elora-stat-icon">
                <GraduationCap size={20} />
              </span>
              <strong>
                {loadingCourses ? "—" : courses.length}
              </strong>
              <span>Academy Courses</span>
            </div>

            <div className="elora-stat-box">
              <span className="elora-stat-icon">
                <Users size={20} />
              </span>
              <strong>
                {loadingTrainers ? "—" : trainers.length}
              </strong>
              <span>Expert Trainers</span>
            </div>

            <div className="elora-stat-box">
              <span className="elora-stat-icon">
                <Award size={20} />
              </span>
              <strong>Elora</strong>
              <span>Certified Studio</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. OUR SERVICES SECTION (LIVE BACKEND CAROUSEL) */}
      <section className="up-section up-section-alt elora-home-services" id="services">
        <div className="up-container">
          <div className="elora-srv-header home-reveal">
            <div className="elora-srv-ornament" aria-hidden="true">
              <span className="elora-ornament-line" />
              <span className="elora-ornament-diamond" />
              <svg
                className="elora-ornament-lotus"
                width="38"
                height="24"
                viewBox="0 0 38 24"
                fill="none"
              >
                <path
                  d="M19 2C16.5 7.5 16.5 13 19 19C21.5 13 21.5 7.5 19 2Z"
                  fill="currentColor"
                />
                <path
                  d="M19 19C14 15.5 11.5 10.5 12 5.5C15.5 8 17.8 13 19 19Z"
                  fill="currentColor"
                  opacity="0.88"
                />
                <path
                  d="M19 19C24 15.5 26.5 10.5 26 5.5C22.5 8 20.2 13 19 19Z"
                  fill="currentColor"
                  opacity="0.88"
                />
                <path
                  d="M18 19.5C11.5 18 7 14 5.5 9.5C10.5 10.5 14.5 14.5 18 19.5Z"
                  fill="currentColor"
                  opacity="0.7"
                />
                <path
                  d="M20 19.5C26.5 18 31 14 32.5 9.5C27.5 10.5 23.5 14.5 20 19.5Z"
                  fill="currentColor"
                  opacity="0.7"
                />
              </svg>
              <span className="elora-ornament-diamond" />
              <span className="elora-ornament-line" />
            </div>

            <h2 className="up-heading elora-srv-main-heading">
              Our <em>Services</em>
            </h2>

            <div className="elora-srv-subrow">
              <span className="elora-srv-subline" aria-hidden="true" />
              <p>Enhance Your Beauty With Our Premium Services</p>
              <span className="elora-srv-subline" aria-hidden="true" />
            </div>
          </div>

          {loadingServices ? (
            <div className="elora-home-state">
              <div className="elora-spinner" />
              <p>Loading our beauty services...</p>
            </div>
          ) : servicesError ? (
            <div className="elora-home-state">
              <p>Unable to load services right now. Please try again shortly.</p>
            </div>
          ) : services.length === 0 ? (
            <div className="elora-home-state">
              <p>No salon services are published yet. Please check back soon.</p>
            </div>
          ) : (
            <div
              className="elora-srv-carousel home-reveal"
              onMouseEnter={() => setIsCarouselPaused(true)}
              onMouseLeave={() => setIsCarouselPaused(false)}
              onFocus={() => setIsCarouselPaused(true)}
              onBlur={() => setIsCarouselPaused(false)}
            >
              {services.length > cardsPerView && (
                <button
                  type="button"
                  className="elora-srv-nav-btn elora-srv-prev"
                  onClick={handlePrevService}
                  aria-label="Previous services"
                >
                  <ChevronLeft size={20} />
                </button>
              )}

              <div
                className="elora-srv-viewport"
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
              >
                <div
                  className="elora-srv-track"
                  style={{
                    "--cards-per-view": cardsPerView,
                    transform: `translate3d(calc(-${safeServiceIndex} * (100% / var(--cards-per-view))), 0, 0)`,
                  }}
                >
                  {services.map((service, index) => (
                    <div
                      key={service._id || index}
                      className="elora-srv-slide"
                    >
                      <article className="up-card elora-srv-card">
                        <Link
                          to={`/servicedetail/${service._id}`}
                          className="elora-srv-img-wrap"
                        >
                          <img
                            src={
                              service.image ||
                              serviceFallbackImages[
                                index % serviceFallbackImages.length
                              ]
                            }
                            alt={service.serviceName}
                            loading="lazy"
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src =
                                serviceFallbackImages[
                                  index % serviceFallbackImages.length
                                ];
                            }}
                          />
                          {getCategoryLabel(service.category) && (
                            <span className="elora-srv-badge">
                              {getCategoryLabel(service.category)}
                            </span>
                          )}
                        </Link>

                        <div className="elora-srv-body">
                          <Link
                            to={`/servicedetail/${service._id}`}
                            className="elora-srv-title-link"
                          >
                            <h3>{service.serviceName}</h3>
                          </Link>

                          {service.description && (
                            <p className="elora-srv-desc">
                              {service.description}
                            </p>
                          )}

                          <div className="elora-srv-meta">
                            {service.price != null && service.price !== "" && (
                              <strong className="elora-srv-price">
                                ₹{Number(service.price).toLocaleString("en-IN")}
                              </strong>
                            )}
                            {service.duration && (
                              <span className="elora-srv-duration">
                                <Clock size={14} />
                                {service.duration}
                              </span>
                            )}
                          </div>

                          <div className="elora-srv-actions">
                            <Link
                              to={`/bookappointment/${service._id}`}
                              className="up-btn up-btn-gold elora-srv-book"
                            >
                              <span>Book Now</span>
                              <ArrowRight size={14} />
                            </Link>
                            <Link
                              to={`/servicedetail/${service._id}`}
                              className="elora-srv-details-link"
                            >
                              Details
                            </Link>
                          </div>
                        </div>
                      </article>
                    </div>
                  ))}
                </div>
              </div>

              {services.length > cardsPerView && (
                <button
                  type="button"
                  className="elora-srv-nav-btn elora-srv-next"
                  onClick={handleNextService}
                  aria-label="Next services"
                >
                  <ChevronRight size={20} />
                </button>
              )}

              {maxServiceIndex > 0 && (
                <div
                  className="elora-srv-dots"
                  role="tablist"
                  aria-label="Service carousel pages"
                >
                  {Array.from({ length: maxServiceIndex + 1 }).map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      role="tab"
                      aria-selected={idx === safeServiceIndex}
                      aria-label={`Show services slide ${idx + 1}`}
                      className={`elora-srv-dot ${
                        idx === safeServiceIndex ? "active" : ""
                      }`}
                      onClick={() => setServiceIndex(idx)}
                    />
                  ))}
                </div>
              )}

              <div className="elora-srv-explore-wrap">
                <Link to="/services" className="elora-srv-explore-btn">
                  <span>Explore All Services</span>
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 4. OUR BEAUTY ACADEMY & EXPERT TRAINERS SECTION */}
      <section className="up-section elora-home-academy">
        <div className="up-container">
          <div className="elora-academy-layout">
            {/* LEFT: ACADEMY COURSES CAROUSEL */}
            <div className="elora-academy-courses-col">
              <div className="elora-academy-top home-reveal">
                <div className="elora-srv-ornament" aria-hidden="true">
                  <span className="elora-ornament-line" />
                  <span className="elora-ornament-diamond" />
                  <svg
                    width="34"
                    height="22"
                    viewBox="0 0 38 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="elora-lotus-svg"
                  >
                    <path
                      d="M19 2C16.2 7.5 16.2 13.5 19 19C21.8 13.5 21.8 7.5 19 2Z"
                      fill="currentColor"
                    />
                    <path
                      d="M19 19C14 15.5 11.5 10.5 12 5.5C15.5 8 17.8 13 19 19Z"
                      fill="currentColor"
                      opacity="0.88"
                    />
                    <path
                      d="M19 19C24 15.5 26.5 10.5 26 5.5C22.5 8 20.2 13 19 19Z"
                      fill="currentColor"
                      opacity="0.88"
                    />
                    <path
                      d="M18 19.5C11.5 18 7 14 5.5 9.5C10.5 10.5 14.5 14.5 18 19.5Z"
                      fill="currentColor"
                      opacity="0.7"
                    />
                    <path
                      d="M20 19.5C26.5 18 31 14 32.5 9.5C27.5 10.5 23.5 14.5 20 19.5Z"
                      fill="currentColor"
                      opacity="0.7"
                    />
                  </svg>
                  <span className="elora-ornament-diamond" />
                  <span className="elora-ornament-line" />
                </div>

                <h2 className="up-heading elora-academy-heading">
                  Our Beauty Academy
                </h2>

                <div className="elora-academy-subrow">
                  <span className="elora-srv-subline" aria-hidden="true" />
                  <p className="elora-academy-subtitle">Learn, Grow, Excel</p>
                  <span className="elora-srv-subline" aria-hidden="true" />
                </div>

                <div className="elora-academy-cta-wrap">
                  <Link to="/beauty" className="elora-academy-view-btn">
                    <span>View All Courses</span>
                    <ArrowRight size={15} />
                  </Link>
                </div>
              </div>

              {loadingCourses ? (
                <div className="elora-home-state">
                  <div className="elora-spinner" />
                  <p>Loading academy courses...</p>
                </div>
              ) : courses.length === 0 ? (
                <div className="elora-home-state">
                  <p>No academy courses are available right now.</p>
                </div>
              ) : (
                <div className="elora-crs-carousel home-reveal">
                  {courses.length > coursesPerView && (
                    <button
                      type="button"
                      className="elora-srv-nav-btn elora-crs-prev"
                      onClick={handlePrevCourse}
                      aria-label="Previous courses"
                    >
                      <ChevronLeft size={20} />
                    </button>
                  )}

                  <div
                    className="elora-crs-viewport"
                    onTouchStart={handleCourseTouchStart}
                    onTouchEnd={handleCourseTouchEnd}
                  >
                    <div
                      className="elora-crs-track"
                      style={{
                        "--courses-per-view": coursesPerView,
                        transform: `translate3d(calc(-${safeCourseIndex} * (100% / var(--courses-per-view))), 0, 0)`,
                      }}
                    >
                      {courses.map((course, index) => {
                        const trainerLabel = getTrainerName(
                          course.trainerId || course.trainer
                        );
                        const categoryLabel = getCategoryLabel(course.category);

                        return (
                          <div
                            key={course._id || index}
                            className="elora-crs-slide"
                          >
                            <article className="up-card elora-crs-card">
                              <Link
                                to={`/coursedetails/${course._id}`}
                                className="elora-crs-img-wrap"
                              >
                                <img
                                  src={
                                    course.image ||
                                    courseFallbackImages[
                                      index % courseFallbackImages.length
                                    ]
                                  }
                                  alt={course.courseName}
                                  loading="lazy"
                                  onError={(e) => {
                                    e.currentTarget.onerror = null;
                                    e.currentTarget.src =
                                      courseFallbackImages[
                                        index % courseFallbackImages.length
                                      ];
                                  }}
                                />
                                {categoryLabel && (
                                  <span className="elora-crs-cat">
                                    {categoryLabel}
                                  </span>
                                )}
                              </Link>

                              <div className="elora-crs-body">
                                <Link
                                  to={`/coursedetails/${course._id}`}
                                  className="elora-crs-title-link"
                                >
                                  <h3>{course.courseName}</h3>
                                </Link>

                                {course.description && (
                                  <p className="elora-crs-desc">
                                    {course.description}
                                  </p>
                                )}

                                <div className="elora-crs-meta">
                                  {course.fee != null && course.fee !== "" && (
                                    <span className="elora-crs-fee">
                                      ₹{Number(course.fee).toLocaleString("en-IN")}
                                    </span>
                                  )}
                                  {course.duration && (
                                    <span className="elora-crs-dur">
                                      <Clock size={13} />
                                      {course.duration}
                                    </span>
                                  )}
                                </div>

                                {trainerLabel && (
                                  <div className="elora-crs-trainer">
                                    <User size={13} />
                                    <span>
                                      Trainer: <strong>{trainerLabel}</strong>
                                    </span>
                                  </div>
                                )}

                                <Link
                                  to={`/coursedetails/${course._id}`}
                                  className="elora-crs-view-btn"
                                >
                                  <span>View Course</span>
                                  <ArrowRight size={14} />
                                </Link>
                              </div>
                            </article>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {courses.length > coursesPerView && (
                    <button
                      type="button"
                      className="elora-srv-nav-btn elora-crs-next"
                      onClick={handleNextCourse}
                      aria-label="Next courses"
                    >
                      <ChevronRight size={20} />
                    </button>
                  )}

                  {maxCourseIndex > 0 && (
                    <div
                      className="elora-srv-dots elora-crs-dots"
                      role="tablist"
                      aria-label="Courses carousel pages"
                    >
                      {Array.from({ length: maxCourseIndex + 1 }).map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          role="tab"
                          aria-selected={idx === safeCourseIndex}
                          aria-label={`Show courses slide ${idx + 1}`}
                          className={`elora-srv-dot ${
                            idx === safeCourseIndex ? "active" : ""
                          }`}
                          onClick={() => setCourseIndex(idx)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* RIGHT: OUR EXPERT TRAINERS SHOWCASE */}
            <aside className="elora-trainers-panel home-reveal">
              <div className="elora-trainers-panel-inner">
                <span className="elora-trainers-eyebrow">
                  Certified Mentors
                </span>
                <h3>Our Expert Trainers</h3>
                <p>
                  Learn from the best in the beauty industry with guided
                  practical sessions and personal mentorship.
                </p>

                {loadingTrainers ? (
                  <p className="elora-trainers-empty">Loading trainers...</p>
                ) : trainers.length === 0 ? (
                  <p className="elora-trainers-empty">
                    Trainer profiles will appear here once added.
                  </p>
                ) : (
                  <div className="elora-trainers-mini-list">
                    {trainers.map((person, idx) => (
                      <div
                        key={person._id || idx}
                        className="elora-trainer-mini-card"
                      >
                        <div className="elora-trainer-mini-avatar">
                          {person.profileImage || person.image ? (
                            <img
                              src={person.profileImage || person.image}
                              alt={person.name || "Trainer"}
                              loading="lazy"
                            />
                          ) : (
                            <span>
                              {(person.name || "T").charAt(0).toUpperCase()}
                            </span>
                          )}
                        </div>
                        <div className="elora-trainer-mini-info">
                          <strong>
                            {person.name ||
                              person.fullName ||
                              "Beauty Expert"}
                          </strong>
                          <span>
                            {person.specialization ||
                              person.qualification ||
                              "Beauty Specialist"}
                          </span>
                          {person.experience && (
                            <small>{person.experience} Years Experience</small>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <Link to="/beauty#experts" className="up-btn up-btn-ivory">
                  <span>Meet Our Trainers</span>
                  <ArrowRight size={15} />
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* 5. TESTIMONIALS / CLIENT REVIEWS */}
      <CustomerReviews />

      {/* 6. APPOINTMENT BOOKING CTA BANNER */}
      <section className="up-section elora-booking-cta-section">
        <div className="up-container">
          <div className="elora-booking-cta-card home-reveal">
            <div className="elora-booking-cta-content">
              <span className="elora-cta-eyebrow">Luxury Salon Experience</span>
              <h2>Book Your Appointment Today</h2>
              <p>
                Take the first step towards your beauty goals with Elora.
                Choose your preferred treatment, expert beautician, and time
                slot effortlessly.
              </p>
              <Link
                to="/bookappointment"
                className="up-btn up-btn-ivory elora-booking-cta-btn"
              >
                <span>Book Now</span>
                <ArrowRight size={15} />
              </Link>
            </div>

            <div className="elora-booking-cta-media">
              <img
                src="/images/spa.jpg"
                alt="Book your luxury beauty appointment at Elora"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>

      <style>{`
        .home-reveal {
          opacity: 0;
          transform: translateY(24px);
          transition: opacity 0.7s ease, transform 0.7s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .home-reveal.is-visible {
          opacity: 1;
          transform: translateY(0);
        }

        /* ABOUT HOMEPAGE */
        .elora-home-about-grid {
          display: grid;
          grid-template-columns: 1.05fr 1fr 0.78fr;
          align-items: center;
          gap: clamp(24px, 4vw, 48px);
        }

        .elora-about-collage {
          position: relative;
          height: 360px;
          max-width: 440px;
          width: 100%;
          margin: 0 auto;
        }

        .elora-about-circle-img {
          position: absolute;
          left: 0;
          top: 16px;
          width: 265px;
          height: 265px;
          border-radius: 50%;
          overflow: hidden;
          border: 6px solid var(--ivory);
          box-shadow: var(--up-card-shadow);
          z-index: 1;
        }

        .elora-about-tile {
          position: absolute;
          overflow: hidden;
          border-radius: 16px;
          border: 4px solid var(--ivory);
          box-shadow: var(--up-card-shadow);
          z-index: 2;
        }

        .elora-about-tile-top {
          top: 0;
          right: 6%;
          width: 145px;
          height: 112px;
        }

        .elora-about-tile-mid {
          top: 124px;
          right: 0;
          width: 155px;
          height: 115px;
        }

        .elora-about-tile-btm {
          bottom: 4px;
          right: 16%;
          width: 138px;
          height: 104px;
        }

        .elora-about-circle-img img,
        .elora-about-tile img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          transition: transform 0.6s ease;
        }

        .elora-about-collage:hover img {
          transform: scale(1.04);
        }

        .elora-about-title {
          font-size: clamp(30px, 3.2vw, 44px);
        }

        .elora-about-cta {
          margin-top: 24px;
        }

        .elora-about-stats {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
        }

        .elora-stat-box {
          background: var(--up-surface);
          border: 1px solid var(--border);
          border-radius: 18px;
          padding: 18px 14px;
          text-align: center;
          box-shadow: var(--up-card-shadow);
          transition: var(--up-transition);
        }

        .elora-stat-box:hover {
          transform: translateY(-4px);
          border-color: var(--gold);
        }

        .elora-stat-icon {
          width: 38px;
          height: 38px;
          margin: 0 auto 8px;
          border-radius: 50%;
          background: var(--up-surface-soft);
          color: var(--primary);
          display: grid;
          place-items: center;
        }

        .elora-stat-box strong {
          display: block;
          font-family: var(--font-serif);
          color: var(--brown);
          font-size: 26px;
          font-weight: 700;
          line-height: 1.1;
          margin-bottom: 4px;
        }

        .elora-stat-box span {
          font-size: 13.5px;
          color: var(--muted);
          font-weight: 500;
        }

        /* SERVICES SECTION HEADER & CAROUSEL */
        .elora-srv-header {
          text-align: center;
          margin-bottom: 36px;
        }

        .elora-srv-ornament {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          color: var(--gold);
          margin-bottom: 8px;
        }

        .elora-ornament-line {
          width: 78px;
          height: 1px;
          background: linear-gradient(90deg, transparent, var(--gold));
        }

        .elora-ornament-line:last-child {
          background: linear-gradient(90deg, var(--gold), transparent);
        }

        .elora-ornament-diamond {
          width: 6px;
          height: 6px;
          background: var(--gold);
          transform: rotate(45deg);
          border-radius: 1px;
        }

        .elora-srv-main-heading {
          font-size: clamp(34px, 4.2vw, 52px);
          margin: 0 0 10px;
        }

        .elora-srv-subrow {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 16px;
          max-width: 760px;
          margin: 0 auto;
        }

        .elora-srv-subrow p {
          margin: 0;
          font-family: var(--font-serif);
          font-style: italic;
          font-size: clamp(16px, 1.8vw, 20px);
          color: var(--text);
        }

        .elora-srv-subline {
          flex: 1;
          max-width: 140px;
          height: 1px;
          background: linear-gradient(90deg, transparent, var(--gold));
        }

        .elora-srv-subline:last-child {
          background: linear-gradient(90deg, var(--gold), transparent);
        }

        .elora-srv-carousel {
          position: relative;
          padding-inline: 18px;
        }

        .elora-srv-viewport {
          overflow: hidden;
          margin-inline: -10px;
          padding-block: 10px 18px;
          touch-action: pan-y;
        }

        .elora-srv-track {
          display: flex;
          will-change: transform;
          transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .elora-srv-slide {
          flex: 0 0 calc(100% / var(--cards-per-view, 3));
          max-width: calc(100% / var(--cards-per-view, 3));
          padding-inline: 12px;
          display: flex;
        }

        .elora-srv-card {
          width: 100%;
          display: flex;
          flex-direction: column;
          border-radius: 22px;
          border: 1px solid rgba(214, 163, 84, 0.45);
        }

        .elora-srv-img-wrap {
          position: relative;
          height: 235px;
          overflow: hidden;
          display: block;
          background: var(--champagne);
        }

        .elora-srv-nav-btn {
          position: absolute;
          top: 40%;
          transform: translateY(-50%);
          z-index: 4;
          width: 44px;
          height: 44px;
          border-radius: 50%;
          border: 1px solid var(--border);
          background: var(--up-surface);
          color: var(--brown);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 10px 24px var(--shadow);
          transition: all 0.3s ease;
        }

        .elora-srv-nav-btn:hover {
          background: var(--up-gold-grad);
          color: #FFFDF9;
          border-color: transparent;
          transform: translateY(-50%) scale(1.06);
        }

        .elora-srv-prev {
          left: -18px;
        }

        .elora-srv-next {
          right: -18px;
        }

        .elora-srv-dots {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          margin-top: 10px;
        }

        .elora-srv-dot {
          width: 9px;
          height: 9px;
          padding: 0;
          border: none;
          border-radius: 999px;
          background: var(--border);
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .elora-srv-dot.active {
          width: 24px;
          background: var(--primary);
        }

        .elora-srv-explore-wrap {
          display: flex;
          justify-content: center;
          margin-top: 22px;
        }

        .elora-srv-explore-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 13px 32px;
          border-radius: 999px;
          background: var(--up-coffee-grad);
          color: #FFF8EF;
          font-family: var(--font-sans);
          font-size: 16px;
          font-weight: 600;
          letter-spacing: 0.3px;
          text-decoration: none;
          border: 2px solid #D6A354;
          box-shadow: 0 0 0 3px rgba(214, 163, 84, 0.2), 0 12px 26px rgba(59, 33, 20, 0.24);
          white-space: nowrap;
          transition: all 0.35s ease;
        }

        .elora-srv-explore-btn:hover {
          background: var(--up-gold-grad);
          color: #FFFDF9;
          transform: translateY(-2px);
          box-shadow: 0 0 0 4px rgba(214, 163, 84, 0.32), 0 16px 32px rgba(184, 121, 50, 0.32);
        }

        html[data-theme="dark"] .elora-srv-explore-btn {
          background: var(--up-gold-grad);
          color: #1F140D;
          border-color: #F2D29A;
        }

        .elora-srv-img-wrap img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          transition: transform 0.65s ease;
        }

        .elora-srv-card:hover .elora-srv-img-wrap img {
          transform: scale(1.07);
        }

        .elora-srv-badge {
          position: absolute;
          top: 12px;
          left: 12px;
          padding: 5px 12px;
          border-radius: 999px;
          background: var(--up-surface-glass);
          backdrop-filter: blur(8px);
          color: var(--brown);
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.4px;
          border: 1px solid var(--border);
        }

        .elora-srv-body {
          padding: 22px 24px 24px;
          display: flex;
          flex-direction: column;
          flex: 1;
        }

        .elora-srv-title-link {
          text-decoration: none;
        }

        .elora-srv-body h3 {
          font-family: var(--font-serif);
          color: var(--brown);
          font-size: 23px;
          font-weight: 600;
          margin: 0 0 10px;
          line-height: 1.3;
        }

        .elora-srv-desc {
          color: var(--muted);
          font-size: 15px;
          line-height: 1.68;
          margin: 0 0 18px;
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .elora-srv-meta {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-top: auto;
          padding-top: 14px;
          border-top: 1px solid var(--border);
          margin-bottom: 18px;
        }

        .elora-srv-price {
          font-family: var(--font-serif);
          color: var(--primary);
          font-size: 22px;
          font-weight: 700;
        }

        .elora-srv-duration {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: var(--muted);
          font-size: 14px;
        }

        .elora-srv-actions {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }

        .elora-srv-book {
          padding: 11px 20px;
          font-size: 14.5px;
          flex: 1;
        }

        .elora-srv-details-link {
          padding: 11px 18px;
          border-radius: 999px;
          border: 1px solid var(--border);
          color: var(--brown);
          font-size: 14.5px;
          font-weight: 600;
          text-decoration: none;
          transition: all 0.3s ease;
        }

        .elora-srv-details-link:hover {
          border-color: var(--gold);
          background: var(--champagne);
        }

        /* ACADEMY + TRAINERS LAYOUT */
        .elora-home-academy .up-container {
          max-width: 1540px;
        }

        .elora-academy-layout {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 335px;
          gap: 26px;
          align-items: start;
        }

        .elora-academy-courses-col {
          min-width: 0;
        }

        .elora-academy-top {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          margin-bottom: 24px;
        }

        .elora-academy-heading {
          font-size: clamp(28px, 3vw, 42px);
          font-weight: 600;
          letter-spacing: 0.6px;
          text-transform: uppercase;
          margin: 0 0 6px;
          color: var(--brown);
        }

        .elora-academy-subrow {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 14px;
          margin-bottom: 16px;
          width: 100%;
          max-width: 520px;
        }

        .elora-academy-subtitle {
          margin: 0;
          font-family: var(--font-serif);
          font-style: italic;
          font-size: clamp(19px, 2vw, 25px);
          color: var(--primary);
          white-space: nowrap;
        }

        .elora-academy-cta-wrap {
          display: flex;
          justify-content: center;
        }

        .elora-academy-view-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 10px 24px;
          border-radius: 999px;
          background: var(--up-coffee-grad);
          color: #FFF8EF;
          font-family: var(--font-sans);
          font-size: 14.5px;
          font-weight: 600;
          text-decoration: none;
          border: 1.5px solid #D6A354;
          box-shadow: 0 8px 20px rgba(59, 33, 20, 0.2);
          transition: all 0.35s ease;
        }

        .elora-academy-view-btn:hover {
          background: var(--up-gold-grad);
          color: #FFFDF9;
          transform: translateY(-2px);
          box-shadow: 0 12px 24px rgba(184, 121, 50, 0.28);
        }

        html[data-theme="dark"] .elora-academy-view-btn {
          background: var(--up-gold-grad);
          color: #1F140D;
          border-color: #F2D29A;
        }

        /* COURSES HORIZONTAL CAROUSEL */
        .elora-crs-carousel {
          position: relative;
          padding-inline: 16px;
        }

        .elora-crs-viewport {
          overflow: hidden;
          margin-inline: -10px;
          padding-block: 10px 20px;
          touch-action: pan-y;
        }

        .elora-crs-track {
          display: flex;
          will-change: transform;
          transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .elora-crs-slide {
          flex: 0 0 calc(100% / var(--courses-per-view, 3));
          max-width: calc(100% / var(--courses-per-view, 3));
          padding-inline: 10px;
          display: flex;
        }

        .elora-crs-card {
          width: 100%;
          min-height: 440px;
          display: flex;
          flex-direction: column;
          border-radius: 20px;
          border: 1px solid rgba(214, 163, 84, 0.45);
          overflow: hidden;
        }

        .elora-crs-prev {
          left: -14px;
          top: 40%;
        }

        .elora-crs-next {
          right: -14px;
          top: 40%;
        }

        .elora-crs-dots {
          margin-top: 6px;
        }

        .elora-crs-img-wrap {
          position: relative;
          height: 205px;
          padding: 10px 10px 0;
          overflow: hidden;
          display: block;
          background: transparent;
        }

        .elora-crs-img-wrap img {
          width: 100%;
          height: 100%;
          border-radius: 14px;
          object-fit: cover;
          display: block;
          transition: transform 0.65s ease;
        }

        .elora-crs-card:hover .elora-crs-img-wrap img {
          transform: scale(1.05);
        }

        .elora-crs-cat {
          position: absolute;
          top: 18px;
          left: 18px;
          padding: 4px 11px;
          border-radius: 999px;
          background: var(--up-surface-glass);
          border: 1px solid var(--border);
          color: var(--brown);
          font-size: 11px;
          font-weight: 600;
        }

        .elora-crs-body {
          padding: 16px 19px 20px;
          display: flex;
          flex-direction: column;
          flex: 1;
        }

        .elora-crs-title-link {
          text-decoration: none;
        }

        .elora-crs-body h3 {
          font-family: var(--font-serif);
          color: var(--brown);
          font-size: 21px;
          font-weight: 600;
          line-height: 1.32;
          margin: 0 0 8px;
        }

        .elora-crs-desc {
          color: var(--muted);
          font-size: 14.5px;
          line-height: 1.6;
          margin: 0 0 14px;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .elora-crs-meta {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding-top: 12px;
          border-top: 1px solid var(--border);
          margin-top: auto;
        }

        .elora-crs-fee {
          color: var(--primary);
          font-family: var(--font-serif);
          font-size: 20px;
          font-weight: 700;
        }

        .elora-crs-dur {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          color: var(--muted);
          font-size: 13.5px;
          white-space: nowrap;
        }

        .elora-crs-trainer {
          margin-top: 10px;
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 13.5px;
          color: var(--muted);
        }

        .elora-crs-trainer svg {
          color: var(--primary);
          flex-shrink: 0;
        }

        .elora-crs-trainer strong {
          color: var(--brown);
          font-weight: 600;
        }

        .elora-crs-view-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          margin-top: 14px;
          padding: 10px 16px;
          border-radius: 999px;
          background: var(--up-surface-soft);
          border: 1px solid rgba(214, 163, 84, 0.55);
          color: var(--brown);
          font-size: 14px;
          font-weight: 600;
          text-decoration: none;
          transition: all 0.3s ease;
        }

        .elora-crs-view-btn:hover {
          background: var(--up-gold-grad);
          color: #FFFDF9;
          border-color: transparent;
          transform: translateY(-1px);
        }

        /* EXPERT TRAINERS PANEL */
        .elora-trainers-panel {
          background: var(--up-coffee-grad);
          color: #FFF8EF;
          border-radius: 24px;
          padding: 30px 26px;
          border: 1px solid rgba(214, 163, 84, 0.35);
          box-shadow: 0 22px 48px rgba(43, 23, 13, 0.24);
          position: relative;
          overflow: hidden;
        }

        .elora-trainers-panel::before {
          content: "";
          position: absolute;
          top: -60px;
          right: -60px;
          width: 220px;
          height: 220px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(214, 163, 84, 0.28), transparent 70%);
          pointer-events: none;
        }

        .elora-trainers-panel-inner {
          position: relative;
          z-index: 1;
        }

        .elora-trainers-eyebrow {
          display: inline-block;
          color: #E4BA75;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 2px;
          text-transform: uppercase;
          margin-bottom: 8px;
        }

        .elora-trainers-panel h3 {
          font-family: var(--font-serif);
          color: #FFF8EF;
          font-size: 28px;
          font-weight: 600;
          margin: 0 0 10px;
        }

        .elora-trainers-panel > div > p {
          color: #E5D4C1;
          font-size: 15px;
          line-height: 1.65;
          margin: 0 0 20px;
        }

        .elora-trainers-mini-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-bottom: 22px;
          max-height: 360px;
          overflow-y: auto;
          padding-right: 4px;
        }

        .elora-trainer-mini-card {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 12px;
          border-radius: 14px;
          background: rgba(255, 248, 239, 0.08);
          border: 1px solid rgba(214, 163, 84, 0.25);
          transition: background 0.25s ease;
        }

        .elora-trainer-mini-card:hover {
          background: rgba(255, 248, 239, 0.14);
        }

        .elora-trainer-mini-avatar {
          width: 50px;
          height: 50px;
          border-radius: 50%;
          overflow: hidden;
          border: 2px solid #D6A354;
          background: rgba(214, 163, 84, 0.25);
          color: #FFF8EF;
          display: grid;
          place-items: center;
          font-family: var(--font-serif);
          font-size: 20px;
          flex-shrink: 0;
        }

        .elora-trainer-mini-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .elora-trainer-mini-info {
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .elora-trainer-mini-info strong {
          color: #FFF8EF;
          font-family: var(--font-serif);
          font-size: 17px;
          font-weight: 500;
        }

        .elora-trainer-mini-info span {
          color: #E4BA75;
          font-size: 13px;
        }

        .elora-trainer-mini-info small {
          color: #D2BFA9;
          font-size: 12px;
        }

        .elora-trainers-empty {
          color: #DECBB6;
          font-size: 13.5px;
          margin-bottom: 20px;
        }

        /* BOOKING CTA BANNER */
        .elora-booking-cta-section {
          padding-block: clamp(48px, 5.6vw, 80px);
        }

        .elora-booking-cta-card {
          width: 100%;
          margin: 0 auto;
          background: var(--up-coffee-grad);
          border-radius: 25px;
          border: 1px solid rgba(214, 163, 84, 0.42);
          box-shadow: 0 20px 48px rgba(43, 23, 13, 0.22);
          display: grid;
          grid-template-columns: 1.08fr 0.92fr;
          overflow: hidden;
          align-items: stretch;
        }

        .elora-booking-cta-content {
          padding: clamp(32px, 4.2vw, 50px) clamp(32px, 4.6vw, 54px);
          color: #FFF8EF;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: flex-start;
        }

        .elora-cta-eyebrow {
          display: inline-block;
          color: #E4BA75;
          font-size: 11.5px;
          font-weight: 700;
          letter-spacing: 2.2px;
          text-transform: uppercase;
          margin-bottom: 10px;
        }

        .elora-booking-cta-content h2 {
          font-family: var(--font-serif);
          color: #FFF8EF;
          font-size: clamp(29px, 3.3vw, 42px);
          font-weight: 600;
          line-height: 1.2;
          margin: 0 0 13px;
        }

        .elora-booking-cta-content p {
          color: #E7D5C1;
          font-size: 16.5px;
          line-height: 1.7;
          max-width: 475px;
          margin: 0 0 23px;
        }

        .elora-booking-cta-card .elora-booking-cta-btn {
          padding: 12px 27px;
          font-size: 15.2px;
          gap: 8px;
        }

        .elora-booking-cta-media {
          height: 100%;
          min-height: 285px;
          max-height: 365px;
          position: relative;
        }

        .elora-booking-cta-media::before {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(90deg, rgba(59, 33, 20, 0.65) 0%, transparent 45%);
          z-index: 1;
          pointer-events: none;
        }

        .elora-booking-cta-media img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        /* SHARED STATES */
        .elora-home-state {
          text-align: center;
          padding: 44px 20px;
          background: var(--up-surface);
          border: 1px solid var(--border);
          border-radius: 18px;
          color: var(--muted);
        }

        .elora-spinner {
          width: 32px;
          height: 32px;
          margin: 0 auto 12px;
          border: 2px solid var(--border);
          border-top-color: var(--primary);
          border-radius: 50%;
          animation: homeSpin 0.8s linear infinite;
        }

        @keyframes homeSpin {
          to {
            transform: rotate(360deg);
          }
        }

        /* RESPONSIVE */
        @media (max-width: 1200px) {
          .elora-srv-prev {
            left: -4px;
          }

          .elora-srv-next {
            right: -4px;
          }
        }

        @media (max-width: 1060px) {
          .elora-home-about-grid {
            grid-template-columns: 1fr 1fr;
          }

          .elora-about-stats {
            grid-column: 1 / -1;
            grid-template-columns: repeat(4, minmax(0, 1fr));
          }

          .elora-academy-layout {
            grid-template-columns: 1fr;
          }

          .elora-booking-cta-card {
            grid-template-columns: 1.05fr 0.95fr;
          }
        }

        @media (max-width: 768px) {
          .elora-srv-subline {
            display: none;
          }

          .elora-srv-nav-btn {
            width: 38px;
            height: 38px;
          }

          .elora-home-about-grid {
            grid-template-columns: 1fr;
          }

          .elora-about-stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .elora-crs-carousel {
            padding-inline: 12px;
          }

          .elora-crs-prev {
            left: -8px;
          }

          .elora-crs-next {
            right: -8px;
          }

          .elora-academy-subtitle {
            white-space: normal;
          }

          .elora-booking-cta-card {
            grid-template-columns: 1fr;
          }

          .elora-booking-cta-media {
            min-height: 225px;
            max-height: 265px;
          }

          .elora-booking-cta-media::before {
            background: linear-gradient(180deg, rgba(59, 33, 20, 0.55) 0%, transparent 45%);
          }
        }

        @media (max-width: 480px) {
          .elora-about-collage {
            height: 290px;
            max-width: 320px;
          }

          .elora-about-circle-img {
            width: 205px;
            height: 205px;
          }

          .elora-about-tile-top,
          .elora-about-tile-mid,
          .elora-about-tile-btm {
            width: 112px;
            height: 86px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .home-reveal {
            opacity: 1;
            transform: none;
            transition: none;
          }

          .elora-srv-track,
          .elora-crs-track {
            transition: none;
          }
        }
      `}</style>
    </main>
  );
}
