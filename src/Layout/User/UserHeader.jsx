
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { getmyprofile } from "../../services/AuthService";

export default function UserHeader() {
  const navigate = useNavigate();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profile, setProfile] = useState(null);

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

  // FETCH LOGGED-IN USER PROFILE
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
  }, [location.pathname]);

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

  const closeMenu = () => setMenuOpen(false);

  // USER ROLE
  const userType = Number(
    profile?.userType || localStorage.getItem("userType")
  );

  // ROLE BASED PROFILE MENU
  const profileMenus = {
    1: [
      { name: "My Profile", path: "/profile" },
      { name: "Admin Dashboard", path: "/admin" }
    ],

    2: [
      { name: "My Profile", path: "/userprofile" },
      { name: "My Appointments", path: "/my-appointments" },
      { name: "My Beautician", path: "/my-beautician" }
    ],

    3: [
      { name: "My Profile", path: "/profile" },
      { name: "My Courses", path: "/my-courses" },
      { name: "My Enrollments", path: "/my-enrollments" },
      { name: "My Trainer", path: "/my-trainer" }
    ],

    4: [
      { name: "My Profile", path: "/profile" },
      { name: "My Appointments", path: "/my-appointments" },
      { name: "My Students", path: "/my-students" }
    ]
  };

  // REUSABLE PROFILE BUTTON
  const ProfileButton = () => (
    <button
      className="elora-profile-btn"
      onClick={() => setProfileOpen(!profileOpen)}
      type="button"
      title="Profile"
      aria-label="Open profile menu"
    >
      {profile?.profileImage ? (
        <img
          src={profile.profileImage}
          alt="Profile"
          className="elora-profile-image"
        />
      ) : (
        <span className="elora-profile-icon">👤</span>
      )}
    </button>
  );

  // REUSABLE PROFILE DROPDOWN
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
          Logout
        </button>
      </div>
    )
  );

  return (
    <>
      <header className="elora-header">

        {/* LOGO */}
        <Link to="/" className="elora-logo" onClick={closeMenu}>
          <img src="/images/Logo.png" alt="Elora Beauty Academy" />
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
        <nav className={`elora-nav ${menuOpen ? "show-menu" : ""}`}>

          {[
            { name: "Home", path: "/" },
            { name: "About", path: "/about" },
            { name: "Services", path: "/services" },
            { name: "Courses", path: "/beauty" },
            { name: "Contact", path: "/contact" }
          ].map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={location.pathname === item.path ? "active" : ""}
              onClick={closeMenu}
            >
              {item.name}
            </Link>
          ))}

          {/* MOBILE ACTIONS */}
          <div className="elora-mobile-actions">
            {isLoggedIn ? (
              <>
                <div className="elora-mobile-profile">
                  <ProfileButton />
                  <ProfileDropdown mobile={true} />
                </div>
              </>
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

      </header>

      <style>{`
        .elora-header,
        .elora-header * {
          box-sizing: border-box;
        }

        body {
          padding-top: 80px;
        }

        .elora-header {
          width: 100%;
          min-height: 78px;
          padding: 8px 5%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          background: #fffaf3;
          border-bottom: 1px solid #eadcc9;
          box-shadow: 0 3px 15px rgba(74,48,30,0.07);
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: 9999;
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
          transition: all 0.3s ease;
        }

        .elora-nav > a:hover,
        .elora-nav > a.active {
          color: #a77b43;
          border-bottom-color: #c5a16d;
        }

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
          color: #58371f;
          background: transparent;
          border: 1px solid #b89462;
          border-radius: 30px;
          font-family: Georgia, serif;
          font-size: 15px;
          text-decoration: none;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .elora-book-btn {
          background: #58371f;
          color: #fffaf3;
        }

        .elora-book-btn:hover {
          background: #b89462;
          border-color: #b89462;
          color: white;
        }

        .elora-login:hover {
          background: #ead2a6;
          color: #3e291c;
        }

        /* PROFILE BUTTON */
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
          border: 1px solid #c5a16d;
          border-radius: 50%;
          background: #fffaf3;
          color: #58371f;
          cursor: pointer;
          transition: 0.3s ease;
          overflow: hidden;
        }

        .elora-profile-btn:hover {
          background: #ead2a6;
          transform: translateY(-2px);
        }

        .elora-profile-image {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          object-fit: cover;
        }

        .elora-profile-icon {
          font-size: 22px;
        }

        /* PROFILE DROPDOWN */
        .elora-profile-menu {
          position: absolute;
          top: 120%;
          right: 0;
          width: 235px;
          background: #fffaf3;
          border: 1px solid #e8d9c6;
          border-radius: 13px;
          box-shadow: 0 8px 25px rgba(74,48,30,0.15);
          padding: 10px;
          display: flex;
          flex-direction: column;
          z-index: 10000;
        }

        .elora-profile-menu a {
          padding: 11px 12px;
          color: #493529;
          text-decoration: none;
          border-radius: 7px;
          font-family: Georgia, serif;
          font-size: 14px;
          transition: 0.2s;
        }

        .elora-profile-menu a:hover {
          background: #ead2a6;
          color: #58371f;
        }

        .elora-profile-info {
          display: flex;
          flex-direction: column;
          gap: 5px;
          padding: 10px;
          margin-bottom: 6px;
          border-bottom: 1px solid #e8d9c6;
          overflow-wrap: anywhere;
        }

        .elora-profile-info strong {
          color: #58371f;
        }

        .elora-profile-info span {
          font-size: 12px;
          color: #806b58;
        }

        .elora-profile-menu button {
          padding: 11px;
          border: none;
          background: #58371f;
          color: white;
          border-radius: 7px;
          cursor: pointer;
          margin-top: 6px;
          font-family: Georgia, serif;
          font-size: 14px;
          transition: 0.3s;
        }

        .elora-profile-menu button:hover {
          background: #a77b43;
        }

        .elora-toggle,
        .elora-mobile-actions {
          display: none;
        }

        @media (min-width: 1200px) {
          .elora-header {
            min-height: 82px;
          }

          .elora-logo img {
            width: 240px;
            height: 68px;
          }

          .elora-nav {
            gap: 18px;
          }
        }

        @media (min-width: 769px) and (max-width: 1199px) {
          .elora-header {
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
        }

        @media (max-width: 768px) {
          .elora-header {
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
            background: #58371f;
            color: white;
            border: none;
            border-radius: 6px;
            padding: 7px 12px;
            font-size: 23px;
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
            background: #fffaf3;
            border-top: 1px solid #e8d9c6;
            box-shadow: 0 10px 18px rgba(74,48,30,0.12);
          }

          .elora-nav.show-menu {
            display: flex;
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
            border-top: 1px solid #e8d9c6;
            margin-top: 8px;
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
        }

        @media (max-width: 480px) {
          .elora-header {
            min-height: 65px;
            padding: 6px 14px;
          }

          .elora-logo img {
            width: 145px;
            height: 50px;
          }
        }

        @media (max-width: 360px) {
          .elora-header {
            min-height: 60px;
            padding: 5px 10px;
          }

          .elora-logo img {
            width: 125px;
            height: 45px;
          }
        }
      `}</style>
    </>
  );
}
