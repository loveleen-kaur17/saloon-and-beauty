import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Menu,
  Search,
  Bell,
  Sun,
  Moon,
  ChevronDown,
  UserRound,
  LogOut,
  X,
  CalendarDays
} from "lucide-react";
import {
  getBeauticianProfile,
  getMyAppointments
} from "../../services/BeauticianService";

export default function BeauticianHeader({ onMenuClick, setSidebarOpen }) {
  const navigate = useNavigate();
  const headerRef = useRef(null);

  const [name, setName] = useState(
    localStorage.getItem("name") || "Beautician"
  );
  const [email, setEmail] = useState(localStorage.getItem("email") || "");
  const [profileImage, setProfileImage] = useState("");
  const [specialization, setSpecialization] = useState("Beautician");

  const [search, setSearch] = useState("");
  const [theme, setTheme] = useState(
    () => localStorage.getItem("site-theme") || "light"
  );
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [recentAppointments, setRecentAppointments] = useState([]);

  useEffect(() => {
    const syncName = () => {
      setName(localStorage.getItem("name") || "Beautician");
      setEmail(localStorage.getItem("email") || "");
    };

    const syncTheme = (event) => {
      const next =
        event?.detail || localStorage.getItem("site-theme") || "light";
      setTheme(next === "dark" ? "dark" : "light");
    };

    window.addEventListener("authChanged", syncName);
    window.addEventListener("storage", syncName);
    window.addEventListener("themeChanged", syncTheme);

    return () => {
      window.removeEventListener("authChanged", syncName);
      window.removeEventListener("storage", syncName);
      window.removeEventListener("themeChanged", syncTheme);
    };
  }, []);

  useEffect(() => {
    const onOutsideClick = (event) => {
      if (headerRef.current && !headerRef.current.contains(event.target)) {
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutsideClick);
    return () => document.removeEventListener("mousedown", onOutsideClick);
  }, []);

  useEffect(() => {
    let active = true;
    const loadHeaderInfo = async () => {
      try {
        const [profRes, aptRes] = await Promise.allSettled([
          getBeauticianProfile(),
          getMyAppointments({ startPoint: 0, limit: 5 })
        ]);

        if (!active) return;

        if (profRes.status === "fulfilled" && profRes.value?.data?.success) {
          const user = profRes.value.data.data || {};
          if (user.name) setName(user.name);
          if (user.email) setEmail(user.email);
          if (user.profileImage) setProfileImage(user.profileImage);
          if (user.specialization) setSpecialization(user.specialization);
        }

        if (aptRes.status === "fulfilled" && aptRes.value?.data?.success) {
          setRecentAppointments(aptRes.value.data.data || []);
        }
      } catch {
        // Silent fail — localStorage fallbacks remain intact
      }
    };

    loadHeaderInfo();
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

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = search.trim().toLowerCase();
    if (!q) return;
    const routes = [
      { keys: ["appoint", "booking"], to: "/beautician/appointments" },
      { keys: ["sched", "today", "time"], to: "/beautician/schedule" },
      { keys: ["client", "customer", "guest"], to: "/beautician/clients" },
      { keys: ["earn", "pay", "income", "salary"], to: "/beautician/earnings" },
      { keys: ["prof", "password", "account"], to: "/beautician/profile" }
    ];
    const match = routes.find((r) => r.keys.some((k) => q.includes(k)));
    navigate(match ? match.to : "/beautician/appointments");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("email");
    localStorage.removeItem("name");
    localStorage.removeItem("userType");
    window.dispatchEvent(new Event("authChanged"));
    navigate("/login");
  };

  const pendingAlerts = recentAppointments.filter(
    (a) => (a.status || "").toLowerCase() === "pending"
  );

  return (
    <>
      <header className="beautician-header" ref={headerRef}>
        <div className="beautician-header-left">
          <button
            type="button"
            className="beautician-menu-btn"
            onClick={() => (onMenuClick ? onMenuClick() : setSidebarOpen?.(true))}
            aria-label="Toggle sidebar navigation"
          >
            <Menu size={20} />
          </button>

          <form className="bp-search-form" onSubmit={handleSearchSubmit}>
            <Search size={16} className="bp-search-icon" />
            <input
              type="text"
              placeholder="Search here... (appointments, schedule, clients)"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                type="button"
                className="bp-clear-search"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </form>
        </div>

        <div className="bp-header-actions">
          {/* Dark / Light Theme Toggle matching User Panel */}
          <button
            type="button"
            className="bp-theme-toggle"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            title={`Switch to ${theme === "light" ? "Dark" : "Light"} Mode`}
          >
            <span className="bp-toggle-icons">
              <Sun
                size={16}
                className={`bp-mode-icon ${theme === "light" ? "visible" : ""}`}
              />
              <Moon
                size={16}
                className={`bp-mode-icon ${theme === "dark" ? "visible" : ""}`}
              />
            </span>
          </button>

          {/* Notifications */}
          <div className="bp-popover-wrap">
            <button
              type="button"
              className={`bp-icon-btn ${notifOpen ? "active" : ""}`}
              onClick={() => {
                setNotifOpen(!notifOpen);
                setProfileOpen(false);
              }}
              aria-label="Notifications"
            >
              <Bell size={18} />
              {pendingAlerts.length > 0 && (
                <span className="bp-notif-badge">{pendingAlerts.length}</span>
              )}
            </button>

            {notifOpen && (
              <div className="bp-popover bp-notif-popover">
                <div className="bp-popover-head">
                  <strong>Appointments Activity</strong>
                  <button
                    type="button"
                    onClick={() => setNotifOpen(false)}
                    aria-label="Close notifications"
                  >
                    <X size={15} />
                  </button>
                </div>

                {recentAppointments.length > 0 ? (
                  <div className="bp-notif-list">
                    {recentAppointments.slice(0, 4).map((apt, idx) => (
                      <button
                        key={apt._id || idx}
                        type="button"
                        className="bp-notif-item"
                        onClick={() => {
                          setNotifOpen(false);
                          navigate("/beautician/appointments");
                        }}
                      >
                        <span className="bp-notif-icon">
                          <CalendarDays size={15} />
                        </span>
                        <span className="bp-notif-copy">
                          <strong>{apt.userId?.name || apt.name || "Client"}</strong>
                          <small>
                            {apt.serviceId?.serviceName || apt.serviceName || "Service"} ·{" "}
                            <span className="bp-notif-status">
                              {apt.status || "Pending"}
                            </span>
                          </small>
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="bp-notif-empty">
                    No recent appointment alerts.
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Logged-in Beautician Profile Dropdown */}
          <div className="bp-popover-wrap">
            <button
              type="button"
              className={`bp-profile-btn ${profileOpen ? "active" : ""}`}
              onClick={() => {
                setProfileOpen(!profileOpen);
                setNotifOpen(false);
              }}
            >
              {profileImage ? (
                <img
                  src={profileImage}
                  alt={name}
                  className="bp-avatar-img"
                />
              ) : (
                <span className="beautician-avatar">
                  {name.charAt(0).toUpperCase()}
                </span>
              )}

              <span className="bp-user-meta">
                <strong>{name}</strong>
                <small>{specialization || "Beautician"}</small>
              </span>

              <ChevronDown
                size={15}
                className={`bp-chevron ${profileOpen ? "rotated" : ""}`}
              />
            </button>

            {profileOpen && (
              <div className="bp-popover bp-profile-popover">
                <div className="bp-profile-meta">
                  <strong>{name}</strong>
                  {email && <small>{email}</small>}
                </div>

                <button
                  type="button"
                  className="bp-popover-link"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate("/beautician/profile");
                  }}
                >
                  <UserRound size={15} />
                  <span>My Profile</span>
                </button>

                <button
                  type="button"
                  className="bp-popover-link danger"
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
        .beautician-header {
          height: 74px;
          background: var(--bp-header-bg);
          backdrop-filter: blur(12px);
          border-bottom: 1px solid var(--bp-header-border);
          padding: 0 26px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          position: sticky;
          top: 0;
          z-index: 1000;
          transition: background 0.35s ease, border-color 0.35s ease;
        }

        .beautician-header-left {
          display: flex;
          align-items: center;
          gap: 14px;
          flex: 1;
          min-width: 0;
        }

        .beautician-menu-btn {
          width: 40px;
          height: 40px;
          border-radius: 11px;
          border: 1px solid var(--bp-border);
          background: var(--bp-surface-alt);
          color: var(--bp-text-strong);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          flex-shrink: 0;
          transition: all 0.25s ease;
        }

        .beautician-menu-btn:hover {
          border-color: var(--bp-gold);
          color: var(--bp-gold);
        }

        .bp-search-form {
          flex: 1;
          max-width: 430px;
          height: 42px;
          padding: 0 14px;
          border-radius: 999px;
          border: 1px solid var(--bp-border);
          background: var(--bp-input-bg);
          display: flex;
          align-items: center;
          gap: 9px;
          transition: border-color 0.25s ease, box-shadow 0.25s ease;
        }

        .bp-search-form:focus-within {
          border-color: var(--bp-gold);
          box-shadow: 0 0 0 3px rgba(201, 149, 78, 0.18);
        }

        .bp-search-icon {
          color: var(--bp-gold);
          flex-shrink: 0;
        }

        .bp-search-form input {
          border: none !important;
          outline: none !important;
          background: transparent !important;
          color: var(--bp-text-strong) !important;
          font-size: 13.5px;
          width: 100%;
          min-width: 0;
        }

        .bp-clear-search {
          border: none;
          background: transparent;
          color: var(--bp-muted);
          cursor: pointer;
          display: inline-flex;
        }

        .bp-header-actions {
          display: flex;
          align-items: center;
          gap: 11px;
          flex-shrink: 0;
        }

        .bp-theme-toggle,
        .bp-icon-btn {
          width: 42px;
          height: 42px;
          border-radius: 12px;
          border: 1px solid var(--bp-border);
          background: var(--bp-surface-alt);
          color: var(--bp-gold);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          position: relative;
          transition: all 0.25s ease;
        }

        .bp-icon-btn {
          color: var(--bp-text-strong);
        }

        .bp-theme-toggle:hover,
        .bp-icon-btn:hover,
        .bp-icon-btn.active {
          border-color: var(--bp-gold);
          color: var(--bp-gold);
          transform: translateY(-1px);
        }

        .bp-toggle-icons {
          position: relative;
          width: 18px;
          height: 18px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }

        .bp-mode-icon {
          position: absolute;
          opacity: 0;
          transform: rotate(-45deg) scale(0.6);
          transition: transform 0.35s ease, opacity 0.25s ease;
        }

        .bp-mode-icon.visible {
          opacity: 1;
          transform: rotate(0deg) scale(1);
        }

        .bp-notif-badge {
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
          border: 1.5px solid var(--bp-surface);
        }

        .bp-popover-wrap {
          position: relative;
        }

        .bp-profile-btn {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 5px 12px 5px 6px;
          border-radius: 999px;
          border: 1px solid var(--bp-border);
          background: var(--bp-surface-alt);
          color: var(--bp-text-strong);
          cursor: pointer;
          transition: all 0.25s ease;
        }

        .bp-profile-btn:hover,
        .bp-profile-btn.active {
          border-color: var(--bp-gold);
          box-shadow: 0 4px 14px rgba(201, 149, 78, 0.2);
        }

        .bp-avatar-img,
        .beautician-avatar {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          object-fit: cover;
          border: 1.5px solid var(--bp-gold);
          flex-shrink: 0;
        }

        .beautician-avatar {
          display: grid;
          place-items: center;
          background: linear-gradient(135deg, #F0CB8B, #C9954E);
          color: #241106;
          font-weight: 700;
        }

        .bp-user-meta {
          display: flex;
          flex-direction: column;
          text-align: left;
          line-height: 1.15;
        }

        .bp-user-meta strong {
          font-size: 13px;
          color: var(--bp-text-strong);
          max-width: 135px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .bp-user-meta small {
          font-size: 11px;
          color: var(--bp-muted);
        }

        .bp-chevron {
          color: var(--bp-muted);
          transition: transform 0.25s ease;
        }

        .bp-chevron.rotated {
          transform: rotate(180deg);
        }

        .bp-popover {
          position: absolute;
          top: calc(100% + 10px);
          right: 0;
          width: 295px;
          border-radius: 16px;
          background: var(--bp-surface);
          border: 1px solid var(--bp-border-strong);
          box-shadow: var(--bp-shadow-hover);
          padding: 14px;
          z-index: 1500;
          animation: bpFadeUp 0.2s ease both;
        }

        .bp-profile-popover {
          width: 220px;
        }

        .bp-popover-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-bottom: 9px;
          margin-bottom: 9px;
          border-bottom: 1px solid var(--bp-border);
          color: var(--bp-text-strong);
          font-size: 13.5px;
        }

        .bp-popover-head button {
          border: none;
          background: transparent;
          color: var(--bp-muted);
          cursor: pointer;
        }

        .bp-notif-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .bp-notif-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 9px 10px;
          border-radius: 10px;
          border: 1px solid var(--bp-border);
          background: var(--bp-surface-alt);
          color: var(--bp-text);
          text-align: left;
          cursor: pointer;
          transition: border-color 0.2s ease;
        }

        .bp-notif-item:hover {
          border-color: var(--bp-gold);
        }

        .bp-notif-icon {
          width: 30px;
          height: 30px;
          border-radius: 8px;
          background: rgba(201, 149, 78, 0.16);
          color: var(--bp-gold);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .bp-notif-copy {
          display: flex;
          flex-direction: column;
          min-width: 0;
        }

        .bp-notif-copy strong {
          font-size: 12.8px;
          color: var(--bp-text-strong);
        }

        .bp-notif-copy small {
          font-size: 11.5px;
          color: var(--bp-muted);
        }

        .bp-notif-status {
          color: var(--bp-gold);
          font-weight: 600;
        }

        .bp-notif-empty {
          padding: 16px 8px;
          text-align: center;
          color: var(--bp-muted);
          font-size: 13px;
        }

        .bp-profile-meta {
          padding-bottom: 9px;
          margin-bottom: 8px;
          border-bottom: 1px solid var(--bp-border);
          display: flex;
          flex-direction: column;
        }

        .bp-profile-meta strong {
          font-size: 14px;
          color: var(--bp-text-strong);
        }

        .bp-profile-meta small {
          font-size: 11.5px;
          color: var(--bp-muted);
          word-break: break-all;
        }

        .bp-popover-link {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 9px 10px;
          border-radius: 10px;
          border: none;
          background: transparent;
          color: var(--bp-text-strong);
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          transition: background 0.2s ease, color 0.2s ease;
        }

        .bp-popover-link:hover {
          background: rgba(201, 149, 78, 0.14);
          color: var(--bp-gold);
        }

        .bp-popover-link.danger {
          color: #D9605A;
        }

        @media (max-width: 768px) {
          .beautician-header {
            padding: 0 14px;
            height: 66px;
          }
          .bp-user-meta,
          .bp-chevron {
            display: none;
          }
          .bp-profile-btn {
            padding: 4px;
          }
          .bp-notif-popover {
            width: min(295px, calc(100vw - 24px));
            right: -46px;
          }
        }
      `}</style>
    </>
  );
}
