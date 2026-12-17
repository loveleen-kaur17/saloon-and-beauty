
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  BriefcaseBusiness,
  GraduationCap,
  CalendarDays,
  Users,
  UserRound,
  CreditCard,
  MessageSquare,
  Star,
  LogOut,
  Sparkles,
  Tags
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

    // NEW CATEGORY MENU
    { to: "/admin/categories", label: "Categories", icon: Tags },

    { to: "/admin/appointments", label: "Appointments", icon: CalendarDays },
    { to: "/admin/users", label: "Users", icon: Users },
    { to: "/admin/beauticians", label: "Beauticians", icon: UserRound },
    { to: "/admin/students", label: "Students", icon: GraduationCap },
    { to: "/admin/payments", label: "Payments", icon: CreditCard },
    { to: "/admin/enquiries", label: "Enquiries", icon: MessageSquare },
    { to: "/admin/profile", label: "My Profile", icon: UserRound }
  ];

  return (
    <>
      <aside className={`elora-sidebar ${isCollapsed ? "is-collapsed" : ""}`}>
        <div className="sidebar-brand">
          <div className="sidebar-logo">E</div>

          {!isCollapsed && (
            <div>
              <h2>elora<span>.</span></h2>
              <p>BEAUTY ACADEMY</p>
            </div>
          )}
        </div>

        {!isCollapsed && (
          <p className="sidebar-label">MAIN MENU</p>
        )}

        <nav className="sidebar-menu">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={closeSidebar}
                title={isCollapsed ? item.label : ""}
              >
                <Icon size={19} />

                {!isCollapsed && <span>{item.label}</span>}

                {!isCollapsed && item.end && (
                  <span className="active-mark" />
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          {!isCollapsed && (
            <div className="sidebar-note">
              <Sparkles size={17} />
              <p>Make every moment beautiful.</p>
            </div>
          )}

          <button
            className="sidebar-logout"
            onClick={handleLogout}
          >
            <LogOut size={19} />

            {!isCollapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      <style>{`
        .elora-sidebar {
          position: fixed;
          top: 0;
          bottom: 0;
          left: 0;
          width: 258px;
          padding: 25px 15px 18px;
          background: #211d19;
          color: #eee7dc;
          display: flex;
          flex-direction: column;
          overflow-y: auto;
          z-index: 1000;
          transition: width .3s ease;
        }

        .elora-sidebar.is-collapsed {
          width: 82px;
          padding-left: 12px;
          padding-right: 12px;
        }

        .sidebar-brand {
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 0 8px 28px;
        }

        .sidebar-logo {
          width: 39px;
          height: 39px;
          flex-shrink: 0;
          border-radius: 11px;
          display: grid;
          place-items: center;
          background: #c6a36d;
          color: #211d19;
          font-family: Georgia, serif;
          font-size: 24px;
        }

        .sidebar-brand h2 {
          font-family: Georgia, serif;
          font-size: 25px;
          margin: 0;
          color: #fffaf2;
          font-weight: 500;
        }

        .sidebar-brand h2 span {
          color: #c6a36d;
        }

        .sidebar-brand p {
          color: #b39a77;
          font-size: 9px;
          letter-spacing: 2px;
          margin: 4px 0 0;
        }

        .sidebar-label {
          font-size: 10px;
          letter-spacing: 1.8px;
          color: #8e8275;
          padding: 0 13px;
          margin: 8px 0 12px;
        }

        .sidebar-menu {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .sidebar-menu a {
          position: relative;
          display: flex;
          align-items: center;
          gap: 13px;
          min-height: 45px;
          padding: 0 13px;
          border-radius: 10px;
          color: #bdb4a9;
          text-decoration: none;
          font-size: 13px;
          transition: .25s ease;
        }

        .sidebar-menu a svg {
          flex-shrink: 0;
        }

        .sidebar-menu a:hover {
          background: rgba(255,255,255,.07);
          color: #fff;
          transform: translateX(3px);
        }

        .sidebar-menu a.active {
          color: #e2c38f;
          background: rgba(198,163,109,.14);
          font-weight: 600;
        }

        .active-mark {
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: #c6a36d;
          margin-left: auto;
        }

        .sidebar-bottom {
          margin-top: auto;
        }

        .sidebar-note {
          padding: 14px 12px;
          margin-bottom: 15px;
          border: 1px solid rgba(198,163,109,.2);
          border-radius: 11px;
          color: #c6a36d;
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .sidebar-note p {
          color: #c7b7a0;
          font-family: Georgia, serif;
          font-style: italic;
          font-size: 11px;
          margin: 0;
        }

        .sidebar-logout {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: flex-start;
          gap: 13px;
          padding: 13px;
          border: 1px solid rgba(255,255,255,.1);
          border-radius: 10px;
          color: #e6c4a8;
          background: rgba(255,255,255,.04);
          cursor: pointer;
          font-size: 13px;
          transition: .25s;
        }

        .sidebar-logout:hover {
          background: rgba(180,95,75,.18);
          color: #fff;
        }

        .is-collapsed .sidebar-brand {
          justify-content: center;
          padding-left: 0;
          padding-right: 0;
        }

        .is-collapsed .sidebar-menu a,
        .is-collapsed .sidebar-logout {
          justify-content: center;
          padding-left: 0;
          padding-right: 0;
        }

        @media(max-width:768px) {
          .elora-sidebar,
          .elora-sidebar.is-collapsed {
            width: 258px;
            padding: 25px 15px 18px;
          }

          .is-collapsed .sidebar-brand {
            justify-content: flex-start;
          }

          .is-collapsed .sidebar-menu a {
            justify-content: flex-start;
          }

          .is-collapsed .sidebar-logout {
            justify-content: flex-start;
          }
        }
      `}</style>
    </>
  );
}

export default AdminSidebar;
