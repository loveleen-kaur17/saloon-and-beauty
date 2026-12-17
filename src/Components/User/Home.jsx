import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  Award,
  BookOpen,
  Clock,
  GraduationCap,
  Sparkles,
  Users,
} from "lucide-react";

import HeroSection from "./HeroSection";
import CustomerReviews from "./CustomerReviews";
import {
  AllCourse,
  AllServices,
  GetAllInstructors,
} from "../../services/AdminService";

gsap.registerPlugin(ScrollTrigger);

export default function Home() {
  const [services, setServices] = useState([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [servicesError, setServicesError] = useState(false);

  const [courses, setCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);

  const [trainers, setTrainers] = useState([]);
  const [loadingTrainers, setLoadingTrainers] = useState(true);

  // Smooth scrolling via Lenis (respects reduced motion)
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    if (prefersReduced) return undefined;

    const lenis = new Lenis({
      duration: 1.0,
      smoothWheel: true,
    });

    lenis.on("scroll", ScrollTrigger.update);

    let rafId;
    const raf = (time) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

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

  // Scroll reveal for homepage sections & cards
  useEffect(() => {
    const items = document.querySelectorAll(".home-reveal");
    if (!items.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );

    items.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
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

      {/* 3. OUR SERVICES SECTION (LIVE BACKEND DATA) */}
      <section className="up-section up-section-alt elora-home-services" id="services">
        <div className="up-container">
          <div className="elora-section-head home-reveal">
            <div className="elora-section-head-center">
              <span className="up-eyebrow">
                <span className="up-eyebrow-line" />
                Our Services
                <span className="up-eyebrow-line" />
              </span>
              <h2 className="up-heading">
                Enhance Your Beauty With Our <em>Premium Services</em>
              </h2>
            </div>

            <Link to="/services" className="up-btn up-btn-primary">
              <span>View All Services</span>
              <ArrowRight size={15} />
            </Link>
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
            <div className="elora-home-services-grid">
              {services.map((service, index) => (
                <article
                  key={service._id || index}
                  className="up-card elora-srv-card home-reveal"
                >
                  <Link
                    to={`/servicedetail/${service._id}`}
                    className="elora-srv-img-wrap"
                  >
                    <img
                      src={
                        service.image ||
                        serviceFallbackImages[index % serviceFallbackImages.length]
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
                      <p className="elora-srv-desc">{service.description}</p>
                    )}

                    <div className="elora-srv-meta">
                      {service.price != null && service.price !== "" && (
                        <strong className="elora-srv-price">
                          ₹{Number(service.price).toLocaleString("en-IN")}
                        </strong>
                      )}
                      {service.duration && (
                        <span className="elora-srv-duration">
                          <Clock size={13} />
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
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. OUR BEAUTY ACADEMY & EXPERT TRAINERS SECTION */}
      <section className="up-section elora-home-academy">
        <div className="up-container">
          <div className="elora-academy-layout">
            {/* LEFT: ACADEMY COURSES */}
            <div className="elora-academy-courses-col">
              <div className="elora-academy-top home-reveal">
                <div>
                  <span className="up-eyebrow">
                    <span className="up-eyebrow-line" />
                    Our Beauty Academy
                  </span>
                  <h2 className="up-heading">
                    Learn, Grow, <em>Excel</em>
                  </h2>
                </div>

                <Link to="/beauty" className="up-btn up-btn-gold">
                  <span>View All Courses</span>
                  <ArrowRight size={15} />
                </Link>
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
                <div className="elora-home-courses-grid">
                  {courses.map((course, index) => {
                    const trainerLabel = getTrainerName(course.trainerId);
                    const categoryLabel = getCategoryLabel(course.category);

                    return (
                      <article
                        key={course._id || index}
                        className="up-card elora-crs-card home-reveal"
                      >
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
                            <span className="elora-crs-cat">{categoryLabel}</span>
                          )}
                        </Link>

                        <div className="elora-crs-body">
                          <h3>{course.courseName}</h3>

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
                                <BookOpen size={13} />
                                {course.duration}
                              </span>
                            )}
                          </div>

                          {trainerLabel && (
                            <div className="elora-crs-trainer">
                              Trainer: <strong>{trainerLabel}</strong>
                            </div>
                          )}

                          <Link
                            to={`/coursedetails/${course._id}`}
                            className="elora-crs-link"
                          >
                            <span>View Course</span>
                            <ArrowRight size={14} />
                          </Link>
                        </div>
                      </article>
                    );
                  })}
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
              <Link to="/bookappointment" className="up-btn up-btn-ivory">
                <span>Book Now</span>
                <ArrowRight size={16} />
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
          font-size: clamp(28px, 3vw, 40px);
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
          font-size: 12.5px;
          color: var(--muted);
          font-weight: 500;
        }

        /* SECTION HEADERS */
        .elora-section-head {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 36px;
          flex-wrap: wrap;
        }

        .elora-section-head-center {
          flex: 1;
          min-width: 260px;
        }

        .elora-section-head .up-heading {
          font-size: clamp(28px, 3.3vw, 42px);
          margin-bottom: 0;
        }

        /* SERVICES GRID */
        .elora-home-services-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(265px, 1fr));
          gap: 22px;
        }

        .elora-srv-card {
          display: flex;
          flex-direction: column;
        }

        .elora-srv-img-wrap {
          position: relative;
          height: 205px;
          overflow: hidden;
          display: block;
          background: var(--champagne);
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
          padding: 18px 20px 20px;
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
          font-size: 20px;
          font-weight: 600;
          margin: 0 0 8px;
          line-height: 1.3;
        }

        .elora-srv-desc {
          color: var(--muted);
          font-size: 13.5px;
          line-height: 1.6;
          margin: 0 0 14px;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .elora-srv-meta {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin-top: auto;
          padding-top: 12px;
          border-top: 1px solid var(--border);
          margin-bottom: 14px;
        }

        .elora-srv-price {
          font-family: var(--font-serif);
          color: var(--primary);
          font-size: 20px;
          font-weight: 700;
        }

        .elora-srv-duration {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          color: var(--muted);
          font-size: 12.5px;
        }

        .elora-srv-actions {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }

        .elora-srv-book {
          padding: 9px 18px;
          font-size: 13px;
          flex: 1;
        }

        .elora-srv-details-link {
          padding: 9px 14px;
          border-radius: 999px;
          border: 1px solid var(--border);
          color: var(--brown);
          font-size: 13px;
          font-weight: 600;
          text-decoration: none;
          transition: all 0.3s ease;
        }

        .elora-srv-details-link:hover {
          border-color: var(--gold);
          background: var(--champagne);
        }

        /* ACADEMY + TRAINERS LAYOUT */
        .elora-academy-layout {
          display: grid;
          grid-template-columns: 1.45fr 0.85fr;
          gap: 28px;
          align-items: start;
        }

        .elora-academy-top {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 24px;
          flex-wrap: wrap;
        }

        .elora-academy-top .up-heading {
          font-size: clamp(28px, 3vw, 38px);
          margin-bottom: 0;
        }

        .elora-home-courses-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 18px;
        }

        .elora-crs-card {
          display: flex;
          flex-direction: column;
        }

        .elora-crs-img-wrap {
          position: relative;
          height: 165px;
          overflow: hidden;
          display: block;
          background: var(--champagne);
        }

        .elora-crs-img-wrap img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          transition: transform 0.65s ease;
        }

        .elora-crs-card:hover .elora-crs-img-wrap img {
          transform: scale(1.06);
        }

        .elora-crs-cat {
          position: absolute;
          top: 10px;
          left: 10px;
          padding: 4px 11px;
          border-radius: 999px;
          background: var(--up-surface-glass);
          border: 1px solid var(--border);
          color: var(--brown);
          font-size: 11px;
          font-weight: 600;
        }

        .elora-crs-body {
          padding: 16px 18px 18px;
          display: flex;
          flex-direction: column;
          flex: 1;
        }

        .elora-crs-body h3 {
          font-family: var(--font-serif);
          color: var(--brown);
          font-size: 18px;
          font-weight: 600;
          margin: 0 0 6px;
        }

        .elora-crs-desc {
          color: var(--muted);
          font-size: 13px;
          line-height: 1.55;
          margin: 0 0 12px;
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
          padding-top: 10px;
          border-top: 1px solid var(--border);
          margin-top: auto;
        }

        .elora-crs-fee {
          color: var(--primary);
          font-family: var(--font-serif);
          font-size: 17px;
          font-weight: 700;
        }

        .elora-crs-dur {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          color: var(--muted);
          font-size: 12px;
        }

        .elora-crs-trainer {
          margin-top: 8px;
          font-size: 12.5px;
          color: var(--muted);
        }

        .elora-crs-trainer strong {
          color: var(--brown);
        }

        .elora-crs-link {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          margin-top: 12px;
          color: var(--primary);
          font-size: 13px;
          font-weight: 700;
          text-decoration: none;
          transition: gap 0.25s ease;
        }

        .elora-crs-link:hover {
          gap: 11px;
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
          font-size: 14px;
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
          font-size: 16px;
          font-weight: 500;
        }

        .elora-trainer-mini-info span {
          color: #E4BA75;
          font-size: 12px;
        }

        .elora-trainer-mini-info small {
          color: #D2BFA9;
          font-size: 11px;
        }

        .elora-trainers-empty {
          color: #DECBB6;
          font-size: 13.5px;
          margin-bottom: 20px;
        }

        /* BOOKING CTA BANNER */
        .elora-booking-cta-card {
          background: var(--up-coffee-grad);
          border-radius: 26px;
          border: 1px solid rgba(214, 163, 84, 0.4);
          box-shadow: 0 22px 52px rgba(43, 23, 13, 0.22);
          display: grid;
          grid-template-columns: 1.15fr 0.85fr;
          overflow: hidden;
          align-items: center;
        }

        .elora-booking-cta-content {
          padding: clamp(30px, 5vw, 56px);
          color: #FFF8EF;
        }

        .elora-cta-eyebrow {
          display: inline-block;
          color: #E4BA75;
          font-size: 11.5px;
          font-weight: 700;
          letter-spacing: 2.4px;
          text-transform: uppercase;
          margin-bottom: 10px;
        }

        .elora-booking-cta-content h2 {
          font-family: var(--font-serif);
          color: #FFF8EF;
          font-size: clamp(28px, 3.4vw, 42px);
          font-weight: 600;
          margin: 0 0 14px;
        }

        .elora-booking-cta-content p {
          color: #E7D5C1;
          font-size: 15.5px;
          line-height: 1.75;
          max-width: 480px;
          margin: 0 0 24px;
        }

        .elora-booking-cta-media {
          height: 100%;
          min-height: 290px;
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
        }

        @media (max-width: 768px) {
          .elora-home-about-grid {
            grid-template-columns: 1fr;
          }

          .elora-about-stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .elora-home-courses-grid {
            grid-template-columns: 1fr;
          }

          .elora-booking-cta-card {
            grid-template-columns: 1fr;
          }

          .elora-booking-cta-media {
            min-height: 220px;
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
        }
      `}</style>
    </main>
  );
}
