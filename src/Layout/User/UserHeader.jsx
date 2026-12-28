import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  ChevronDown,
  GraduationCap,
  LogOut,
  Mail,
  MapPin,
  Menu,
  Moon,
  Phone,
  Scissors,
  Sparkles,
  Sun,
  User,
  Users,
  X,
} from "lucide-react";

const FacebookIcon = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

const InstagramIcon = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

import { getmyprofile } from "../../services/AuthService";
import { AllServices } from "../../services/AdminService";

export default function UserHeader() {
  const navigate = useNavigate();
  const location = useLocation();
  const headerRef = useRef(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [mobileDropdown, setMobileDropdown] = useState(null);
  const [profile, setProfile] = useState(null);
  const [scrolled, setScrolled] = useState(false);

  const [navServices, setNavServices] = useState([]);

  // LIGHT / DARK THEME (preserves existing localStorage & CustomEvent mechanism)
  const [theme, setTheme] = useState(
    () => localStorage.getItem("site-theme") || "light"
  );

  useEffect(() => {
    const handleThemeChange = (event) => {
      setTheme(event.detail);
    };

    window.addEventListener("themeChanged", handleThemeChange);
    return () => {
      window.removeEventListener("themeChanged", handleThemeChange);
    };
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    localStorage.setItem("site-theme", newTheme);
    document.documentElement.setAttribute("data-theme", newTheme);
    setTheme(newTheme);
    window.dispatchEvent(
      new CustomEvent("themeChanged", { detail: newTheme })
    );
  };

  const [isLoggedIn, setIsLoggedIn] = useState(
    () => !!localStorage.getItem("token")
  );

  // LOGIN STATUS
  useEffect(() => {
    const updateLoginStatus = () => {
      setIsLoggedIn(!!localStorage.getItem("token"));
    };

    updateLoginStatus();
    window.addEventListener("authChanged", updateLoginStatus);
    window.addEventListener("storage", updateLoginStatus);

    return () => {
      window.removeEventListener("authChanged", updateLoginStatus);
      window.removeEventListener("storage", updateLoginStatus);
    };
  }, [location.pathname]);

  // FETCH PROFILE
  useEffect(() => {
    let mounted = true;
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          if (mounted) setProfile(null);
          return;
        }
        const response = await getmyprofile();
        if (mounted && response.data?.success) {
          setProfile(response.data.data);
        }
      } catch (error) {
        console.log("Profile fetching error:", error);
      }
    };

    if (isLoggedIn) {
      fetchProfile();
    } else {
      setProfile(null);
    }

    return () => {
      mounted = false;
    };
  }, [isLoggedIn, location.pathname]);

  // FETCH REAL SERVICES FOR SERVICES DROPDOWN
  useEffect(() => {
    let mounted = true;

    const loadDropdownData = async () => {
      try {
        const srvRes = await AllServices();
        if (!mounted) return;

        if (srvRes?.data?.success || srvRes?.data?.status) {
          const list = Array.isArray(srvRes.data.data)
            ? srvRes.data.data.filter((s) => s.isDelete !== true)
            : [];
          setNavServices(list);
        }
      } catch (err) {
        console.log("Nav dropdown fetch error:", err);
      }
    };

    loadDropdownData();
    return () => {
      mounted = false;
    };
  }, []);

  // CLOSE MENUS ON ROUTE CHANGE OR OUTSIDE CLICK
  useEffect(() => {
    setMenuOpen(false);
    setProfileOpen(false);
    setActiveDropdown(null);
    setMobileDropdown(null);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setProfileOpen(false);
        setActiveDropdown(null);
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  // HEADER SCROLL EFFECT
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("email");
    localStorage.removeItem("userType");
    localStorage.removeItem("name");

    setProfile(null);
    setProfileOpen(false);
    setIsLoggedIn(false);

    window.dispatchEvent(new Event("authChanged"));
    navigate("/login");
  };

  const closeMenu = () => {
    setMenuOpen(false);
    setActiveDropdown(null);
  };

  const userType = Number(
    profile?.userType || localStorage.getItem("userType")
  );

  // ROLE BASED PROFILE MENU
  const profileMenus = {
    1: [
      { name: "My Profile", path: "/admin/profile" },
      { name: "Admin Dashboard", path: "/admin" },
    ],
    2: [
      { name: "My Profile", path: "/userprofile" },
      { name: "Book Appointment", path: "/bookappointment" },
      { name: "Explore Services", path: "/services" },
    ],
    3: [
      { name: "My Profile", path: "/student/profile" },
      { name: "Student Dashboard", path: "/student/dashboard" },
      { name: "My Courses", path: "/student/courses" },
      { name: "My Trainer", path: "/student/trainer" },
    ],
    4: [
      { name: "My Profile", path: "/beautician/profile" },
      { name: "Beautician Dashboard", path: "/beautician" },
      { name: "My Appointments", path: "/beautician/appointments" },
      { name: "My Clients", path: "/beautician/clients" },
    ],
  };

  const isServicesActive =
    location.pathname === "/services" ||
    location.pathname.startsWith("/servicedetail") ||
    location.pathname.startsWith("/bookappointment");

  const isAcademyActive =
    location.pathname === "/beauty" ||
    location.pathname === "/courses" ||
    location.pathname === "/trainers" ||
    location.pathname === "/student-showcase" ||
    location.pathname.startsWith("/coursedetails") ||
    location.pathname.startsWith("/enrollstudent");

  const isAcademyPage =
    location.pathname === "/beauty" ||
    location.pathname === "/courses" ||
    location.pathname === "/trainers" ||
    location.pathname === "/student-showcase";

  return (
    <>
      <div className="elora-nav-wrapper" ref={headerRef}>
        {/* TOP INFORMATION BAR */}
        <div className="elora-topbar">
          <div className="elora-topbar-inner">
            <div className="elora-topbar-left">
              <span className="elora-top-item">
                <MapPin size={13} />
                <span>Elora Beauty Salon &amp; Academy</span>
              </span>
              <span className="elora-top-sep" aria-hidden="true">|</span>
              <a href="tel:9115761290" className="elora-top-item">
                <Phone size={13} />
                <span>9115761290, 9056672498</span>
              </a>
              <span className="elora-top-sep elora-hide-sm" aria-hidden="true">|</span>
              <a
                href="mailto:kaur17loveleen@gmail.com"
                className="elora-top-item elora-hide-sm"
              >
                <Mail size={13} />
                <span>kaur17loveleen@gmail.com</span>
              </a>
            </div>

            <div className="elora-topbar-right">
              <span className="elora-follow-label">Follow Us:</span>
              <a
                href="https://www.facebook.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="Elora Facebook"
                className="elora-social-dot"
              >
                <FacebookIcon size={13} />
              </a>
              <a
                href="https://www.instagram.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="Elora Instagram"
                className="elora-social-dot"
              >
                <InstagramIcon size={13} />
              </a>
            </div>
          </div>
        </div>

        {/* MAIN STICKY NAVBAR */}
        <header
          className={`elora-header ${scrolled ? "is-scrolled" : ""} ${isAcademyPage ? "is-academy-glass" : ""
            }`}
        >
          <div className="elora-main-header">
            {/* LOGO */}
            <Link to="/" className="elora-logo" onClick={closeMenu}>
              <img src="/images/Logo.png" alt="Elora Beauty Academy" />
            </Link>

            {/* DESKTOP NAVIGATION */}
            <nav className="elora-nav" aria-label="Main navigation">
              <Link
                to="/"
                className={`elora-nav-link ${location.pathname === "/" ? "active" : ""
                  }`}
              >
                Home
              </Link>

              <Link
                to="/about"
                className={`elora-nav-link ${location.pathname === "/about" ? "active" : ""
                  }`}
              >
                About
              </Link>

              {/* SERVICES DROPDOWN */}
              <div
                className={`elora-dropdown ${activeDropdown === "services" ? "open" : ""
                  }`}
                onMouseEnter={() => setActiveDropdown("services")}
                onMouseLeave={() => setActiveDropdown(null)}
              >
                <button
                  type="button"
                  className={`elora-nav-link elora-dropdown-trigger ${isServicesActive ? "active" : ""
                    }`}
                  aria-expanded={activeDropdown === "services"}
                  onClick={() =>
                    setActiveDropdown((prev) =>
                      prev === "services" ? null : "services"
                    )
                  }
                >
                  <span>Services</span>
                  <ChevronDown size={15} className="elora-chevron" />
                </button>

                <div className="elora-dropdown-menu elora-academy-dropdown elora-services-dropdown">
                  <Link
                    to="/services"
                    className="elora-acad-menu-header"
                    onClick={closeMenu}
                  >
                    <span className="elora-acad-cap-badge" aria-hidden="true">
                      <Scissors size={19} />
                    </span>
                    <div>
                      <strong>All Salon Services</strong>
                      <span>Browse our full treatment collection</span>
                    </div>
                  </Link>

                  <div className="elora-acad-divider" aria-hidden="true">
                    <span />
                    <Sparkles size={11} />
                    <span />
                  </div>

                  {navServices.length > 0 && (
                    <div className="elora-acad-menu-items elora-srv-scroll-items">
                      {navServices.slice(0, 6).map((srv) => (
                        <Link
                          key={srv._id}
                          to={`/servicedetail/${srv._id}`}
                          className="elora-acad-item elora-srv-item"
                          onClick={closeMenu}
                        >
                          <span className="elora-acad-item-icon elora-srv-item-icon">
                            {srv.image ? (
                              <img
                                src={srv.image}
                                alt=""
                                className="elora-srv-thumb"
                              />
                            ) : (
                              <Sparkles size={15} />
                            )}
                          </span>
                          <div className="elora-acad-item-copy">
                            <strong>{srv.serviceName}</strong>
                            {srv.duration && <small>{srv.duration}</small>}
                          </div>
                          {srv.price != null && srv.price !== "" && (
                            <span className="elora-srv-price-pill">
                              ₹{Number(srv.price).toLocaleString("en-IN")}
                            </span>
                          )}
                        </Link>
                      ))}
                    </div>
                  )}

                  <Link
                    to="/bookappointment"
                    className="elora-acad-cta-btn"
                    onClick={closeMenu}
                  >
                    <Calendar size={15} />
                    <span>Book an Appointment</span>
                    <ArrowRight size={15} />
                  </Link>
                </div>
              </div>

              {/* BEAUTY ACADEMY DROPDOWN */}
              <div
                className={`elora-dropdown ${activeDropdown === "academy" ? "open" : ""
                  }`}
                onMouseEnter={() => setActiveDropdown("academy")}
                onMouseLeave={() => setActiveDropdown(null)}
              >
                <button
                  type="button"
                  className={`elora-nav-link elora-dropdown-trigger ${isAcademyActive ? "active" : ""
                    }`}
                  aria-expanded={activeDropdown === "academy"}
                  onClick={() => {
                    closeMenu();
                    navigate("/beauty");
                  }}
                >
                  <span>Beauty Academy</span>
                  <ChevronDown size={15} className="elora-chevron" />
                </button>

                <div className="elora-dropdown-menu elora-academy-dropdown">
                  <Link
                    to="/beauty"
                    className="elora-acad-menu-header"
                    onClick={closeMenu}
                  >
                    <span className="elora-acad-cap-badge" aria-hidden="true">
                      <GraduationCap size={20} />
                    </span>
                    <div>
                      <strong>Elora Beauty Academy</strong>
                      <span>Professional training &amp; certification</span>
                    </div>
                  </Link>

                  <div className="elora-acad-divider" aria-hidden="true">
                    <span />
                    <Sparkles size={11} />
                    <span />
                  </div>

                  <div className="elora-acad-menu-items">
                    <Link
                      to="/courses"
                      className="elora-acad-item"
                      onClick={closeMenu}
                    >
                      <span className="elora-acad-item-icon">
                        <BookOpen size={17} />
                      </span>
                      <div className="elora-acad-item-copy">
                        <strong>Courses</strong>
                        <small>Certified beauty academy programs</small>
                      </div>
                      <ArrowRight size={14} className="elora-acad-item-arrow" />
                    </Link>

                    <Link
                      to="/trainers"
                      className="elora-acad-item"
                      onClick={closeMenu}
                    >
                      <span className="elora-acad-item-icon">
                        <Users size={17} />
                      </span>
                      <div className="elora-acad-item-copy">
                        <strong>Expert Trainers</strong>
                        <small>Learn from certified beauty mentors</small>
                      </div>
                      <ArrowRight size={14} className="elora-acad-item-arrow" />
                    </Link>

                    <Link
                      to="/student-showcase"
                      className="elora-acad-item"
                      onClick={closeMenu}
                    >
                      <span className="elora-acad-item-icon">
                        <Award size={17} />
                      </span>
                      <div className="elora-acad-item-copy">
                        <strong>Student Showcase</strong>
                        <small>Explore portfolios &amp; reels</small>
                      </div>
                      <ArrowRight size={14} className="elora-acad-item-arrow" />
                    </Link>
                  </div>

                  <Link
                    to="/courses"
                    className="elora-acad-cta-btn"
                    onClick={closeMenu}
                  >
                    <span>View All Courses</span>
                    <ArrowRight size={15} />
                  </Link>
                </div>
              </div>

              <Link
                to="/contact"
                className={`elora-nav-link ${location.pathname === "/contact" ? "active" : ""
                  }`}
              >
                Contact
              </Link>
            </nav>

            {/* DESKTOP RIGHT ACTIONS */}
            <div className="elora-actions">
              <Link to="/bookappointment" className="elora-book-cta">
                <span>Book Appointment</span>
                <ArrowRight size={15} />
              </Link>

              <button
                type="button"
                className="elora-theme-toggle"
                onClick={toggleTheme}
                aria-label={
                  theme === "light" ? "Enable dark mode" : "Enable light mode"
                }
                title={theme === "light" ? "Dark mode" : "Light mode"}
              >
                {theme === "light" ? <Moon size={17} /> : <Sun size={17} />}
              </button>

              {isLoggedIn ? (
                <div className="elora-profile-wrapper">
                  <button
                    className="elora-profile-btn"
                    onClick={() => setProfileOpen((prev) => !prev)}
                    type="button"
                    title="Account Menu"
                    aria-label="Open profile menu"
                    aria-expanded={profileOpen}
                  >
                    {profile?.profileImage ? (
                      <img
                        src={profile.profileImage}
                        alt={profile.name || "Profile"}
                        className="elora-profile-image"
                      />
                    ) : (
                      <User size={18} strokeWidth={1.9} />
                    )}
                  </button>

                  {profileOpen && (
                    <div className="elora-profile-menu">
                      {profile && (
                        <div className="elora-profile-info">
                          <strong>{profile.name}</strong>
                          <span>{profile.email}</span>
                        </div>
                      )}

                      {profileMenus[userType]?.map((item) => (
                        <Link
                          key={item.path}
                          to={item.path}
                          onClick={() => setProfileOpen(false)}
                        >
                          {item.name}
                        </Link>
                      ))}

                      <button
                        onClick={handleLogout}
                        type="button"
                        className="elora-logout-btn"
                      >
                        <span>Logout</span>
                        <LogOut size={14} />
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="elora-profile-wrapper">
                  <button
                    className="elora-profile-btn"
                    onClick={() => setProfileOpen((prev) => !prev)}
                    type="button"
                    title="Account"
                    aria-label="Open account options"
                    aria-expanded={profileOpen}
                  >
                    <User size={18} strokeWidth={1.9} />
                  </button>

                  {profileOpen && (
                    <div className="elora-profile-menu">
                      <div className="elora-profile-info">
                        <strong>Welcome to Elora</strong>
                        <span>Sign in or create an account</span>
                      </div>
                      <Link to="/login" onClick={() => setProfileOpen(false)}>
                        Customer / Student Login
                      </Link>
                      <Link to="/register" onClick={() => setProfileOpen(false)}>
                        Create Account
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* MOBILE CONTROLS */}
            <div className="elora-mobile-controls">
              <button
                type="button"
                className="elora-theme-toggle"
                onClick={toggleTheme}
                aria-label={
                  theme === "light" ? "Enable dark mode" : "Enable light mode"
                }
              >
                {theme === "light" ? <Moon size={17} /> : <Sun size={17} />}
              </button>

              <button
                className="elora-toggle"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label="Toggle navigation"
                aria-expanded={menuOpen}
                type="button"
              >
                {menuOpen ? <X size={21} /> : <Menu size={21} />}
              </button>
            </div>
          </div>

          {/* MOBILE DRAWER */}
          {menuOpen && (
            <div className="elora-mobile-drawer">
              <Link
                to="/"
                className={location.pathname === "/" ? "active" : ""}
                onClick={closeMenu}
              >
                Home
              </Link>
              <Link
                to="/about"
                className={location.pathname === "/about" ? "active" : ""}
                onClick={closeMenu}
              >
                About
              </Link>

              {/* Mobile Services Accordion */}
              <div className="elora-mobile-group">
                <button
                  type="button"
                  className="elora-mobile-accordion"
                  onClick={() =>
                    setMobileDropdown((p) =>
                      p === "services" ? null : "services"
                    )
                  }
                >
                  <span>Services</span>
                  <ChevronDown
                    size={16}
                    style={{
                      transform:
                        mobileDropdown === "services" ? "rotate(180deg)" : "none",
                      transition: "transform 0.25s ease",
                    }}
                  />
                </button>
                {mobileDropdown === "services" && (
                  <div className="elora-mobile-sublinks">
                    <Link to="/services" onClick={closeMenu}>
                      All Salon Services
                    </Link>
                    {navServices.slice(0, 5).map((srv) => (
                      <Link
                        key={srv._id}
                        to={`/servicedetail/${srv._id}`}
                        onClick={closeMenu}
                      >
                        {srv.serviceName}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Mobile Academy Accordion */}
              <div className="elora-mobile-group">
                <button
                  type="button"
                  className="elora-mobile-accordion"
                  onClick={() =>
                    setMobileDropdown((p) =>
                      p === "academy" ? null : "academy"
                    )
                  }
                >
                  <span>Beauty Academy</span>
                  <ChevronDown
                    size={16}
                    style={{
                      transform:
                        mobileDropdown === "academy" ? "rotate(180deg)" : "none",
                      transition: "transform 0.25s ease",
                    }}
                  />
                </button>
                {mobileDropdown === "academy" && (
                  <div className="elora-mobile-sublinks">
                    <Link to="/beauty" onClick={closeMenu}>
                      Elora Beauty Academy
                    </Link>
                    <Link to="/courses" onClick={closeMenu}>
                      Courses
                    </Link>
                    <Link to="/trainers" onClick={closeMenu}>
                      Expert Trainers
                    </Link>
                    <Link to="/student-showcase" onClick={closeMenu}>
                      Student Showcase
                    </Link>
                    <Link to="/courses" onClick={closeMenu}>
                      View All Courses →
                    </Link>
                  </div>
                )}
              </div>

              <Link
                to="/contact"
                className={location.pathname === "/contact" ? "active" : ""}
                onClick={closeMenu}
              >
                Contact
              </Link>

              <Link
                to="/bookappointment"
                className="elora-mobile-cta"
                onClick={closeMenu}
              >
                <span>Book Appointment</span>
                <ArrowRight size={15} />
              </Link>

              <div className="elora-mobile-account">
                {isLoggedIn ? (
                  <>
                    {profile && (
                      <div className="elora-mobile-user">
                        <strong>{profile.name}</strong>
                        <span>{profile.email}</span>
                      </div>
                    )}
                    <div className="elora-mobile-account-links">
                      {profileMenus[userType]?.map((item) => (
                        <Link
                          key={item.path}
                          to={item.path}
                          onClick={closeMenu}
                        >
                          {item.name}
                        </Link>
                      ))}
                    </div>
                    <button
                      type="button"
                      className="elora-logout-btn"
                      onClick={handleLogout}
                    >
                      <span>Logout</span>
                      <LogOut size={14} />
                    </button>
                  </>
                ) : (
                  <div className="elora-mobile-auth">
                    <Link
                      to="/login"
                      className="up-btn up-btn-outline"
                      onClick={closeMenu}
                    >
                      Login
                    </Link>
                    <Link
                      to="/register"
                      className="up-btn up-btn-gold"
                      onClick={closeMenu}
                    >
                      Register
                    </Link>
                  </div>
                )}
              </div>
            </div>
          )}
        </header>
      </div>

      <style>{`
        .elora-nav-wrapper {
          position: sticky;
          top: 0;
          z-index: 1050;
          width: 100%;
          background-color: var(--up-bg);
          transform: translateZ(0);
          backface-visibility: hidden;
          will-change: transform;
        }

        /* TOP BAR */
        .elora-topbar {
          background: linear-gradient(90deg, #3D1F10 0%, #5B311B 50%, #3D1F10 100%);
          color: #F7E8D4;
          font-family: var(--font-sans);
          font-size: 13px;
          border-bottom: 1px solid rgba(214, 163, 84, 0.28);
        }

        html[data-theme="dark"] .elora-topbar {
          background: linear-gradient(90deg, #1E130C 0%, #2E1D13 50%, #1E130C 100%);
          border-bottom-color: rgba(214, 163, 84, 0.22);
        }

        .elora-topbar-inner {
          width: min(95%, 1540px);
          max-width: 1540px;
          margin: 0 auto;
          padding: 7px clamp(14px, 1.8vw, 24px);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
        }

        .elora-topbar-left {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
        }

        .elora-top-item {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #F5E5D0;
          text-decoration: none;
          transition: color 0.25s ease;
        }

        .elora-top-item svg {
          color: #E3B56B;
          flex-shrink: 0;
        }

        a.elora-top-item:hover {
          color: #E3B56B;
        }

        .elora-top-sep {
          color: rgba(227, 181, 107, 0.45);
        }

        .elora-topbar-right {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-shrink: 0;
        }

        .elora-follow-label {
          color: #E8D2B5;
          font-size: 12.5px;
          margin-right: 2px;
        }

        .elora-social-dot {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: rgba(255, 248, 239, 0.14);
          border: 1px solid rgba(227, 181, 107, 0.35);
          color: #FFF4E4;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          text-decoration: none;
          transition: all 0.3s ease;
        }

        .elora-social-dot:hover {
          background: #D6A354;
          color: #2E190D;
          transform: translateY(-1px);
        }

        /* MAIN HEADER */
        .elora-header {
          position: relative;
          background: rgba(255, 251, 245, 0.96);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          border-bottom: 1px solid var(--border);
          transition: box-shadow 0.35s ease, background-color 0.35s ease, border-color 0.35s ease;
        }

        html[data-theme="dark"] .elora-header {
          background: rgba(30, 23, 18, 0.95);
        }

        .elora-header.is-scrolled {
          box-shadow: 0 10px 30px var(--shadow);
        }

        .elora-main-header {
          width: min(95%, 1540px);
          max-width: 1540px;
          margin: 0 auto;
          padding: 10px clamp(14px, 1.8vw, 24px);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          min-height: 76px;
        }

        .elora-logo {
          display: inline-flex;
          align-items: center;
          flex-shrink: 0;
          text-decoration: none;
        }

        .elora-logo img {
          height: 56px;
          width: auto;
          max-width: 210px;
          object-fit: contain;
          display: block;
          transition: transform 0.3s ease;
        }

        html[data-theme="dark"] .elora-logo img {
          filter: brightness(1.08) drop-shadow(0 0 8px rgba(214, 163, 84, 0.2));
        }

        .elora-logo:hover img {
          transform: scale(1.02);
        }

        /* DESKTOP NAV */
        .elora-nav {
          flex: 1;
          min-width: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 4px;
        }

        .elora-nav-link {
          position: relative;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 9px 15px;
          border-radius: 999px;
          border: none;
          background: transparent;
          color: var(--text);
          font-family: var(--font-sans);
          font-size: 15px;
          font-weight: 500;
          line-height: 1.25;
          text-decoration: none;
          cursor: pointer;
          white-space: nowrap;
          transition: all 0.3s ease;
        }

        .elora-nav-link::after {
          content: "";
          position: absolute;
          left: 16px;
          right: 16px;
          bottom: 5px;
          height: 1.5px;
          background: linear-gradient(90deg, transparent, #D6A354, transparent);
          transform: scaleX(0);
          transform-origin: center;
          transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .elora-nav-link:hover {
          color: var(--primary);
          background: rgba(214, 163, 84, 0.12);
        }

        .elora-nav-link:hover::after {
          transform: scaleX(1);
        }

        .elora-nav-link.active {
          background: linear-gradient(135deg, #C7893B 0%, #9E6222 100%);
          color: #FFFDF9;
          box-shadow: 0 6px 16px rgba(184, 121, 50, 0.28);
        }

        .elora-nav-link.active::after {
          display: none;
        }

        /* ACADEMY ROUTE GLASS NAVBAR & UNDERLINE ANIMATION */
        .elora-header.is-academy-glass {
          background: rgba(255, 246, 234, 0.78);
          border-bottom-color: rgba(201, 149, 78, 0.28);
        }

        html[data-theme="dark"] .elora-header.is-academy-glass {
          background: rgba(16, 11, 8, 0.8);
          border-bottom-color: rgba(213, 164, 92, 0.28);
        }

        .elora-header.is-academy-glass .elora-nav {
          flex: 0 1 auto;
          padding: 5px 10px;
          border-radius: 999px;
          background: rgba(53, 32, 20, 0.78);
          border: 1px solid rgba(213, 164, 92, 0.38);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          box-shadow: 0 10px 28px rgba(16, 11, 8, 0.2);
        }

        html[data-theme="dark"] .elora-header.is-academy-glass .elora-nav {
          background: rgba(33, 21, 14, 0.82);
        }

        .elora-header.is-academy-glass .elora-nav-link {
          color: #F8E9D5;
          padding: 7px 14px;
        }

        .elora-header.is-academy-glass .elora-nav-link::after {
          content: "";
          position: absolute;
          left: 14px;
          right: 14px;
          bottom: 4px;
          height: 1.5px;
          background: #D5A45C;
          transform: scaleX(0);
          transform-origin: center;
          transition: transform 0.28s ease;
        }

        .elora-header.is-academy-glass .elora-nav-link:hover {
          background: transparent;
          color: #D5A45C;
        }

        .elora-header.is-academy-glass .elora-nav-link:hover::after {
          transform: scaleX(1);
        }

        .elora-header.is-academy-glass .elora-nav-link.active {
          background: linear-gradient(135deg, #D5A45C 0%, #B47E35 100%);
          color: #100B08;
        }

        .elora-header.is-academy-glass .elora-nav-link.active::after {
          display: none;
        }

        /* DROPDOWN */
        .elora-dropdown {
          position: relative;
        }

        .elora-dropdown.open::after {
          content: "";
          position: absolute;
          top: 100%;
          left: -12px;
          right: -12px;
          height: 14px;
        }

        .elora-chevron {
          transition: transform 0.3s ease;
        }

        .elora-dropdown.open .elora-chevron {
          transform: rotate(180deg);
        }

        .elora-dropdown-menu {
          position: absolute;
          top: calc(100% + 10px);
          left: 50%;
          transform: translateX(-50%) translateY(8px);
          min-width: 280px;
          max-height: calc(100vh - 140px);
          overflow-y: auto;
          background: var(--up-surface);
          border: 1px solid var(--border);
          border-radius: 16px;
          box-shadow: 0 18px 45px var(--shadow);
          padding: 10px;
          opacity: 0;
          visibility: hidden;
          pointer-events: none;
          transition: all 0.28s ease;
          z-index: 1100;
        }

        .elora-dropdown.open .elora-dropdown-menu {
          opacity: 1;
          visibility: visible;
          pointer-events: auto;
          transform: translateX(-50%) translateY(0);
        }

        .elora-dropdown-featured {
          display: flex;
          flex-direction: column;
          gap: 3px;
          padding: 11px 13px;
          border-radius: 11px;
          background: var(--up-surface-soft);
          text-decoration: none;
          margin-bottom: 8px;
          transition: all 0.25s ease;
        }

        .elora-dropdown-featured strong {
          color: var(--brown);
          font-family: var(--font-serif);
          font-size: 16px;
        }

        .elora-dropdown-featured span {
          color: var(--muted);
          font-size: 13px;
        }

        .elora-dropdown-featured:hover {
          background: var(--champagne);
        }

        .elora-dropdown-list {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .elora-dropdown-list a {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 9px 12px;
          border-radius: 9px;
          color: var(--text);
          font-size: 14.5px;
          text-decoration: none;
          transition: all 0.22s ease;
        }

        .elora-dropdown-list a small {
          color: var(--primary);
          font-weight: 600;
          font-size: 13px;
          flex-shrink: 0;
        }

        .elora-dropdown-list a:hover {
          background: rgba(214, 163, 84, 0.14);
          color: var(--primary);
          padding-left: 16px;
        }

        .elora-dropdown-footer-link {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-top: 8px;
          padding: 10px 13px;
          border-top: 1px solid var(--border);
          color: var(--primary);
          font-size: 14px;
          font-weight: 600;
          text-decoration: none;
          transition: color 0.25s ease;
        }

        .elora-dropdown-footer-link:hover {
          color: var(--brown);
        }

        /* PREMIUM BEAUTY ACADEMY DROPDOWN CARD */
        .elora-dropdown-menu.elora-academy-dropdown {
          min-width: 344px;
          width: min(364px, calc(100vw - 24px));
          padding: 14px;
          border-radius: 22px;
          background: rgba(255, 248, 238, 0.96);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          border: 1.5px solid rgba(201, 149, 78, 0.45);
          box-shadow: 0 22px 52px rgba(53, 32, 20, 0.16), 0 0 0 1px rgba(255, 255, 255, 0.65) inset;
          transform: translateX(-50%) translateY(10px) scale(0.98);
          transition: opacity 0.28s cubic-bezier(0.22, 1, 0.36, 1), transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), visibility 0.28s ease;
        }

        .elora-dropdown.open .elora-dropdown-menu.elora-academy-dropdown {
          transform: translateX(-50%) translateY(0) scale(1);
        }

        html[data-theme="dark"] .elora-dropdown-menu.elora-academy-dropdown {
          background: rgba(24, 14, 9, 0.96);
          border-color: rgba(213, 164, 92, 0.48);
          box-shadow: 0 24px 56px rgba(0, 0, 0, 0.62), 0 0 24px rgba(213, 164, 92, 0.14);
        }

        .elora-acad-menu-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 13px 15px;
          border-radius: 15px;
          background: linear-gradient(135deg, #F6E5CE 0%, #EED4B0 100%);
          border: 1px solid rgba(201, 149, 78, 0.35);
          text-decoration: none;
          transition: transform 0.25s ease, box-shadow 0.25s ease;
        }

        .elora-acad-menu-header:hover {
          transform: translateY(-1px);
          box-shadow: 0 8px 20px rgba(201, 149, 78, 0.24);
        }

        html[data-theme="dark"] .elora-acad-menu-header {
          background: linear-gradient(135deg, #2D1A10 0%, #1C1009 100%);
          border-color: rgba(213, 164, 92, 0.4);
        }

        .elora-acad-cap-badge {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: linear-gradient(135deg, #4B2415 0%, #2B1307 100%);
          color: #F4CF8E;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          box-shadow: 0 6px 14px rgba(53, 32, 20, 0.22);
        }

        html[data-theme="dark"] .elora-acad-cap-badge {
          background: linear-gradient(135deg, #F0CB8B 0%, #C9954E 100%);
          color: #241106;
        }

        .elora-acad-menu-header strong {
          display: block;
          font-family: var(--font-serif);
          font-size: 18px;
          font-weight: 700;
          color: #352014;
          line-height: 1.2;
        }

        .elora-acad-menu-header span {
          display: block;
          font-size: 12.2px;
          font-style: italic;
          color: #6E4F3B;
          margin-top: 2px;
        }

        html[data-theme="dark"] .elora-acad-menu-header strong {
          color: #F8E9D5;
        }

        html[data-theme="dark"] .elora-acad-menu-header span {
          color: #D8C3AA;
        }

        .elora-acad-divider {
          display: flex;
          align-items: center;
          gap: 8px;
          margin: 10px 4px;
          color: #C9954E;
        }

        .elora-acad-divider span {
          flex: 1;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(201, 149, 78, 0.5), transparent);
        }

        .elora-acad-menu-items {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 12px;
        }

        .elora-acad-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 13px;
          border-radius: 14px;
          background: rgba(255, 255, 255, 0.85);
          border: 1px solid rgba(201, 149, 78, 0.3);
          text-decoration: none;
          transition: transform 0.25s ease, background 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
        }

        html[data-theme="dark"] .elora-acad-item {
          background: rgba(38, 23, 14, 0.88);
          border-color: rgba(213, 164, 92, 0.3);
        }

        .elora-acad-item:hover {
          transform: translateX(4px) scale(1.01);
          background: linear-gradient(135deg, #FFF5E4 0%, #F4DFBE 100%);
          border-color: #C9954E;
          box-shadow: 0 8px 20px rgba(201, 149, 78, 0.22);
        }

        html[data-theme="dark"] .elora-acad-item:hover {
          background: linear-gradient(135deg, rgba(213, 164, 92, 0.24) 0%, rgba(167, 117, 50, 0.16) 100%);
          border-color: #F4CF8E;
        }

        .elora-acad-item-icon {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: linear-gradient(135deg, #F5DFBE 0%, #DFB371 100%);
          color: #352014;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          transition: transform 0.25s ease;
        }

        .elora-acad-item:hover .elora-acad-item-icon {
          transform: scale(1.08);
        }

        .elora-acad-item-copy {
          flex: 1;
          min-width: 0;
        }

        .elora-acad-item-copy strong {
          display: block;
          font-size: 14.5px;
          font-weight: 700;
          color: #352014;
          line-height: 1.2;
        }

        .elora-acad-item-copy small {
          display: block;
          font-size: 11.8px;
          color: #7A5C46;
          margin-top: 2px;
        }

        html[data-theme="dark"] .elora-acad-item-copy strong {
          color: #F8E9D5;
        }

        html[data-theme="dark"] .elora-acad-item-copy small {
          color: #D8C3AA;
        }

        .elora-acad-item-arrow {
          color: #C9954E;
          flex-shrink: 0;
          transition: transform 0.25s ease;
        }

        .elora-acad-item:hover .elora-acad-item-arrow {
          transform: translateX(3px);
        }

        .elora-acad-cta-btn {
          position: relative;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          width: 100%;
          height: 43px;
          border-radius: 999px;
          background: linear-gradient(135deg, #E8BE76 0%, #C68D42 100%);
          color: #241106;
          font-size: 14px;
          font-weight: 700;
          text-decoration: none;
          border: 1px solid rgba(255, 244, 222, 0.55);
          box-shadow: 0 10px 24px rgba(198, 141, 66, 0.3);
          transition: transform 0.25s ease, box-shadow 0.25s ease;
        }

        .elora-acad-cta-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 14px 28px rgba(198, 141, 66, 0.42);
        }

        .elora-acad-cta-btn svg {
          transition: transform 0.25s ease;
        }

        .elora-acad-cta-btn:hover svg {
          transform: translateX(3px);
        }

        /* SERVICES DROPDOWN ENHANCEMENTS (SHARES GLASS CARD SYSTEM) */
        .elora-srv-scroll-items {
          max-height: 280px;
          overflow-y: auto;
          padding-right: 2px;
          scrollbar-width: thin;
          scrollbar-color: rgba(201, 149, 78, 0.5) transparent;
        }

        .elora-srv-item {
          padding: 9px 12px;
        }

        .elora-srv-item-icon {
          overflow: hidden;
        }

        .elora-srv-thumb {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .elora-srv-price-pill {
          padding: 4px 10px;
          border-radius: 999px;
          background: rgba(201, 149, 78, 0.16);
          border: 1px solid rgba(201, 149, 78, 0.34);
          color: #8E5B1E;
          font-size: 12.2px;
          font-weight: 700;
          flex-shrink: 0;
          transition: background 0.25s ease, color 0.25s ease;
        }

        html[data-theme="dark"] .elora-srv-price-pill {
          background: rgba(213, 164, 92, 0.18);
          color: #F4CF8E;
        }

        .elora-srv-item:hover .elora-srv-price-pill {
          background: linear-gradient(135deg, #4B2415 0%, #2C1409 100%);
          color: #FFF7EB;
        }

        html[data-theme="dark"] .elora-srv-item:hover .elora-srv-price-pill {
          background: linear-gradient(135deg, #F0CB8B 0%, #C9954E 100%);
          color: #241106;
        }

        /* RIGHT ACTIONS */
        .elora-actions {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
        }

        .elora-book-cta {
          position: relative;
          overflow: hidden;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 21px;
          border-radius: 999px;
          background: var(--up-coffee-grad);
          color: #FFF8EF;
          font-size: 14.5px;
          font-weight: 600;
          text-decoration: none;
          box-shadow: 0 8px 20px rgba(59, 33, 20, 0.18);
          transition: all 0.35s ease;
          white-space: nowrap;
        }

        .elora-book-cta::after {
          content: "";
          position: absolute;
          top: 0;
          left: -85%;
          width: 58%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255, 248, 232, 0.35), transparent);
          transform: skewX(-20deg);
          transition: left 0.55s ease;
        }

        .elora-book-cta:hover::after {
          left: 138%;
        }

        .elora-book-cta svg {
          transition: transform 0.25s ease;
        }

        .elora-book-cta:hover svg {
          transform: translateX(3px);
        }

        .elora-book-cta:hover {
          background: var(--up-gold-grad);
          color: #FFFDF9;
          transform: translateY(-2px);
          box-shadow: 0 12px 26px rgba(184, 121, 50, 0.3);
        }

        html[data-theme="dark"] .elora-book-cta {
          background: var(--up-gold-grad);
          color: #1F140D;
        }

        .elora-theme-toggle,
        .elora-profile-btn {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          border: 1px solid var(--border);
          background: var(--up-surface);
          color: var(--brown);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          padding: 0;
          overflow: hidden;
          transition: all 0.3s ease;
        }

        .elora-theme-toggle:hover,
        .elora-profile-btn:hover {
          border-color: var(--gold);
          background: var(--champagne);
          color: var(--primary-dark);
          transform: translateY(-1px);
        }

        html[data-theme="dark"] .elora-theme-toggle:hover,
        html[data-theme="dark"] .elora-profile-btn:hover {
          color: var(--gold);
        }

        .elora-profile-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .elora-profile-wrapper {
          position: relative;
        }

        .elora-profile-menu {
          position: absolute;
          top: calc(100% + 12px);
          right: 0;
          width: 245px;
          background: var(--up-surface);
          border: 1px solid var(--border);
          border-radius: 16px;
          box-shadow: 0 18px 45px var(--shadow);
          padding: 10px;
          display: flex;
          flex-direction: column;
          gap: 3px;
          z-index: 1100;
          animation: profileDropIn 0.22s ease;
        }

        @keyframes profileDropIn {
          from {
            opacity: 0;
            transform: translateY(-8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .elora-profile-info {
          padding: 10px 12px 12px;
          margin-bottom: 4px;
          border-bottom: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          gap: 3px;
        }

        .elora-profile-info strong {
          color: var(--brown);
          font-family: var(--font-serif);
          font-size: 16px;
        }

        .elora-profile-info span {
          color: var(--muted);
          font-size: 13px;
          overflow-wrap: anywhere;
        }

        .elora-profile-menu a {
          padding: 9px 12px;
          border-radius: 9px;
          color: var(--text);
          text-decoration: none;
          font-size: 14.5px;
          transition: all 0.2s ease;
        }

        .elora-profile-menu a:hover {
          background: var(--champagne);
          color: var(--primary);
        }

        .elora-logout-btn {
          margin-top: 6px;
          padding: 10px 12px;
          border: none;
          border-radius: 9px;
          background: var(--up-coffee-grad);
          color: #FFF8EF;
          font-size: 13.5px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: space-between;
          transition: all 0.25s ease;
        }

        .elora-logout-btn:hover {
          background: var(--up-gold-grad);
        }

        /* MOBILE CONTROLS & DRAWER */
        .elora-mobile-controls {
          display: none;
          align-items: center;
          gap: 8px;
        }

        .elora-toggle {
          width: 40px;
          height: 40px;
          border-radius: 10px;
          border: 1px solid var(--border);
          background: var(--up-coffee-grad);
          color: #FFF8EF;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }

        .elora-mobile-drawer {
          display: none;
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          flex-direction: column;
          gap: 6px;
          padding: 14px 20px 22px;
          background: var(--up-surface);
          border-top: 1px solid var(--border);
          border-bottom: 1px solid var(--border);
          box-shadow: 0 22px 45px var(--shadow);
          max-height: calc(100vh - 115px);
          overflow-y: auto;
          z-index: 1040;
          animation: profileDropIn 0.22s ease;
        }

        .elora-mobile-drawer > a {
          padding: 11px 14px;
          border-radius: 10px;
          color: var(--text);
          text-decoration: none;
          font-size: 16px;
          font-weight: 500;
        }

        .elora-mobile-drawer > a.active {
          background: var(--up-surface-soft);
          color: var(--primary);
          font-weight: 600;
        }

        .elora-mobile-accordion {
          width: 100%;
          padding: 11px 14px;
          border-radius: 10px;
          border: none;
          background: transparent;
          color: var(--text);
          font-size: 16px;
          font-weight: 500;
          text-align: left;
          display: flex;
          align-items: center;
          justify-content: space-between;
          cursor: pointer;
        }

        .elora-mobile-sublinks {
          display: flex;
          flex-direction: column;
          gap: 2px;
          padding: 4px 0 8px 18px;
          border-left: 2px solid var(--border);
          margin-left: 14px;
        }

        .elora-mobile-sublinks a {
          padding: 8px 12px;
          color: var(--muted);
          text-decoration: none;
          font-size: 15px;
          border-radius: 8px;
        }

        .elora-mobile-sublinks a:hover {
          color: var(--primary);
          background: var(--up-surface-soft);
        }

        .elora-mobile-cta {
          margin-top: 8px;
          display: flex !important;
          align-items: center;
          justify-content: center;
          gap: 8px;
          background: var(--up-coffee-grad) !important;
          color: #FFF8EF !important;
          border-radius: 999px !important;
          font-weight: 600 !important;
        }

        .elora-mobile-account {
          margin-top: 12px;
          padding-top: 14px;
          border-top: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .elora-mobile-user {
          display: flex;
          flex-direction: column;
          gap: 2px;
          padding: 0 6px 6px;
        }

        .elora-mobile-user strong {
          color: var(--brown);
          font-size: 14px;
        }

        .elora-mobile-user span {
          color: var(--muted);
          font-size: 12px;
        }

        .elora-mobile-account-links {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .elora-mobile-account-links a {
          padding: 9px 12px;
          border-radius: 8px;
          background: var(--up-surface-soft);
          color: var(--text);
          text-decoration: none;
          font-size: 13.5px;
        }

        .elora-mobile-auth {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }

        /* RESPONSIVE */
        @media (max-width: 1160px) {
          .elora-main-header {
            gap: 12px;
          }

          .elora-nav-link {
            padding: 8px 10px;
            font-size: 14px;
          }

          .elora-book-cta {
            padding: 9px 15px;
            font-size: 13.5px;
          }
        }

        @media (max-width: 960px) {
          .elora-nav,
          .elora-actions {
            display: none;
          }

          .elora-mobile-controls {
            display: flex;
          }

          .elora-mobile-drawer {
            display: flex;
          }

          .elora-logo img {
            height: 48px;
          }
        }

        @media (max-width: 640px) {
          .elora-hide-sm {
            display: none;
          }

          .elora-topbar-inner {
            font-size: 11.5px;
            padding-block: 6px;
          }

          .elora-topbar-left {
            gap: 8px;
          }

          .elora-follow-label {
            display: none;
          }
        }
      `}</style>
    </>
  );
}
