import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  BriefcaseBusiness,
  GraduationCap,
  Tags,
  CalendarDays,
  Users,
  UserRound,
  CreditCard,
  LogOut,
  Heart,
  X
} from "lucide-react";

function AdminSidebar({ closeSidebar, isCollapsed }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("email");
    localStorage.removeItem("userType");
    localStorage.removeItem("name");

    window.dispatchEvent(new Event("authChanged"));

    closeSidebar?.();
    navigate("/login");
  };

  const menuItems = [
    { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
    { to: "/admin/services", label: "Services", icon: BriefcaseBusiness },
    { to: "/admin/courses", label: "Courses", icon: GraduationCap },
    { to: "/admin/categories", label: "Categories", icon: Tags },
    { to: "/admin/appointments", label: "Appointments", icon: CalendarDays },
    { to: "/admin/users", label: "Users", icon: Users },
    { to: "/admin/beauticians", label: "Beauticians", icon: UserRound },
    { to: "/admin/students", label: "Students", icon: GraduationCap },
    { to: "/admin/payments", label: "Payments", icon: CreditCard },
    { to: "/admin/profile", label: "My Profile", icon: UserRound }
  ];

  return (
    <div className={`elora-admin-sidebar ${isCollapsed ? "collapsed" : ""}`}>
      {/* Brand Block (Original Elora Logo) */}
      <div className="sidebar-brand">
        <NavLink to="/admin" className="brand-link" onClick={closeSidebar}>
          <div className="brand-logo-wrap">
            <img
              src="/images/Logo.png"
              alt="Elora Beauty Academy"
              className="brand-logo-img"
            />
          </div>
          {!isCollapsed && (
            <div className="brand-text-wrap">
              <span className="brand-title adm-serif">ELORA</span>
              <span className="brand-sub">BEAUTY ACADEMY</span>
            </div>
          )}
        </NavLink>

        <button
          type="button"
          className="mobile-close-btn"
          onClick={closeSidebar}
          aria-label="Close sidebar"
        >
          <X size={18} />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="sidebar-nav" aria-label="Admin Navigation">
        {menuItems.map((item) => {
          const IconComponent = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={closeSidebar}
              title={isCollapsed ? item.label : undefined}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <span className="link-icon-wrap">
                <IconComponent size={18} strokeWidth={1.9} />
              </span>
              {!isCollapsed && <span className="link-label">{item.label}</span>}
              {!isCollapsed && <span className="link-glow-bar" />}
            </NavLink>
          );
        })}
      </nav>

      {/* Logout Action + Decorative Luxury Footer */}
      <div className="sidebar-bottom">
        <button
          type="button"
          className="sidebar-link logout-btn"
          onClick={handleLogout}
          title={isCollapsed ? "Logout" : undefined}
        >
          <span className="link-icon-wrap">
            <LogOut size={18} strokeWidth={1.9} />
          </span>
          {!isCollapsed && <span className="link-label">Logout</span>}
        </button>

        {!isCollapsed && (
          <div className="sidebar-art-footer" aria-hidden="true">
            <svg
              className="sidebar-botanical-svg"
              viewBox="0 0 200 72"
              fill="none"
            >
              <path
                d="M12 64 C52 46, 98 38, 188 18"
                stroke="url(#goldLineGrad)"
                strokeWidth="1.2"
                strokeLinecap="round"
                opacity="0.7"
              />
              <path
                d="M26 68 C78 52, 134 54, 182 32"
                stroke="url(#goldLineGrad)"
                strokeWidth="0.9"
                strokeLinecap="round"
                opacity="0.45"
              />
              <path
                d="M100 18 C104 28, 110 32, 116 34 C109 36, 104 42, 100 48 C96 42, 91 36, 84 34 C90 32, 96 28, 100 18 Z"
                stroke="#E6BE7A"
                strokeWidth="1.1"
                fill="rgba(230,190,122,0.12)"
              />
              <defs>
                <linearGradient id="goldLineGrad" x1="0" y1="0" x2="200" y2="0">
                  <stop offset="0%" stopColor="#9D692A" stopOpacity="0.1" />
                  <stop offset="50%" stopColor="#E6BE7A" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#C9954E" stopOpacity="0.2" />
                </linearGradient>
              </defs>
            </svg>
            <p className="sidebar-motto">
              Learn <span className="dot">•</span> Practice <span className="dot">•</span> Grow{" "}
              <Heart size={11} className="motto-heart" fill="#E6BE7A" color="#E6BE7A" />
            </p>
            <span className="sidebar-academy-tag">Elora Beauty Academy</span>
          </div>
        )}
      </div>

      <style>{`
        .elora-admin-sidebar {
          height: 100%;
          width: 100%;
          display: flex;
          flex-direction: column;
          background: linear-gradient(180deg, #2D180C 0%, #1C0E06 60%, #120703 100%);
          color: #F4E0C5;
          position: relative;
          overflow: hidden;
          user-select: none;
        }

        .elora-admin-sidebar::before {
          content: "";
          position: absolute;
          top: -80px;
          left: -40px;
          width: 220px;
          height: 220px;
          background: radial-gradient(circle, rgba(230, 190, 122, 0.14) 0%, transparent 70%);
          pointer-events: none;
        }

        .sidebar-brand {
          padding: 20px 18px 16px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid rgba(230, 190, 122, 0.16);
          position: relative;
          z-index: 2;
        }

        .elora-admin-sidebar.collapsed .sidebar-brand {
          justify-content: center;
          padding: 20px 10px 16px;
        }

        .brand-link {
          display: flex;
          align-items: center;
          gap: 11px;
          text-decoration: none;
          min-width: 0;
        }

        .brand-logo-wrap {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          background: linear-gradient(135deg, rgba(255, 248, 236, 0.96), rgba(245, 225, 201, 0.92));
          border: 1.5px solid rgba(230, 190, 122, 0.65);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 4px;
          flex-shrink: 0;
          box-shadow: 0 4px 14px rgba(0, 0, 0, 0.3), 0 0 12px rgba(230, 190, 122, 0.2);
          transition: transform 0.3s ease;
        }

        .brand-link:hover .brand-logo-wrap {
          transform: scale(1.04);
        }

        .brand-logo-img {
          width: 100%;
          height: 100%;
          object-fit: contain;
        }

        .brand-text-wrap {
          display: flex;
          flex-direction: column;
          line-height: 1.1;
          min-width: 0;
        }

        .brand-title {
          font-size: 21px;
          font-weight: 700;
          letter-spacing: 0.12em;
          background: linear-gradient(90deg, #FFF4DC 0%, #E6BE7A 55%, #C9954E 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .brand-sub {
          font-size: 9.5px;
          letter-spacing: 0.2em;
          color: #CFA875;
          font-weight: 600;
          margin-top: 3px;
        }

        .mobile-close-btn {
          display: none;
          width: 32px;
          height: 32px;
          border-radius: 9px;
          border: 1px solid rgba(230, 190, 122, 0.28);
          background: rgba(255, 244, 224, 0.08);
          color: #F4E0C5;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }

        .sidebar-nav {
          flex: 1;
          padding: 14px 12px;
          display: flex;
          flex-direction: column;
          gap: 5px;
          overflow-y: auto;
          overflow-x: hidden;
          position: relative;
          z-index: 2;
        }

        .sidebar-link {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 14px;
          border-radius: 12px;
          color: #E7CEAD;
          text-decoration: none;
          font-size: 13.8px;
          font-weight: 500;
          border: 1px solid transparent;
          background: transparent;
          cursor: pointer;
          position: relative;
          transition: all 0.28s cubic-bezier(0.22, 1, 0.36, 1);
          width: 100%;
          text-align: left;
        }

        .elora-admin-sidebar.collapsed .sidebar-link {
          justify-content: center;
          padding: 11px 8px;
        }

        .sidebar-link:hover {
          background: rgba(230, 190, 122, 0.12);
          border-color: rgba(230, 190, 122, 0.22);
          color: #FFF6E6;
          transform: translateX(4px);
        }

        .elora-admin-sidebar.collapsed .sidebar-link:hover {
          transform: translateX(0) scale(1.04);
        }

        .sidebar-link.active {
          background: linear-gradient(135deg, #F3CF8D 0%, #D99F4E 55%, #BC8133 100%);
          color: #241106;
          font-weight: 700;
          border-color: rgba(255, 240, 206, 0.65);
          box-shadow: 0 8px 20px rgba(201, 149, 78, 0.36), inset 0 1px 0 rgba(255, 255, 255, 0.38);
          transform: translateX(2px);
        }

        .sidebar-link.active .link-icon-wrap {
          color: #241106;
        }

        .link-icon-wrap {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          color: #D8AF75;
          transition: transform 0.25s ease, color 0.25s ease;
        }

        .sidebar-link:hover .link-icon-wrap {
          transform: scale(1.08);
          color: #F3CF8D;
        }

        .sidebar-link.active:hover .link-icon-wrap {
          color: #241106;
        }

        .link-label {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .sidebar-bottom {
          padding: 10px 12px 14px;
          border-top: 1px solid rgba(230, 190, 122, 0.14);
          position: relative;
          z-index: 2;
        }

        .logout-btn {
          color: #F2B5AE;
        }

        .logout-btn .link-icon-wrap {
          color: #F2B5AE;
        }

        .logout-btn:hover {
          background: rgba(220, 68, 55, 0.16);
          border-color: rgba(242, 125, 114, 0.3);
          color: #FFD9D5;
        }

        .logout-btn:hover .link-icon-wrap {
          color: #FFD9D5;
        }

        .sidebar-art-footer {
          margin-top: 10px;
          padding-top: 6px;
          text-align: center;
          position: relative;
        }

        .sidebar-botanical-svg {
          width: 100%;
          height: 46px;
          display: block;
          margin-bottom: 2px;
        }

        .sidebar-motto {
          margin: 0;
          font-size: 11.5px;
          font-style: italic;
          color: #E6BE7A;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
          font-family: "Cormorant Garamond", Georgia, serif;
        }

        .sidebar-motto .dot {
          opacity: 0.65;
        }

        .sidebar-academy-tag {
          display: block;
          margin-top: 2px;
          font-size: 10.5px;
          color: #A88766;
          letter-spacing: 0.04em;
        }

        @media (max-width: 768px) {
          .mobile-close-btn {
            display: inline-flex;
          }
        }
      `}</style>
    </div>
  );
}

export default AdminSidebar;
