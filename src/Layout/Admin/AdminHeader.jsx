
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Menu,
  Search,
  Bell,
  ChevronDown,
  LogOut,
  X,
  UserRound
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

  const displayName =
    adminName.trim().toLowerCase() === "admin"
      ? "Sumiti & Loveleen"
      : adminName;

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
      { keys: ["student"], to: "/admin/students" },
      { keys: ["user", "customer", "client"], to: "/admin/users" },
      { keys: ["pay", "bill", "fee", "revenue"], to: "/admin/payments" },
      { keys: ["enquir", "message", "contact"], to: "/admin/enquiries" },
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
      <header className="elora-header">
        <div className="header-left">
          <button
            type="button"
            className="header-menu-button"
            onClick={onMenuClick}
            aria-label="Toggle sidebar"
          >
            <Menu size={21} />
          </button>

          <div className="header-brand">
            <span className="header-brand-mark">E</span>
            <span>elora<span className="header-brand-dot">.</span></span>
          </div>
        </div>

        <form className="header-search" onSubmit={handleSearchSubmit}>
          <Search size={17} />
          <input
            type="text"
            placeholder="Jump to services, courses, users..."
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
        </form>

        <div className="header-actions">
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
                  <Bell size={25} />
                  <strong>No notification data</strong>
                  <p>Notifications will appear here when connected to the backend.</p>
                </div>
              </div>
            )}
          </div>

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
                <strong>{displayName}</strong>
                <small>Elora Executive</small>
              </span>

              <ChevronDown
                size={16}
                className={profileOpen ? "chevron-rotate" : ""}
              />
            </button>

            {profileOpen && (
              <div className="header-popover profile-popover">
                <div className="profile-popover-top">
                  <span className="profile-large-avatar">{initial}</span>
                  <div>
                    <strong>{displayName}</strong>
                    <small>{adminEmail || "Admin account"}</small>
                  </div>
                </div>

                <button
                  type="button"
                  className="profile-role"
                  style={{ width: "100%", border: 0, background: "transparent", cursor: "pointer", textAlign: "left" }}
                  onClick={() => {
                    setProfileOpen(false);
                    navigate("/admin/profile");
                  }}
                >
                  <UserRound size={15} />
                  My Profile & Settings
                </button>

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
        .elora-header {
          height: 76px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          gap: 24px;
          padding: 0 28px;
          background: #211d19;
          border-bottom: 1px solid rgba(255,255,255,.07);
          position: relative;
          z-index: 100;
        }

        .header-left,
        .header-actions {
          display: flex;
          align-items: center;
        }

        .header-left { gap: 17px; flex-shrink: 0; }
        .header-actions { gap: 17px; flex-shrink: 0; }

        .header-menu-button {
          width: 38px;
          height: 38px;
          display: grid;
          place-items: center;
          border: 1px solid rgba(255,255,255,.12);
          border-radius: 10px;
          background: rgba(255,255,255,.05);
          color: #eee5d8;
          cursor: pointer;
          transition: .25s;
        }

        .header-menu-button:hover {
          background: #c6a36d;
          color: #211d19;
        }

        .header-brand {
          display: flex;
          align-items: center;
          gap: 9px;
          color: #f8f1e7;
          font-family: Georgia, serif;
          font-size: 24px;
          font-weight: 600;
        }

        .header-brand-mark {
          width: 32px;
          height: 32px;
          display: grid;
          place-items: center;
          border-radius: 9px;
          background: #c6a36d;
          color: #211d19;
        }

        .header-brand-dot { color: #c6a36d; }

        .header-search {
          display: flex;
          align-items: center;
          gap: 10px;
          width: min(430px, 100%);
          height: 42px;
          margin: 0 auto;
          padding: 0 13px;
          border: 1px solid rgba(255,255,255,.12);
          border-radius: 10px;
          background: rgba(255,255,255,.055);
          color: #c6a36d;
        }

        .header-search input {
          flex: 1;
          min-width: 0;
          border: 0;
          outline: 0;
          background: transparent;
          color: #fff;
          font-size: 12px;
        }

        .header-search input::placeholder { color: #988e82; }

        .header-search button,
        .popover-heading button {
          border: 0;
          background: transparent;
          color: inherit;
          cursor: pointer;
          display: grid;
          place-items: center;
        }

        .header-popover-wrap { position: relative; }

        .header-icon-button {
          position: relative;
          width: 39px;
          height: 39px;
          display: grid;
          place-items: center;
          border: 1px solid rgba(255,255,255,.12);
          border-radius: 10px;
          background: rgba(255,255,255,.05);
          color: #e8ddce;
          cursor: pointer;
          transition: .25s;
        }

        .header-icon-button:hover,
        .header-icon-button.selected {
          color: #d6b47b;
          background: rgba(198,163,109,.13);
        }

        .header-profile-button {
          display: flex;
          align-items: center;
          gap: 10px;
          border: 0;
          background: transparent;
          color: #eee5d8;
          cursor: pointer;
          text-align: left;
        }

        .header-avatar,
        .profile-large-avatar {
          display: grid;
          place-items: center;
          border-radius: 50%;
          background: #c6a36d;
          color: #211d19;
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

        .header-profile-text strong { font-size: 12px; }
        .header-profile-text small { font-size: 10px; color: #a99e90; }

        .chevron-rotate { transform: rotate(180deg); }

        .header-popover {
          position: absolute;
          top: calc(100% + 14px);
          right: 0;
          width: 285px;
          padding: 15px;
          background: #fff;
          color: #29251f;
          border: 1px solid #eee9e1;
          border-radius: 14px;
          box-shadow: 0 16px 40px rgba(0,0,0,.18);
          animation: headerDrop .2s ease;
          z-index: 200;
        }

        @keyframes headerDrop {
          from { opacity: 0; transform: translateY(-7px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .popover-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 14px;
        }

        .notification-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 8px;
          padding: 23px 5px 12px;
          color: #a17f50;
        }

        .notification-empty strong { color: #39332c; font-size: 13px; }
        .notification-empty p { color: #91877d; font-size: 11px; margin: 0; line-height: 1.5; }

        .profile-popover-top {
          display: flex;
          align-items: center;
          gap: 12px;
          padding-bottom: 15px;
          border-bottom: 1px solid #eee9e1;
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
          color: #302920;
        }

        .profile-popover-top small {
          font-size: 10px;
          color: #8d8174;
          overflow-wrap: anywhere;
        }

        .profile-role {
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 14px 2px;
          font-size: 12px;
          color: #746758;
        }

        .profile-logout {
          display: flex;
          align-items: center;
          gap: 9px;
          width: 100%;
          padding: 11px;
          border: 0;
          border-radius: 9px;
          background: #f8efea;
          color: #9b5749;
          font-size: 12px;
          cursor: pointer;
          transition: .2s;
        }

        .profile-logout:hover { background: #f0ded6; }

        @media(max-width:850px) {
          .elora-header { padding: 0 17px; gap: 13px; }
          .header-brand { font-size: 21px; }
        }

        @media(max-width:600px) {
          .elora-header { height: 65px; padding: 0 11px; gap: 9px; }
          .header-left { gap: 9px; }
          .header-search { height: 37px; padding: 0 9px; gap: 6px; }
          .header-search input { font-size: 11px; }
          .header-actions { gap: 8px; }
          .header-profile-text,
          .header-profile-button > svg { display: none; }
          .header-avatar { width: 34px; height: 34px; }
          .header-icon-button { width: 34px; height: 34px; }
        }

        @media(max-width:380px) {
          .header-brand { font-size: 18px; }
          .header-brand-mark { width: 28px; height: 28px; }
          .header-left { gap: 6px; }
          .header-actions { gap: 5px; }
        }
      `}</style>
    </>
  );
}
