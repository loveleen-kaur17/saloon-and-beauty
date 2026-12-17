
import { useEffect, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate
} from "react-router-dom";
import { User } from "lucide-react";

import { getmyprofile } from "../../services/AuthService";

export default function UserHeader() {
  const navigate = useNavigate();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profile, setProfile] = useState(null);
  const [scrolled, setScrolled] = useState(false);

  // LIGHT / DARK THEME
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

  // ACADEMY PAGE
  const isAcademyPage = location.pathname === "/beauty";

  // ACADEMY NAVIGATION
  const academyNavItems = [
    { name: "Academy Home", path: "/beauty" },
    { name: "Explore Courses", path: "/beauty#courses" },
    { name: "Our Educators", path: "/beauty#trainers" },
    { name: "Student Showcase", path: "/beauty#student-gallery" },
    { name: "Contact", path: "/contact" }
  ];

  // NORMAL NAVIGATION
  const normalNavItems = [
    { name: "Home", path: "/" },
    { name: "About", path: "/about" },
    { name: "Services", path: "/services" },
    { name: "Academy", path: "/beauty" },
    { name: "Contact", path: "/contact" }
  ];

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
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          setProfile(null);
          return;
        }

        const response = await getmyprofile();

        if (response.data.success) {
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
  }, [isLoggedIn, location.pathname]);

  // CLOSE MENUS ON ROUTE CHANGE
  useEffect(() => {
    setMenuOpen(false);
    setProfileOpen(false);
  }, [location.pathname, location.hash]);

  // HEADER SCROLL EFFECT
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 35);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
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
  };

  // USER ROLE
  const userType = Number(
    profile?.userType || localStorage.getItem("userType")
  );

  // ROLE BASED PROFILE MENU
  const profileMenus = {
    1: [
      { name: "My Profile", path: "/admin/profile" },
      { name: "Admin Dashboard", path: "/admin" }
    ],

    2: [
      { name: "My Profile", path: "/userprofile" },
      { name: "Book Appointment", path: "/services" }
    ],

    3: [
      { name: "My Profile", path: "/student/profile" },
      { name: "Student Dashboard", path: "/student/dashboard" },
      { name: "My Courses", path: "/student/courses" },
      { name: "My Trainer", path: "/student/trainer" }
    ],

    4: [
      { name: "My Profile", path: "/beautician/profile" },
      { name: "Beautician Dashboard", path: "/beautician" },
      { name: "My Appointments", path: "/beautician/appointments" },
      { name: "My Clients", path: "/beautician/clients" }
    ]
  };

  // PROFILE BUTTON
  const ProfileButton = () => (
    <button
      className="elora-profile-btn"
      onClick={() => setProfileOpen(!profileOpen)}
      type="button"
      title="Profile"
      aria-label="Open profile menu"
      aria-expanded={profileOpen}
    >
      {profile?.profileImage ? (
        <img
          src={profile.profileImage}
          alt="Profile"
          className="elora-profile-image"
        />
      ) : (
        <span className="elora-profile-icon" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
          <User size={18} strokeWidth={1.8} />
        </span>
      )}
    </button>
  );

  // PROFILE DROPDOWN
  const ProfileDropdown = ({ mobile = false }) => (
    profileOpen && (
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
            onClick={() => {
              setProfileOpen(false);
              if (mobile) closeMenu();
            }}
          >
            {item.name}
          </Link>
        ))}

        <button onClick={handleLogout} type="button">
          Logout <span>↗</span>
        </button>

      </div>
    )
  );

  // ACADEMY NAVIGATION ACTIVE STATE
  const getAcademyActive = (item) => {
    if (item.path === "/contact") {
      return location.pathname === "/contact" ? "active" : "";
    }

    const [path, hash] = item.path.split("#");

    if (location.pathname !== path) return "";

    if (!hash) {
      return !location.hash ? "active" : "";
    }

    return location.hash === `#${hash}` ? "active" : "";
  };

  return (
    <>
      <header
        className={`
          elora-header
          ${isAcademyPage ? "academy-header" : ""}
          ${scrolled ? "header-scrolled" : ""}
        `}
      >

        {/* =====================================
            ACADEMY TOP ANNOUNCEMENT BAR
        ===================================== */}

        {isAcademyPage && (
          <div className="academy-announcement">

            <span className="announcement-star">✧</span>

            <span>
              ELORA BEAUTY ACADEMY
            </span>

            <span className="announcement-divider">—</span>

            <span>
              WHERE BEAUTY MEETS ARTISTRY
            </span>

            <span className="announcement-star">✧</span>

          </div>
        )}

        {/* =====================================
            MAIN HEADER
        ===================================== */}

        <div className="elora-main-header">

          {/* LOGO */}

          <Link
            to="/"
            className="elora-logo"
            onClick={closeMenu}
          >
            <img
              src="/images/Logo.png"
              alt="Elora Beauty Academy"
            />
          </Link>

          {/* MOBILE TOGGLE */}

          <button
            className="elora-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
            type="button"
          >
            {menuOpen ? "✕" : "☰"}
          </button>

          {/* NAVIGATION */}

          <nav
            className={`elora-nav ${menuOpen ? "show-menu" : ""}`}
          >

            {isAcademyPage ? (
              <>
                {academyNavItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={getAcademyActive(item)}
                    onClick={closeMenu}
                  >
                    {item.name}
                  </Link>
                ))}

                {/* MOBILE BACK TO SERVICES */}

                <Link
                  to="/services"
                  className="academy-mobile-back"
                  onClick={closeMenu}
                >
                  ← Back to Salon Services
                </Link>
              </>
            ) : (
              normalNavItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={
                    location.pathname === item.path ? "active" : ""
                  }
                  onClick={closeMenu}
                >
                  {item.name}
                </Link>
              ))
            )}

            {/* MOBILE ACTIONS */}

            <div className="elora-mobile-actions">

              <button
                type="button"
                className="elora-theme-toggle"
                onClick={toggleTheme}
                aria-label={theme === "light" ? "Enable dark mode" : "Enable light mode"}
                title={theme === "light" ? "Dark mode" : "Light mode"}
              >
                {theme === "light" ? "☾" : "☀"}
                <span>{theme === "light" ? "Dark Mode" : "Light Mode"}</span>
              </button>

              {isLoggedIn ? (
                <div className="elora-mobile-profile">
                  <ProfileButton />
                  <ProfileDropdown mobile={true} />
                </div>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="elora-login"
                    onClick={closeMenu}
                  >
                    Login
                  </Link>

                  <Link
                    to="/register"
                    className="elora-book-btn"
                    onClick={closeMenu}
                  >
                    Register
                  </Link>
                </>
              )}

            </div>

          </nav>

          {/* DESKTOP ACTIONS */}

          <div className="elora-actions">

            <button
              type="button"
              className="elora-theme-toggle desktop-theme-toggle"
              onClick={toggleTheme}
              aria-label={theme === "light" ? "Enable dark mode" : "Enable light mode"}
              title={theme === "light" ? "Dark mode" : "Light mode"}
            >
              {theme === "light" ? "☾" : "☀"}
            </button>

            {isLoggedIn ? (
              <div className="elora-profile-wrapper">
                <ProfileButton />
                <ProfileDropdown />
              </div>
            ) : (
              <>
                <Link to="/login" className="elora-login">
                  Login
                </Link>

                <Link to="/register" className="elora-book-btn">
                  Register
                </Link>
              </>
            )}

          </div>

        </div>

        {/* =====================================
            ACADEMY THIRD NAVIGATION LAYER
        ===================================== */}

        {isAcademyPage && (
          <div className="academy-bottom-bar">

            <Link
              to="/services"
              className="academy-back-link"
              onClick={closeMenu}
            >
              <span className="academy-back-arrow">←</span>
              <span>Back to Salon Services</span>
            </Link>

            <div className="academy-bottom-caption">
              A JOURNEY INTO BEAUTY
            </div>

            <div className="academy-bottom-right">
              <span className="academy-bottom-dot"></span>
              PROFESSIONAL BEAUTY EDUCATION
            </div>

          </div>
        )}

      </header>

      <style>{`

        /* =========================================
           COMMON HEADER
        ========================================= */

        .elora-header,
        .elora-header * {
          box-sizing: border-box;
        }

        body {
          padding-top: 80px;
        }

        .elora-header {
          width: 100%;
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: 9999;
          background: #FFFAF3;
          border-bottom: 1px solid #EADCC9;
          box-shadow: 0 3px 15px rgba(74,48,30,.07);
          transition: box-shadow .35s ease;
        }

        .elora-main-header {
          min-height: 78px;
          padding: 8px 5%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
        }

        .elora-logo {
          display: flex;
          align-items: center;
          flex-shrink: 0;
          text-decoration: none;
        }

        .elora-logo img {
          width: 230px;
          height: 65px;
          object-fit: contain;
          display: block;
        }

        .elora-nav {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 15px;
          flex: 1;
        }

        .elora-nav > a {
          text-decoration: none;
          color: #493529;
          font-family: Georgia, serif;
          font-size: 16px;
          padding: 10px 8px;
          border-bottom: 2px solid transparent;
          white-space: nowrap;
          transition: all .3s ease;
        }

        .elora-nav > a:hover,
        .elora-nav > a.active {
          color: #A77B43;
          border-bottom-color: #C5A16D;
        }

        /* =========================================
           LOGIN AND REGISTER
        ========================================= */

        .elora-actions {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
        }

        .elora-book-btn,
        .elora-login {
          min-height: 42px;
          padding: 0 20px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: #58371F;
          background: transparent;
          border: 1px solid #B89462;
          border-radius: 30px;
          font-family: Georgia, serif;
          font-size: 15px;
          text-decoration: none;
          cursor: pointer;
          transition: all .3s ease;
        }

        .elora-book-btn {
          background: #58371F;
          color: #FFFAF3;
        }

        .elora-book-btn:hover {
          background: #B89462;
          border-color: #B89462;
          color: white;
        }

        .elora-login:hover {
          background: #EAD2A6;
          color: #3E291C;
        }

        /* =========================================
           PROFILE
        ========================================= */

        .elora-profile-wrapper,
        .elora-mobile-profile {
          position: relative;
        }

        .elora-profile-btn {
          width: 44px;
          height: 44px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0;
          border: 1px solid #C5A16D;
          border-radius: 50%;
          background: #FFFAF3;
          color: #58371F;
          cursor: pointer;
          transition: .3s ease;
          overflow: hidden;
        }

        .elora-profile-btn:hover {
          background: #EAD2A6;
          transform: translateY(-2px);
        }

        .elora-profile-image {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          object-fit: cover;
        }

        .elora-profile-icon {
          font-size: 23px;
        }

        .elora-profile-menu {
          position: absolute;
          top: 125%;
          right: 0;
          width: 245px;
          background: #FFFAF3;
          border: 1px solid #E8D9C6;
          border-radius: 12px;
          box-shadow: 0 12px 35px rgba(74,48,30,.16);
          padding: 10px;
          display: flex;
          flex-direction: column;
          z-index: 10000;
          animation: profileDrop .25s ease both;
        }

        @keyframes profileDrop {
          from {
            opacity: 0;
            transform: translateY(-9px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .elora-profile-menu a {
          padding: 11px 12px;
          color: #493529;
          text-decoration: none;
          border-radius: 7px;
          font-family: Georgia, serif;
          font-size: 14px;
          transition: .2s;
        }

        .elora-profile-menu a:hover {
          background: #EAD2A6;
          color: #58371F;
        }

        .elora-profile-info {
          display: flex;
          flex-direction: column;
          gap: 5px;
          padding: 11px;
          margin-bottom: 6px;
          border-bottom: 1px solid #E8D9C6;
          overflow-wrap: anywhere;
        }

        .elora-profile-info strong {
          color: #58371F;
        }

        .elora-profile-info span {
          font-size: 12px;
          color: #806B58;
        }

        .elora-profile-menu button {
          padding: 11px;
          border: none;
          background: #58371F;
          color: white;
          border-radius: 7px;
          cursor: pointer;
          margin-top: 6px;
          font-family: Georgia, serif;
          font-size: 14px;
          transition: .3s;
        }

        .elora-profile-menu button span {
          float: right;
        }

        .elora-profile-menu button:hover {
          background: #A77B43;
        }

        .elora-toggle,
        .elora-mobile-actions {
          display: none;
        }

        /* =========================================
           ACADEMY TOP ANNOUNCEMENT
        ========================================= */

        .academy-announcement {
          min-height: 29px;
          padding: 6px 15px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 13px;
          background: #574438;
          color: #F8F3EB;
          font-family: Georgia, serif;
          font-size: 10px;
          letter-spacing: 2px;
          font-weight: 500;
          overflow: hidden;
        }

        .announcement-star {
          color: #D9BD91;
          font-size: 14px;
        }

        .announcement-divider {
          color: #B89462;
        }

        /* =========================================
           ACADEMY MAIN HEADER
        ========================================= */

        .academy-header {
          background: #FBF8F2;
          border-bottom: 1px solid #E6D8C6;
          box-shadow: 0 5px 25px rgba(87,68,56,.07);
        }

        .academy-header .elora-main-header {
          min-height: 78px;
          padding: 7px 4%;
          gap: 15px;
          transition: min-height .35s ease;
        }

        .academy-header .elora-logo img {
          width: 220px;
          height: 65px;
          transition: width .35s ease, height .35s ease;
        }

        .academy-header .elora-nav {
          gap: 12px;
        }

        .academy-header .elora-nav > a {
          position: relative;
          padding: 13px 6px;
          border: none;
          color: #574438;
          font-size: 14px;
          letter-spacing: .2px;
        }

        /* EDITORIAL GOLD UNDERLINE */

        .academy-header .elora-nav > a:not(.academy-mobile-back)::after {
          content: "";
          position: absolute;
          bottom: 5px;
          left: 50%;
          width: 0;
          height: 1px;
          background: #B89462;
          transition: .35s ease;
        }

        .academy-header .elora-nav > a:not(.academy-mobile-back):hover::after,
        .academy-header .elora-nav > a:not(.academy-mobile-back).active::after {
          width: 75%;
          left: 12.5%;
        }

        .academy-header .elora-nav > a:hover,
        .academy-header .elora-nav > a.active {
          color: #B89462;
        }

        /* =========================================
           ACADEMY BOTTOM BAR
        ========================================= */

        .academy-bottom-bar {
          min-height: 35px;
          padding: 5px 4%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: #F3EBDD;
          border-top: 1px solid rgba(184,148,98,.22);
        }

        .academy-back-link {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: #806344;
          text-decoration: none;
          font-family: Georgia, serif;
          font-size: 12px;
          letter-spacing: .2px;
          transition: color .3s ease;
        }

        .academy-back-arrow {
          font-size: 19px;
          transition: transform .3s ease;
        }

        .academy-back-link:hover {
          color: #B89462;
        }

        .academy-back-link:hover .academy-back-arrow {
          transform: translateX(-5px);
        }

        .academy-bottom-caption {
          color: #9A7D59;
          font-family: Georgia, serif;
          font-style: italic;
          font-size: 11px;
          letter-spacing: 1px;
        }

        .academy-bottom-right {
          display: flex;
          align-items: center;
          gap: 7px;
          color: #90785D;
          font-size: 9px;
          letter-spacing: 1.3px;
        }

        .academy-bottom-dot {
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: #B89462;
        }

        .academy-mobile-back {
          display: none;
        }

        /* =========================================
           SCROLL HEADER EFFECT
        ========================================= */

        .academy-header.header-scrolled {
          box-shadow: 0 8px 28px rgba(87,68,56,.13);
        }

        .academy-header.header-scrolled .elora-main-header {
          min-height: 67px;
        }

        .academy-header.header-scrolled .elora-logo img {
          width: 205px;
          height: 58px;
        }

        /* =========================================
           DESKTOP
        ========================================= */

        @media (min-width: 1200px) {
          .elora-main-header {
            min-height: 82px;
          }

          .elora-logo img {
            width: 240px;
            height: 68px;
          }

          .elora-nav {
            gap: 18px;
          }

          .academy-header .elora-nav {
            gap: 16px;
          }
        }

        /* =========================================
           TABLET
        ========================================= */

        @media (min-width: 769px) and (max-width: 1199px) {
          .elora-main-header {
            padding: 8px 2%;
            gap: 10px;
          }

          .elora-logo img {
            width: 185px;
            height: 60px;
          }

          .elora-nav {
            gap: 5px;
          }

          .elora-nav > a {
            font-size: 14px;
            padding: 10px 7px;
          }

          .academy-header .elora-logo img {
            width: 175px;
          }

          .academy-header .elora-nav {
            gap: 4px;
          }

          .academy-header .elora-nav > a {
            font-size: 12px;
            padding: 10px 4px;
          }

          .academy-bottom-bar {
            padding-left: 3%;
            padding-right: 3%;
          }
        }

        /* =========================================
           MOBILE
        ========================================= */

        @media (max-width: 768px) {
          .elora-main-header {
            min-height: 72px;
            padding: 7px 20px;
            justify-content: space-between;
            gap: 10px;
          }

          .elora-logo img {
            width: 175px;
            height: 58px;
          }

          .elora-toggle {
            display: block;
            background: #58371F;
            color: white;
            border: none;
            border-radius: 5px;
            padding: 7px 12px;
            font-size: 22px;
            cursor: pointer;
          }

          .elora-actions {
            display: none;
          }

          .elora-nav {
            display: none;
            position: absolute;
            top: 100%;
            left: 0;
            width: 100%;
            flex-direction: column;
            align-items: stretch;
            gap: 3px;
            padding: 15px 20px 20px;
            background: #FFFAF3;
            border-top: 1px solid #E8D9C6;
            box-shadow: 0 10px 18px rgba(74,48,30,.12);
          }

          .elora-nav.show-menu {
            display: flex;
            animation: mobileNavOpen .3s ease both;
          }

          @keyframes mobileNavOpen {
            from {
              opacity: 0;
              transform: translateY(-8px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          .elora-nav > a {
            width: 100%;
            text-align: center;
            padding: 12px;
          }

          .elora-mobile-actions {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 10px;
            width: 100%;
            padding-top: 12px;
            border-top: 1px solid #E8D9C6;
            margin-top: 8px;
          }

          .elora-mobile-actions .elora-theme-toggle {
            display: inline-flex;
            min-width: 145px;
          }

          html[data-theme="dark"] .elora-nav {
            background: #202020;
            border-top-color: #494039;
          }

          html[data-theme="dark"] .academy-header .elora-nav {
            background: #202020;
            border-top-color: #494039;
          }

          html[data-theme="dark"] .academy-header .elora-nav > a.active {
            background: #3A3025;
          }

          html[data-theme="dark"] .academy-mobile-back {
            color: #D6B47E !important;
            border-color: #B89462 !important;
          }

          .elora-mobile-profile {
            display: flex;
            flex-direction: column;
            align-items: center;
            width: 100%;
          }

          .elora-mobile-profile .elora-profile-menu {
            position: static;
            width: 85%;
            margin-top: 10px;
          }

          .elora-mobile-actions .elora-profile-btn {
            width: 44px;
            height: 44px;
          }

          .elora-mobile-actions > a {
            max-width: 250px;
          }

          /* ACADEMY MOBILE */

          .academy-announcement {
            min-height: 27px;
            gap: 7px;
            font-size: 8px;
            letter-spacing: 1px;
          }

          .academy-header .elora-main-header {
            min-height: 68px;
            padding: 6px 17px;
          }

          .academy-header .elora-logo img {
            width: 165px;
            height: 55px;
          }

          .academy-header .elora-nav {
            background: #FBF8F2;
            border-top: 1px solid #E6D8C6;
          }

          .academy-header .elora-nav > a {
            width: 100%;
            padding: 13px 10px;
            text-align: center;
            font-size: 14px;
          }

          .academy-header .elora-nav > a:not(.academy-mobile-back)::after {
            display: none;
          }

          .academy-header .elora-nav > a.active {
            background: #F0E5D5;
            border-radius: 6px;
          }

          .academy-mobile-back {
            display: block;
            margin-top: 5px;
            padding: 12px !important;
            border: 1px solid #C5A16D !important;
            border-radius: 30px;
            color: #92724D !important;
          }

          .academy-bottom-bar {
            min-height: 34px;
            padding: 5px 17px;
          }

          .academy-bottom-caption {
            display: none;
          }

          .academy-bottom-right {
            font-size: 8px;
            letter-spacing: .7px;
          }

          .academy-header.header-scrolled .elora-main-header {
            min-height: 62px;
          }

          .academy-header.header-scrolled .elora-logo img {
            width: 155px;
            height: 51px;
          }
        }

        /* =========================================
           SMALL MOBILE
        ========================================= */

        @media (max-width: 480px) {
          .elora-main-header {
            min-height: 65px;
            padding: 6px 14px;
          }

          .elora-logo img {
            width: 145px;
            height: 50px;
          }

          .academy-header .elora-logo img {
            width: 145px;
            height: 50px;
          }

          .academy-announcement {
            font-size: 7px;
            letter-spacing: .6px;
            gap: 5px;
          }

          .academy-bottom-right {
            font-size: 7px;
          }

          .academy-bottom-bar {
            padding-left: 12px;
            padding-right: 12px;
          }

          .academy-back-link {
            font-size: 11px;
          }
        }

        @media (max-width: 360px) {
          .elora-main-header {
            min-height: 60px;
            padding: 5px 10px;
          }

          .elora-logo img {
            width: 125px;
            height: 45px;
          }

          .academy-header .elora-logo img {
            width: 125px;
            height: 45px;
          }

          .academy-announcement {
            font-size: 6px;
            letter-spacing: .3px;
          }
        }

        /* =========================================
           LIGHT / DARK MODE TOGGLE
        ========================================= */

        .elora-theme-toggle {
          min-width: 42px;
          min-height: 42px;
          padding: 0 12px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          border: 1px solid #B89462;
          border-radius: 30px;
          background: transparent;
          color: #58371F;
          font-size: 21px;
          line-height: 1;
          cursor: pointer;
          transition: all .3s ease;
        }

        .elora-theme-toggle:hover {
          background: #EAD2A6;
          color: #3E291C;
        }

        .elora-theme-toggle span {
          font-family: Georgia, serif;
          font-size: 13px;
        }

        .elora-mobile-actions .elora-theme-toggle {
          display: none;
        }

        /* Header colors when the global theme is dark */
        html[data-theme="dark"] .elora-header {
          background: #202020;
          border-bottom-color: #494039;
          box-shadow: 0 3px 15px rgba(0,0,0,.3);
        }

        html[data-theme="dark"] .elora-nav > a,
        html[data-theme="dark"] .academy-header .elora-nav > a {
          color: #E6D8C6;
        }

        html[data-theme="dark"] .elora-nav > a:hover,
        html[data-theme="dark"] .elora-nav > a.active,
        html[data-theme="dark"] .academy-header .elora-nav > a:hover,
        html[data-theme="dark"] .academy-header .elora-nav > a.active {
          color: #D6B47E;
        }

        html[data-theme="dark"] .elora-login {
          color: #E6D8C6;
          background: transparent;
          border-color: #B89462;
        }

        html[data-theme="dark"] .elora-book-btn,
        html[data-theme="dark"] .elora-profile-menu button {
          color: #211B15;
          background: #D6B47E;
          border-color: #D6B47E;
        }

        html[data-theme="dark"] .elora-profile-btn {
          color: #F5EBDD;
          background: #303030;
          border-color: #B89462;
        }

        html[data-theme="dark"] .elora-profile-menu {
          background: #292929;
          border-color: #51483D;
          box-shadow: 0 12px 35px rgba(0,0,0,.4);
        }

        html[data-theme="dark"] .elora-profile-menu a,
        html[data-theme="dark"] .elora-profile-info strong {
          color: #F0E5D5;
        }

        html[data-theme="dark"] .elora-profile-menu a:hover {
          color: #211B15;
          background: #D6B47E;
        }

        html[data-theme="dark"] .elora-profile-info {
          border-bottom-color: #51483D;
        }

        html[data-theme="dark"] .elora-profile-info span {
          color: #BEB1A2;
        }

        html[data-theme="dark"] .academy-header {
          background: #202020;
          border-bottom-color: #494039;
        }

        html[data-theme="dark"] .academy-bottom-bar {
          background: #302A24;
          border-top-color: #51483D;
        }

        html[data-theme="dark"] .academy-back-link,
        html[data-theme="dark"] .academy-bottom-caption,
        html[data-theme="dark"] .academy-bottom-right {
          color: #D6B47E;
        }

        html[data-theme="dark"] .elora-theme-toggle {
          color: #EAD2A6;
          background: #302A24;
          border-color: #B89462;
        }

        html[data-theme="dark"] .elora-theme-toggle:hover {
          color: #211B15;
          background: #D6B47E;
        }

        /* REDUCED MOTION ACCESSIBILITY */

        @media (prefers-reduced-motion: reduce) {
          .elora-header *,
          .elora-header *::before,
          .elora-header *::after {
            animation-duration: .01ms !important;
            transition-duration: .01ms !important;
          }
        }

      `}</style>
    </>
  );
}
