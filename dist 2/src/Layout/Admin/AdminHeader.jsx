import { useEffect, useRef, useState } from "react";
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
  CalendarDays
} from "lucide-react";
import { GetAdminDashboard } from "../../services/AdminService";

export default function AdminHeader({ onMenuClick }) {
  const navigate = useNavigate();
  const headerRef = useRef(null);

  const [search, setSearch] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [recentAlerts, setRecentAlerts] = useState([]);
  const [pendingCount, setPendingCount] = useState(0);

  const [theme, setTheme] = useState(
    () => localStorage.getItem("site-theme") || "light"
  );

  const [adminName, setAdminName] = useState(
    localStorage.getItem("name") || "Administrator"
  );

  const [adminEmail, setAdminEmail] = useState(
    localStorage.getItem("email") || ""
  );

  const displayName =
    adminName.trim().toLowerCase() === "admin"
      ? "Sumiti & Loveleen"
      : adminName;

  useEffect(() => {
    const updateProfile = () => {
      setAdminName(localStorage.getItem("name") || "Administrator");
      setAdminEmail(localStorage.getItem("email") || "");
    };

    const syncTheme = (event) => {
      const next =
        event?.detail || localStorage.getItem("site-theme") || "light";
      setTheme(next === "dark" ? "dark" : "light");
    };

    window.addEventListener("authChanged", updateProfile);
    window.addEventListener("storage", updateProfile);
    window.addEventListener("themeChanged", syncTheme);

    return () => {
      window.removeEventListener("authChanged", updateProfile);
      window.removeEventListener("storage", updateProfile);
      window.removeEventListener("themeChanged", syncTheme);
    };
  }, []);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (headerRef.current && !headerRef.current.contains(event.target)) {
        setProfileOpen(false);
        setNotificationOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  useEffect(() => {
    let active = true;
    const loadAlerts = async () => {
      try {
        const res = await GetAdminDashboard();
        if (!active || !res?.data?.success) return;
        const data = res.data.data || {};
        const recent = Array.isArray(data.recentAppointments)
          ? data.recentAppointments.slice(0, 4)
          : [];
        setRecentAlerts(recent);
        setPendingCount(Number(data?.appointments?.pending || 0));
      } catch {
        // Silent fail — empty state handled gracefully
      }
    };
    loadAlerts();
    return () => {
      active = false;
    };
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    localStorage.setItem("site-theme", nextTheme);
    document.documentElement.setAttribute("data-theme", nextTheme);
    setTheme(nextTheme);
    window.dispatchEvent(new CustomEvent("themeChanged", { detail: nextTheme }));
  };

  const initial = displayName.trim().charAt(0).toUpperCase() || "A";

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = search.trim().toLowerCase();
    if (!q) return;
    const routes = [
      { keys: ["service", "facial", "hair", "bridal", "makeup"], to: "/admin/services" },
      { keys: ["course", "academy", "training"], to: "/admin/courses" },
      { keys: ["categor", "tag"], to: "/admin/categories" },
      { keys: ["appoint", "booking", "schedule"], to: "/admin/appointments" },
      { keys: ["beautician", "instructor", "trainer", "staff"], to: "/admin/beauticians" },
      { keys: ["student", "enroll"], to: "/admin/students" },
      { keys: ["user", "customer", "client"], to: "/admin/users" },
      { keys: ["pay", "bill", "fee", "revenue"], to: "/admin/payments" },
      { keys: ["profile", "account", "password"], to: "/admin/profile" },
    ];
    const match = routes.find((r) => r.keys.some((k) => q.includes(k)));
    navigate(match ? match.to : "/admin/appointments");
  };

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
      <header className="elora-header" ref={headerRef}>
        <div className="header-left">
          <button
            type="button"
            className="header-menu-button"
            onClick={onMenuClick}
            aria-label="Toggle sidebar"
          >
            <Menu size={20} />
          </button>

          <form className="header-search" onSubmit={handleSearchSubmit}>
            <Search size={16} className="search-icon" />
            <input
              type="text"
              placeholder="Search here... (courses, students, services)"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                type="button"
                className="clear-search-btn"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </form>
        </div>

        <div className="header-actions">
          {/* Animated Theme Toggle synced with User Panel */}
          <button
            type="button"
            className="header-theme-toggle"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            title={`Switch to ${theme === "light" ? "Dark" : "Light"} Theme`}
          >
            <span className="theme-toggle-track">
              <Sun
                size={15}
                className={`theme-icon sun ${theme === "light" ? "visible" : ""}`}
              />
              <Moon
                size={15}
                className={`theme-icon moon ${theme === "dark" ? "visible" : ""}`}
              />
            </span>
          </button>

          {/* Notifications Popover */}
          <div className="header-popover-wrap">
            <button
              type="button"
              className={`header-icon-button ${notificationOpen ? "selected" : ""}`}
              onClick={() => {
                setNotificationOpen(!notificationOpen);
                setProfileOpen(false);
              }}
              aria-label="Notifications"
            >
              <Bell size={18} />
              {(pendingCount > 0 || recentAlerts.length > 0) && (
                <span className="notif-count-badge">
                  {pendingCount > 0 ? pendingCount : recentAlerts.length}
                </span>
              )}
            </button>

            {notificationOpen && (
              <div className="header-popover notification-popover">
                <div className="popover-heading">
                  <strong>Recent Activity</strong>
                  <button
                    type="button"
                    onClick={() => setNotificationOpen(false)}
                    aria-label="Close notifications"
                  >
                    <X size={15} />
                  </button>
                </div>

                {recentAlerts.length > 0 ? (
                  <div className="notification-list">
                    {recentAlerts.map((item, idx) => (
                      <button
                        key={item._id || idx}
                        type="button"
                        className="notif-item"
                        onClick={() => {
                          setNotificationOpen(false);
                          navigate("/admin/appointments");
                        }}
                      >
                        <span className="notif-item-icon">
                          <CalendarDays size={15} />
                        </span>
                        <span className="notif-item-body">
                          <strong>
                            {item.userId?.name || item.customerName || "Client Booking"}
                          </strong>
                          <small>
                            {item.serviceId?.serviceName || "Salon Service"} ·{" "}
                            <span className="notif-status">{item.status || "Pending"}</span>
                          </small>
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="notification-empty">
                    <Bell size={24} />
                    <strong>All caught up</strong>
                    <p>New bookings & activity will appear here.</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Profile Dropdown */}
          <div className="header-popover-wrap">
            <button
              type="button"
              className={`header-profile-button ${profileOpen ? "selected" : ""}`}
              onClick={() => {
                setProfileOpen(!profileOpen);
                setNotificationOpen(false);
              }}
            >
              <span className="header-avatar">{initial}</span>

              <span className="header-profile-text">
                <small>Welcome Back,</small>
                <strong>{displayName}</strong>
              </span>

              <ChevronDown
                size={15}
                className={`chevron-icon ${profileOpen ? "rotated" : ""}`}
              />
            </button>

            {profileOpen && (
              <div className="header-popover profile-popover">
                <div className="profile-meta">
                  <strong>{displayName}</strong>
                  {adminEmail && <small>{adminEmail}</small>}
                </div>

                <button
                  type="button"
                  className="popover-link"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate("/admin/profile");
                  }}
                >
                  <UserRound size={15} />
                  <span>My Profile</span>
                </button>

                <button
                  type="button"
                  className="popover-link danger"
                  onClick={handleLogout}
                >
                  <LogOut size={15} />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <style>{`
        .elora-header {
          height: 74px;
          padding: 0 26px;
          background: var(--adm-header-bg);
          backdrop-filter: blur(12px);
          border-bottom: 1px solid var(--adm-header-border);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
          position: sticky;
          top: 0;
          z-index: 1000;
          transition: background 0.35s ease, border-color 0.35s ease;
        }

        .header-left {
          display: flex;
          align-items: center;
          gap: 14px;
          flex: 1;
          min-width: 0;
        }

        .header-menu-button {
          width: 40px;
          height: 40px;
          border-radius: 11px;
          border: 1px solid var(--adm-border);
          background: var(--adm-surface-alt);
          color: var(--adm-text-strong);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          flex-shrink: 0;
          transition: all 0.25s ease;
        }

        .header-menu-button:hover {
          border-color: var(--elora-gold);
          background: rgba(201, 149, 78, 0.16);
          color: var(--elora-gold);
          transform: translateY(-1px);
        }

        .header-search {
          flex: 1;
          max-width: 440px;
          height: 42px;
          padding: 0 14px;
          border-radius: 999px;
          border: 1px solid var(--adm-border);
          background: var(--adm-input-bg);
          display: flex;
          align-items: center;
          gap: 10px;
          transition: border-color 0.25s ease, box-shadow 0.25s ease;
        }

        .header-search:focus-within {
          border-color: var(--elora-gold);
          box-shadow: 0 0 0 3px rgba(201, 149, 78, 0.18);
        }

        .header-search .search-icon {
          color: var(--elora-gold);
          flex-shrink: 0;
        }

        .header-search input {
          border: none;
          outline: none;
          background: transparent !important;
          color: var(--adm-text-strong) !important;
          font-size: 13.5px;
          width: 100%;
          min-width: 0;
        }

        .header-search input::placeholder {
          color: var(--adm-muted);
        }

        .clear-search-btn {
          border: none;
          background: transparent;
          color: var(--adm-muted);
          cursor: pointer;
          padding: 2px;
          display: inline-flex;
        }

        .header-actions {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-shrink: 0;
        }

        /* Theme Toggle */
        .header-theme-toggle {
          width: 42px;
          height: 42px;
          border-radius: 12px;
          border: 1px solid var(--adm-border);
          background: var(--adm-surface-alt);
          color: var(--elora-gold);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.3s ease;
          position: relative;
        }

        .header-theme-toggle:hover {
          border-color: var(--elora-gold);
          box-shadow: 0 4px 14px rgba(201, 149, 78, 0.25);
          transform: translateY(-1px);
        }

        .theme-toggle-track {
          position: relative;
          width: 18px;
          height: 18px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }

        .theme-icon {
          position: absolute;
          transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.28s ease;
          opacity: 0;
          transform: rotate(-45deg) scale(0.6);
        }

        .theme-icon.visible {
          opacity: 1;
          transform: rotate(0deg) scale(1);
        }

        .header-popover-wrap {
          position: relative;
        }

        .header-icon-button {
          width: 42px;
          height: 42px;
          border-radius: 12px;
          border: 1px solid var(--adm-border);
          background: var(--adm-surface-alt);
          color: var(--adm-text-strong);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          position: relative;
          transition: all 0.25s ease;
        }

        .header-icon-button:hover,
        .header-icon-button.selected {
          border-color: var(--elora-gold);
          color: var(--elora-gold);
        }

        .notif-count-badge {
          position: absolute;
          top: -4px;
          right: -4px;
          min-width: 18px;
          height: 18px;
          padding: 0 4px;
          border-radius: 999px;
          background: linear-gradient(135deg, #D9534F, #B52B27);
          color: #FFF;
          font-size: 10.5px;
          font-weight: 700;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: 1.5px solid var(--adm-surface);
        }

        .header-profile-button {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 5px 12px 5px 6px;
          border-radius: 999px;
          border: 1px solid var(--adm-border);
          background: var(--adm-surface-alt);
          color: var(--adm-text-strong);
          cursor: pointer;
          transition: all 0.25s ease;
        }

        .header-profile-button:hover,
        .header-profile-button.selected {
          border-color: var(--elora-gold);
          box-shadow: 0 4px 14px rgba(201, 149, 78, 0.2);
        }

        .header-avatar {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          background: linear-gradient(135deg, #F0CB8B 0%, #C9954E 100%);
          color: #261409;
          font-weight: 700;
          font-size: 14px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: 1.5px solid rgba(255, 244, 214, 0.7);
        }

        .header-profile-text {
          display: flex;
          flex-direction: column;
          text-align: left;
          line-height: 1.15;
        }

        .header-profile-text small {
          font-size: 10.5px;
          color: var(--adm-muted);
        }

        .header-profile-text strong {
          font-size: 13px;
          color: var(--adm-text-strong);
          max-width: 140px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .chevron-icon {
          color: var(--adm-muted);
          transition: transform 0.25s ease;
        }

        .chevron-icon.rotated {
          transform: rotate(180deg);
        }

        .header-popover {
          position: absolute;
          top: calc(100% + 10px);
          right: 0;
          width: 300px;
          border-radius: 16px;
          background: var(--adm-surface);
          border: 1px solid var(--adm-border-strong);
          box-shadow: var(--adm-shadow-hover);
          padding: 14px;
          z-index: 1500;
          animation: admFadeUp 0.2s ease both;
        }

        .profile-popover {
          width: 225px;
        }

        .popover-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-bottom: 10px;
          margin-bottom: 10px;
          border-bottom: 1px solid var(--adm-border);
          color: var(--adm-text-strong);
          font-size: 13.5px;
        }

        .popover-heading button {
          border: none;
          background: transparent;
          color: var(--adm-muted);
          cursor: pointer;
          display: inline-flex;
        }

        .notification-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
          max-height: 260px;
          overflow-y: auto;
        }

        .notif-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 9px 10px;
          border-radius: 11px;
          border: 1px solid var(--adm-border);
          background: var(--adm-surface-alt);
          color: var(--adm-text);
          text-align: left;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .notif-item:hover {
          border-color: var(--elora-gold);
          transform: translateX(2px);
        }

        .notif-item-icon {
          width: 32px;
          height: 32px;
          border-radius: 9px;
          background: rgba(201, 149, 78, 0.16);
          color: var(--elora-gold);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .notif-item-body {
          display: flex;
          flex-direction: column;
          min-width: 0;
        }

        .notif-item-body strong {
          font-size: 12.8px;
          color: var(--adm-text-strong);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .notif-item-body small {
          font-size: 11.5px;
          color: var(--adm-muted);
        }

        .notif-status {
          color: var(--elora-gold);
          font-weight: 600;
        }

        .notification-empty {
          padding: 18px 10px;
          text-align: center;
          color: var(--adm-muted);
        }

        .notification-empty strong {
          display: block;
          margin-top: 8px;
          font-size: 13.5px;
          color: var(--adm-text-strong);
        }

        .notification-empty p {
          margin: 4px 0 0;
          font-size: 12px;
        }

        .profile-meta {
          padding-bottom: 10px;
          margin-bottom: 8px;
          border-bottom: 1px solid var(--adm-border);
          display: flex;
          flex-direction: column;
        }

        .profile-meta strong {
          font-size: 14px;
          color: var(--adm-text-strong);
        }

        .profile-meta small {
          font-size: 11.5px;
          color: var(--adm-muted);
          word-break: break-all;
        }

        .popover-link {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 9px 10px;
          border-radius: 10px;
          border: none;
          background: transparent;
          color: var(--adm-text-strong);
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          transition: background 0.2s ease, color 0.2s ease;
        }

        .popover-link:hover {
          background: rgba(201, 149, 78, 0.14);
          color: var(--elora-gold);
        }

        .popover-link.danger {
          color: #D9605A;
        }

        .popover-link.danger:hover {
          background: rgba(217, 96, 90, 0.12);
          color: #FF857E;
        }

        @media (max-width: 768px) {
          .elora-header {
            padding: 0 14px;
            height: 66px;
          }

          .header-profile-text,
          .chevron-icon {
            display: none;
          }

          .header-profile-button {
            padding: 4px;
          }

          .header-search {
            max-width: none;
          }

          .notification-popover {
            width: min(300px, calc(100vw - 24px));
            right: -46px;
          }
        }
      `}</style>
    </>
  );
}
