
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
    { to: "/admin/categories", label: "Categories", icon: Tags },
    { to: "/admin/appointments", label: "Appointments", icon: CalendarDays },
    { to: "/admin/users", label: "Users", icon: Users },
    { to: "/admin/beauticians", label: "Beauticians", icon: UserRound },
    { to: "/admin/students", label: "Students", icon: GraduationCap },
    { to: "/admin/payments", label: "Payments", icon: CreditCard },
    { to: "/admin/enquiries", label: "Enquiries", icon: MessageSquare },
    { to: "/admin/reviews", label: "Reviews", icon: Star }
  ];

  return (
    <>
      <aside className={`elora-sidebar ${isCollapsed ? "is-collapsed" : ""}`}>

        {/* LOGO */}
        <div className="sidebar-brand">
          <img
            src="/images/elora.png"
            alt="Elora Beauty Academy"
            className="sidebar-logo"
          />
        </div>

        {/* MENU HEADING */}
        {!isCollapsed && (
          <div className="sidebar-heading">
            <span />
            <p>ADMIN MENU</p>
            <span />
          </div>
        )}

        {/* NAVIGATION */}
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
                <Icon size={19} strokeWidth={1.8} />

                {!isCollapsed && <span>{item.label}</span>}

                {!isCollapsed && item.end && (
                  <span className="active-mark" />
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* BOTTOM SECTION */}
        <div className="sidebar-bottom">
          {!isCollapsed && (
            <div className="sidebar-note">
              <Sparkles size={18} />
              <p>Beauty • Learn • Grow</p>
            </div>
          )}

          <button
            className="sidebar-logout"
            onClick={handleLogout}
            title={isCollapsed ? "Logout" : ""}
          >
            <LogOut size={19} strokeWidth={1.8} />
            {!isCollapsed && <span>Logout</span>}
          </button>

          {!isCollapsed && (
            <p className="sidebar-copyright">
              © 2026 Elora Beauty Academy
            </p>
          )}
        </div>
      </aside>

      <style>{`
        .elora-sidebar {
          position: fixed;
          top: 0;
          bottom: 0;
          left: 0;
          width: 258px;
          padding: 12px 15px 15px;
          background: linear-gradient(
            180deg,
            #382012 0%,
            #2c1b11 50%,
            #21140d 100%
          );
          color: #fff4df;
          display: flex;
          flex-direction: column;
          overflow-y: auto;
          overflow-x: hidden;
          z-index: 1000;
          border-right: 1px solid rgba(202,158,90,.35);
          box-shadow: 5px 0 20px rgba(48,29,15,.12);
          transition: width .3s ease;
        }

        .elora-sidebar::-webkit-scrollbar {
          width: 4px;
        }

        .elora-sidebar::-webkit-scrollbar-thumb {
          background: #a77a3d;
          border-radius: 10px;
        }

        .elora-sidebar.is-collapsed {
          width: 82px;
          padding-left: 12px;
          padding-right: 12px;
        }

      /* LOGO SECTION */
.sidebar-brand {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 145px;
  min-height: 145px;
  padding: 0;
  margin-bottom: 13px;
  overflow: hidden;
  border-bottom: 1px solid rgba(210,171,112,.35);
}

.sidebar-logo {
  display: block;
  width: 100%;
  max-width: 250px;
  height: 145px;
  object-fit: contain;
  object-position: center;
  transform: scale(1.35);
}

/* COLLAPSED SIDEBAR */
.is-collapsed .sidebar-brand {
  height: 70px;
  min-height: 70px;
  padding: 0;
}

.is-collapsed .sidebar-logo {
  width: 55px;
  height: 55px;
  transform: scale(1);
}

        /* MENU HEADING */
        .sidebar-heading {
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 0 9px;
          margin: 4px 0 13px;
        }

        .sidebar-heading span {
          flex: 1;
          height: 1px;
          background: rgba(204,163,102,.35);
        }

        .sidebar-heading p {
          color: #c9a873;
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 2px;
          margin: 0;
        }

        /* MENU */
        .sidebar-menu {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .sidebar-menu a {
          position: relative;
          display: flex;
          align-items: center;
          gap: 13px;
          min-height: 46px;
          padding: 0 13px;
          border-radius: 9px;
          color: #e4d4bd;
          text-decoration: none;
          font-size: 13px;
          font-weight: 500;
          transition: all .25s ease;
        }

        .sidebar-menu a svg {
          flex-shrink: 0;
          color: #d6b77f;
        }

        .sidebar-menu a:hover {
          background: rgba(216,177,116,.12);
          color: #fff8ec;
          transform: translateX(3px);
        }

        .sidebar-menu a:hover svg {
          color: #f0cc8b;
        }

        .sidebar-menu a.active {
          color: #392311;
          background: linear-gradient(110deg, #f3d9a9, #d9b474);
          font-weight: 700;
          box-shadow: 0 4px 12px rgba(0,0,0,.16);
        }

        .sidebar-menu a.active svg {
          color: #392311;
        }

        .active-mark {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #704619;
          margin-left: auto;
        }

        /* BOTTOM */
        .sidebar-bottom {
          margin-top: auto;
          padding-top: 18px;
        }

        .sidebar-note {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          padding: 14px 8px;
          margin-bottom: 13px;
          border-top: 1px solid rgba(210,171,112,.3);
          border-bottom: 1px solid rgba(210,171,112,.3);
          color: #dfbb7c;
        }

        .sidebar-note p {
          color: #e2c9a6;
          font-family: Georgia, serif;
          font-style: italic;
          font-size: 12px;
          margin: 0;
        }

        .sidebar-logout {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: flex-start;
          gap: 13px;
          padding: 13px;
          border: 1px solid rgba(211,172,112,.3);
          border-radius: 9px;
          color: #e9c994;
          background: rgba(255,255,255,.04);
          cursor: pointer;
          font-size: 13px;
          font-weight: 500;
          transition: .25s ease;
        }

        .sidebar-logout:hover {
          background: rgba(176,92,66,.2);
          border-color: #c18a65;
          color: #fff4df;
        }

        .sidebar-copyright {
          text-align: center;
          color: #a88c68;
          font-size: 9px;
          letter-spacing: .3px;
          margin: 14px 0 0;
        }

        /* COLLAPSED */
        .is-collapsed .sidebar-menu a,
        .is-collapsed .sidebar-logout {
          justify-content: center;
          padding-left: 0;
          padding-right: 0;
        }

        /* RESPONSIVE - ORIGINAL BEHAVIOUR PRESERVED */
        @media(max-width:768px) {
          .elora-sidebar,
          .elora-sidebar.is-collapsed {
            width: 258px;
            padding: 12px 15px 15px;
          }

          .is-collapsed .sidebar-brand {
            justify-content: center;
          }

          .is-collapsed .sidebar-logo {
            width: 100%;
            max-width: 225px;
            height: 135px;
          }

          .is-collapsed .sidebar-menu a {
            justify-content: flex-start;
            padding-left: 13px;
            padding-right: 13px;
          }

          .is-collapsed .sidebar-logout {
            justify-content: flex-start;
            padding-left: 13px;
          }
        }
      `}</style>
    </>
  );
}

export default AdminSidebar;
