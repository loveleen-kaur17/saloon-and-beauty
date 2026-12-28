import { NavLink, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  LayoutDashboard,
  CalendarCheck,
  Clock,
  Users,
  Wallet,
  UserRound,
  LogOut,
  Heart,
  X
} from "lucide-react";

export default function BeauticianSidebar({ setSidebarOpen, isCollapsed }) {
  const nav = useNavigate();

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("email");
    localStorage.removeItem("name");
    localStorage.removeItem("userType");

    window.dispatchEvent(new Event("authChanged"));
    toast.success("Logout successful");
    setSidebarOpen?.(false);
    nav("/login");
  };

  const closeSidebar = () => {
    setSidebarOpen?.(false);
  };

  const menuItems = [
    { to: "/beautician", label: "Dashboard", icon: LayoutDashboard, end: true },
    { to: "/beautician/appointments", label: "My Appointments", icon: CalendarCheck },
    { to: "/beautician/schedule", label: "My Schedule", icon: Clock },
    { to: "/beautician/clients", label: "My Clients", icon: Users },
    { to: "/beautician/earnings", label: "My Earnings", icon: Wallet },
    { to: "/beautician/profile", label: "My Profile", icon: UserRound }
  ];

  return (
    <div className={`bp-sidebar ${isCollapsed ? "collapsed" : ""}`}>
      {/* Brand Block with Original Elora Logo */}
      <div className="bp-brand">
        <NavLink to="/beautician" className="bp-brand-link" onClick={closeSidebar}>
          <div className="bp-brand-logo-wrap">
            <img
              src="/images/Logo.png"
              alt="Elora Beauty Academy"
              className="bp-brand-logo-img"
            />
          </div>
          {!isCollapsed && (
            <div className="bp-brand-text">
              <span className="bp-brand-title bp-serif">ELORA</span>
              <span className="bp-brand-sub">BEAUTY ACADEMY</span>
            </div>
          )}
        </NavLink>

        <button
          type="button"
          className="bp-mobile-close"
          onClick={closeSidebar}
          aria-label="Close sidebar"
        >
          <X size={18} />
        </button>
      </div>

      {/* Nav Links */}
      <nav className="bp-nav" aria-label="Beautician Navigation">
        {menuItems.map((item) => {
          const IconComponent = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={closeSidebar}
              title={isCollapsed ? item.label : undefined}
              className={({ isActive }) => `bp-nav-link ${isActive ? "active" : ""}`}
            >
              <span className="bp-link-icon">
                <IconComponent size={18} strokeWidth={1.9} />
              </span>
              {!isCollapsed && <span className="bp-link-label">{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* Logout & Botanical Motif */}
      <div className="bp-sidebar-bottom">
        <button
          type="button"
          className="bp-nav-link bp-logout-btn"
          onClick={logout}
          title={isCollapsed ? "Logout" : undefined}
        >
          <span className="bp-link-icon">
            <LogOut size={18} strokeWidth={1.9} />
          </span>
          {!isCollapsed && <span className="bp-link-label">Logout</span>}
        </button>

        {!isCollapsed && (
          <div className="bp-sidebar-motif" aria-hidden="true">
            <svg className="bp-motif-svg" viewBox="0 0 200 68" fill="none">
              <path
                d="M10 60 C55 44, 106 36, 190 14"
                stroke="url(#bpGoldGrad)"
                strokeWidth="1.2"
                strokeLinecap="round"
                opacity="0.75"
              />
              <path
                d="M28 65 C84 52, 138 50, 184 28"
                stroke="url(#bpGoldGrad)"
                strokeWidth="0.9"
                strokeLinecap="round"
                opacity="0.45"
              />
              <path
                d="M150 18 C154 27, 160 31, 166 33 C159 35, 154 41, 150 47 C146 41, 141 35, 134 33 C140 31, 146 27, 150 18 Z"
                stroke="#C9954E"
                strokeWidth="1.1"
                fill="rgba(230,190,122,0.16)"
              />
              <defs>
                <linearGradient id="bpGoldGrad" x1="0" y1="0" x2="200" y2="0">
                  <stop offset="0%" stopColor="#9D692A" stopOpacity="0.1" />
                  <stop offset="50%" stopColor="#E6BE7A" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#C9954E" stopOpacity="0.25" />
                </linearGradient>
              </defs>
            </svg>
            <p className="bp-motto">
              Learn <span>•</span> Practice <span>•</span> Grow{" "}
              <Heart size={11} fill="#C9954E" color="#C9954E" />
            </p>
          </div>
        )}
      </div>

      <style>{`
        .bp-sidebar {
          height: 100%;
          width: 100%;
          display: flex;
          flex-direction: column;
          background: var(--bp-sidebar-bg);
          color: var(--bp-sidebar-text);
          position: relative;
          overflow: hidden;
          user-select: none;
          transition: background 0.35s ease, color 0.35s ease;
        }

        .bp-brand {
          padding: 18px 16px 14px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid var(--bp-sidebar-border);
        }

        .bp-sidebar.collapsed .bp-brand {
          justify-content: center;
          padding: 18px 10px 14px;
        }

        .bp-brand-link {
          display: flex;
          align-items: center;
          gap: 11px;
          text-decoration: none;
          min-width: 0;
        }

        .bp-brand-logo-wrap {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          background: linear-gradient(135deg, #FFFDF8, #F4E1C5);
          border: 1.5px solid rgba(201, 149, 78, 0.55);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 4px;
          flex-shrink: 0;
          box-shadow: 0 4px 12px rgba(75, 36, 21, 0.14);
          transition: transform 0.25s ease;
        }

        .bp-brand-link:hover .bp-brand-logo-wrap {
          transform: scale(1.04);
        }

        .bp-brand-logo-img {
          width: 100%;
          height: 100%;
          object-fit: contain;
        }

        .bp-brand-text {
          display: flex;
          flex-direction: column;
          line-height: 1.05;
        }

        .bp-brand-title {
          font-size: 21px;
          font-weight: 700;
          letter-spacing: 0.1em;
          color: var(--bp-text-strong);
        }

        html[data-theme="dark"] .bp-brand-title {
          background: linear-gradient(90deg, #FFF4DC 0%, #E6BE7A 60%, #C9954E 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .bp-brand-sub {
          font-size: 9.5px;
          letter-spacing: 0.18em;
          color: var(--bp-gold);
          font-weight: 700;
          margin-top: 3px;
        }

        .bp-mobile-close {
          display: none;
          width: 32px;
          height: 32px;
          border-radius: 9px;
          border: 1px solid var(--bp-border);
          background: var(--bp-surface-alt);
          color: var(--bp-text-strong);
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }

        .bp-nav {
          flex: 1;
          padding: 16px 12px;
          display: flex;
          flex-direction: column;
          gap: 6px;
          overflow-y: auto;
        }

        .bp-nav-link {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 11px 14px;
          border-radius: 12px;
          color: var(--bp-sidebar-text);
          text-decoration: none;
          font-size: 13.8px;
          font-weight: 500;
          border: 1px solid transparent;
          background: transparent;
          cursor: pointer;
          width: 100%;
          text-align: left;
          transition: all 0.28s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .bp-sidebar.collapsed .bp-nav-link {
          justify-content: center;
          padding: 11px 8px;
        }

        .bp-nav-link:hover {
          background: rgba(201, 149, 78, 0.14);
          border-color: rgba(201, 149, 78, 0.28);
          transform: translateX(4px);
        }

        .bp-sidebar.collapsed .bp-nav-link:hover {
          transform: scale(1.04);
        }

        .bp-nav-link.active {
          background: linear-gradient(135deg, #F3CF8D 0%, #D99F4E 55%, #BC8133 100%);
          color: #241106;
          font-weight: 700;
          border-color: rgba(255, 240, 206, 0.7);
          box-shadow: 0 8px 20px rgba(201, 149, 78, 0.34), inset 0 1px 0 rgba(255, 255, 255, 0.38);
          transform: translateX(2px);
        }

        .bp-link-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          color: var(--bp-gold);
          transition: transform 0.25s ease;
        }

        .bp-nav-link:hover .bp-link-icon {
          transform: scale(1.08);
        }

        .bp-nav-link.active .bp-link-icon {
          color: #241106;
        }

        .bp-link-label {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .bp-sidebar-bottom {
          padding: 10px 12px 14px;
          border-top: 1px solid var(--bp-sidebar-border);
        }

        .bp-logout-btn {
          color: #B94842;
        }

        html[data-theme="dark"] .bp-logout-btn {
          color: #F4ABA5;
        }

        .bp-logout-btn .bp-link-icon {
          color: inherit;
        }

        .bp-logout-btn:hover {
          background: rgba(217, 83, 79, 0.14);
          border-color: rgba(217, 83, 79, 0.32);
        }

        .bp-sidebar-motif {
          margin-top: 8px;
          text-align: center;
        }

        .bp-motif-svg {
          width: 100%;
          height: 44px;
          display: block;
        }

        .bp-motto {
          margin: 2px 0 0;
          font-size: 12px;
          font-style: italic;
          color: var(--bp-gold);
          font-family: "Cormorant Garamond", Georgia, serif;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
        }

        @media (max-width: 768px) {
          .bp-mobile-close {
            display: inline-flex;
          }
        }
      `}</style>
    </div>
  );
}
