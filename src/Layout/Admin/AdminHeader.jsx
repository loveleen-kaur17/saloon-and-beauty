
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Menu,
  Search,
  Bell,
  ChevronDown,
  LogOut,
  X,
  UserRound,
  Sun,
  Moon,
  Sparkles
} from "lucide-react";

export default function AdminHeader({ onMenuClick }) {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);

  const [adminName, setAdminName] = useState(
    localStorage.getItem("name") || "Administrator"
  );

  const [adminEmail, setAdminEmail] = useState(
    localStorage.getItem("email") || ""
  );

  const [theme, setTheme] = useState(
    () => localStorage.getItem("site-theme") || "light"
  );

  // PROFILE UPDATE
  useEffect(() => {
    const updateProfile = () => {
      setAdminName(localStorage.getItem("name") || "Administrator");
      setAdminEmail(localStorage.getItem("email") || "");
    };

    window.addEventListener("authChanged", updateProfile);
    window.addEventListener("storage", updateProfile);

    return () => {
      window.removeEventListener("authChanged", updateProfile);
      window.removeEventListener("storage", updateProfile);
    };
  }, []);

  // THEME LISTENER
  useEffect(() => {
    const savedTheme = localStorage.getItem("site-theme") || "light";

    setTheme(savedTheme);
    document.documentElement.setAttribute("data-theme", savedTheme);

    const handleThemeChange = (event) => {
      const newTheme = event.detail || "light";

      setTheme(newTheme);
      document.documentElement.setAttribute("data-theme", newTheme);
    };

    const handleStorageChange = (event) => {
      if (event.key === "site-theme" && event.newValue) {
        setTheme(event.newValue);
        document.documentElement.setAttribute(
          "data-theme",
          event.newValue
        );
      }
    };

    window.addEventListener("themeChanged", handleThemeChange);
    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("themeChanged", handleThemeChange);
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  // THEME TOGGLE
  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";

    localStorage.setItem("site-theme", newTheme);
    document.documentElement.setAttribute("data-theme", newTheme);

    setTheme(newTheme);

    window.dispatchEvent(
      new CustomEvent("themeChanged", {
        detail: newTheme
      })
    );
  };

  const initial = adminName.trim().charAt(0).toUpperCase() || "A";

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("email");
    localStorage.removeItem("userType");
    localStorage.removeItem("name");

    window.dispatchEvent(new Event("authChanged"));

    navigate("/login");
  };

  return (
    <>
      <header className="elora-admin-header">

        {/* LEFT SECTION */}
        <div className="header-left">

          <button
            type="button"
            className="header-menu-button"
            onClick={onMenuClick}
            aria-label="Toggle sidebar"
          >
            <Menu size={21} />
          </button>

          {/* BRAND */}
          <div className="header-brand">
            <div className="header-brand-mark">
              <span>E</span>
              <Sparkles size={11} className="brand-sparkle" />
            </div>

            <div className="header-brand-content">
              <strong>
                Elora<span>.</span>
              </strong>
              <small>BEAUTY ACADEMY</small>
            </div>
          </div>

        </div>

        {/* SEARCH */}
        <div className="header-search">
          <Search size={17} />

          <input
            type="text"
            placeholder="Search services, users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </div>

        {/* RIGHT ACTIONS */}
        <div className="header-actions">

          {/* THEME TOGGLE */}
          <button
            type="button"
            className="header-theme-button"
            onClick={toggleTheme}
            title={
              theme === "light"
                ? "Switch to dark mode"
                : "Switch to light mode"
            }
            aria-label="Toggle theme"
          >
            {theme === "light" ? (
              <Moon size={19} />
            ) : (
              <Sun size={19} />
            )}
          </button>

          {/* NOTIFICATIONS */}
          <div className="header-popover-wrap">

            <button
              type="button"
              className={`header-icon-button ${
                notificationOpen ? "selected" : ""
              }`}
              onClick={() => {
                setNotificationOpen(!notificationOpen);
                setProfileOpen(false);
              }}
              aria-label="Notifications"
            >
              <Bell size={19} />
            </button>

            {notificationOpen && (
              <div className="header-popover notification-popover">

                <div className="popover-heading">
                  <strong>Notifications</strong>

                  <button
                    type="button"
                    onClick={() => setNotificationOpen(false)}
                  >
                    <X size={16} />
                  </button>
                </div>

                <div className="notification-empty">
                  <div className="notification-icon">
                    <Bell size={23} />
                  </div>

                  <strong>No notification data</strong>

                  <p>
                    Notifications will appear here when connected
                    to the backend.
                  </p>
                </div>

              </div>
            )}

          </div>

          {/* PROFILE */}
          <div className="header-popover-wrap">

            <button
              type="button"
              className={`header-profile-button ${
                profileOpen ? "selected" : ""
              }`}
              onClick={() => {
                setProfileOpen(!profileOpen);
                setNotificationOpen(false);
              }}
            >
              <span className="header-avatar">{initial}</span>

              <span className="header-profile-text">
                <strong>{adminName}</strong>
                <small>Administrator</small>
              </span>

              <ChevronDown
                size={16}
                className={profileOpen ? "chevron-rotate" : ""}
              />
            </button>

            {profileOpen && (
              <div className="header-popover profile-popover">

                <div className="profile-popover-top">

                  <span className="profile-large-avatar">
                    {initial}
                  </span>

                  <div>
                    <strong>{adminName}</strong>
                    <small>{adminEmail || "Admin account"}</small>
                  </div>

                </div>

                <div className="profile-role">
                  <UserRound size={16} />
                  <span>Salon Administrator</span>
                </div>

                <button
                  type="button"
                  className="profile-logout"
                  onClick={handleLogout}
                >
                  <LogOut size={16} />
                  Logout
                </button>

              </div>
            )}

          </div>

        </div>
      </header>

      <style>{`

        /* MAIN HEADER */

        .elora-admin-header {
          height: 76px;
          flex-shrink: 0;

          display: flex;
          align-items: center;
          gap: 24px;

          padding: 0 28px;

          background: var(--surface, #fffdf9);
          color: var(--text, #382012);

          border-bottom: 1px solid var(--border, #eadfce);

          position: relative;
          z-index: 100;

          transition: background .3s ease, color .3s ease;
        }

        /* LEFT SECTION */

        .header-left,
        .header-actions {
          display: flex;
          align-items: center;
        }

        .header-left {
          gap: 17px;
          flex-shrink: 0;
        }

        .header-actions {
          gap: 12px;
          flex-shrink: 0;
        }

        /* MENU BUTTON */

        .header-menu-button {
          width: 39px;
          height: 39px;

          display: grid;
          place-items: center;

          border: 1px solid var(--border, #eadfce);
          border-radius: 10px;

          background: var(--surface-hover, #f8f1e7);
          color: var(--text, #382012);

          cursor: pointer;
          transition: .25s;
        }

        .header-menu-button:hover {
          background: #d9b474;
          border-color: #d9b474;
          color: #382012;
          transform: translateY(-2px);
        }

        /* ELORA BRAND */

        .header-brand {
          display: flex;
          align-items: center;
          gap: 9px;
          color: var(--text-h, #382012);
        }

        .header-brand-mark {
          position: relative;

          width: 37px;
          height: 37px;

          display: grid;
          place-items: center;

          border-radius: 10px;

          background: linear-gradient(
            135deg,
            #f3d9a9,
            #c99a55
          );

          color: #382012;
          box-shadow: 0 3px 9px rgba(125, 82, 33, .15);
        }

        .header-brand-mark span {
          font-family: Georgia, serif;
          font-size: 23px;
          font-style: italic;
          font-weight: 700;
        }

        .brand-sparkle {
          position: absolute;
          top: 3px;
          right: 3px;
          color: #fff8e9;
        }

        .header-brand-content {
          display: flex;
          flex-direction: column;
          gap: 1px;
        }

        .header-brand-content strong {
          font-family: Georgia, serif;
          font-size: 23px;
          line-height: 1;
          font-weight: 600;
          letter-spacing: .3px;
        }

        .header-brand-content strong span {
          color: #bd8d4b;
        }

        .header-brand-content small {
          font-size: 8px;
          letter-spacing: 2px;
          font-weight: 700;
          color: #a17a45;
        }

        /* SEARCH */

        .header-search {
          display: flex;
          align-items: center;
          gap: 10px;

          width: min(430px, 100%);
          height: 42px;

          margin: 0 auto;
          padding: 0 13px;

          border: 1px solid var(--border, #eadfce);
          border-radius: 10px;

          background: var(--input-bg, #faf6ef);
          color: var(--primary, #a77a3d);

          transition: .25s;
        }

        .header-search:focus-within {
          border-color: #c69a5c;
          box-shadow: 0 0 0 3px rgba(198, 154, 92, .12);
        }

        .header-search input {
          flex: 1;
          min-width: 0;

          border: 0;
          outline: 0;

          background: transparent;
          color: var(--text, #382012);

          font-size: 12px;
        }

        .header-search input::placeholder {
          color: var(--text-muted, #9b8b79);
        }

        .header-search button,
        .popover-heading button {
          border: 0;
          background: transparent;
          color: inherit;
          cursor: pointer;

          display: grid;
          place-items: center;
        }

        /* THEME BUTTON */

        .header-theme-button {
          width: 39px;
          height: 39px;

          display: grid;
          place-items: center;

          border: 1px solid var(--border, #eadfce);
          border-radius: 10px;

          background: var(--surface-hover, #f8f1e7);
          color: var(--primary, #a77a3d);

          cursor: pointer;
          transition: .25s;
        }

        .header-theme-button:hover {
          background: #d9b474;
          color: #382012;
          transform: rotate(12deg);
        }

        /* POPOVER WRAPPER */

        .header-popover-wrap {
          position: relative;
        }

        /* NOTIFICATION BUTTON */

        .header-icon-button {
          width: 39px;
          height: 39px;

          display: grid;
          place-items: center;

          border: 1px solid var(--border, #eadfce);
          border-radius: 10px;

          background: var(--surface-hover, #f8f1e7);
          color: var(--text, #382012);

          cursor: pointer;
          transition: .25s;
        }

        .header-icon-button:hover,
        .header-icon-button.selected {
          color: #9a6c31;
          border-color: #d9b474;
          background: rgba(217, 180, 116, .15);
        }

        /* PROFILE BUTTON */

        .header-profile-button {
          display: flex;
          align-items: center;
          gap: 10px;

          padding: 4px 7px;

          border: 1px solid transparent;
          border-radius: 10px;

          background: transparent;
          color: var(--text, #382012);

          cursor: pointer;
          text-align: left;
          transition: .25s;
        }

        .header-profile-button:hover,
        .header-profile-button.selected {
          background: var(--surface-hover, #f8f1e7);
          border-color: var(--border, #eadfce);
        }

        .header-avatar,
        .profile-large-avatar {
          display: grid;
          place-items: center;

          border-radius: 50%;

          background: linear-gradient(
            135deg,
            #f3d9a9,
            #c99a55
          );

          color: #382012;
          font-weight: 700;
        }

        .header-avatar {
          width: 37px;
          height: 37px;
          font-size: 15px;
        }

        .header-profile-text {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }

        .header-profile-text strong {
          font-size: 12px;
          font-weight: 700;
        }

        .header-profile-text small {
          font-size: 10px;
          color: var(--text-muted, #9b8b79);
        }

        .chevron-rotate {
          transform: rotate(180deg);
        }

        /* POPOVER */

        .header-popover {
          position: absolute;
          top: calc(100% + 14px);
          right: 0;

          width: 285px;
          padding: 15px;

          background: var(--surface, #fffdf9);
          color: var(--text, #382012);

          border: 1px solid var(--border, #eadfce);
          border-radius: 14px;

          box-shadow: 0 12px 35px rgba(48, 29, 15, .15);

          animation: headerDrop .2s ease;
          z-index: 200;
        }

        @keyframes headerDrop {
          from {
            opacity: 0;
            transform: translateY(-7px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .popover-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;

          font-size: 14px;
          color: var(--text-h, #382012);
        }

        /* NOTIFICATION EMPTY */

        .notification-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 8px;

          padding: 23px 5px 12px;

          color: #a77a3d;
        }

        .notification-icon {
          width: 48px;
          height: 48px;

          display: grid;
          place-items: center;

          border-radius: 50%;
          background: rgba(217, 180, 116, .18);
        }

        .notification-empty strong {
          color: var(--text-h, #382012);
          font-size: 13px;
        }

        .notification-empty p {
          color: var(--text-muted, #9b8b79);
          font-size: 11px;
          margin: 0;
          line-height: 1.5;
        }

        /* PROFILE POPOVER */

        .profile-popover-top {
          display: flex;
          align-items: center;
          gap: 12px;

          padding-bottom: 15px;
          border-bottom: 1px solid var(--border, #eadfce);
        }

        .profile-large-avatar {
          width: 43px;
          height: 43px;
          font-size: 17px;
          flex-shrink: 0;
        }

        .profile-popover-top div {
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .profile-popover-top strong {
          font-size: 13px;
          color: var(--text-h, #382012);
        }

        .profile-popover-top small {
          font-size: 10px;
          color: var(--text-muted, #9b8b79);
          overflow-wrap: anywhere;
        }

        .profile-role {
          display: flex;
          align-items: center;
          gap: 9px;

          padding: 14px 2px;

          font-size: 12px;
          color: var(--text-muted, #9b8b79);
        }

        /* LOGOUT */

        .profile-logout {
          display: flex;
          align-items: center;
          gap: 9px;

          width: 100%;
          padding: 11px;

          border: 0;
          border-radius: 9px;

          background: rgba(190, 90, 70, .10);
          color: #c66b5c;

          font-size: 12px;
          cursor: pointer;
          transition: .2s;
        }

        .profile-logout:hover {
          background: rgba(190, 90, 70, .20);
        }

        /* RESPONSIVE */

        @media(max-width:850px) {
          .elora-admin-header {
            padding: 0 17px;
            gap: 13px;
          }

          .header-brand-content strong {
            font-size: 21px;
          }
        }

        @media(max-width:600px) {
          .elora-admin-header {
            height: 65px;
            padding: 0 11px;
            gap: 9px;
          }

          .header-left {
            gap: 9px;
          }

          .header-search {
            height: 37px;
            padding: 0 9px;
            gap: 6px;
          }

          .header-search input {
            font-size: 11px;
          }

          .header-actions {
            gap: 7px;
          }

          .header-profile-text,
          .header-profile-button > svg {
            display: none;
          }

          .header-avatar {
            width: 34px;
            height: 34px;
          }

          .header-icon-button,
          .header-theme-button {
            width: 34px;
            height: 34px;
          }

          .header-brand-mark {
            width: 33px;
            height: 33px;
          }

          .header-brand-content strong {
            font-size: 19px;
          }

          .header-brand-content small {
            font-size: 7px;
            letter-spacing: 1.3px;
          }
        }

        @media(max-width:380px) {
          .header-brand-content strong {
            font-size: 17px;
          }

          .header-brand-mark {
            width: 29px;
            height: 29px;
          }

          .header-left {
            gap: 6px;
          }

          .header-actions {
            gap: 5px;
          }

          .header-search {
            min-width: 65px;
          }
        }

      `}</style>
    </>
  );
}
