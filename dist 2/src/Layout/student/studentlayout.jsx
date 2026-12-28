
import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  UserRound,
  BookOpen,
  Users,
  CalendarDays,
  Wallet,
  Award,
  GraduationCap,
  Menu,
  X,
  ChevronDown,
  LogOut,
  Bell,
  Sparkles,
  Settings,
  Home
} from "lucide-react";

export default function StudentLayout() {
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const studentName = localStorage.getItem("name") || "Student";
  const studentEmail = localStorage.getItem("email") || "";

  const navItems = [
    {
      title: "MAIN MENU",
      items: [
        {
          name: "Dashboard",
          path: "/student/dashboard",
          icon: LayoutDashboard
        },
        {
          name: "My Profile",
          path: "/student/profile",
          icon: UserRound
        },
        {
          name: "My Courses",
          path: "/student/courses",
          icon: BookOpen
        },
        {
          name: "My Trainer",
          path: "/student/trainer",
          icon: Users
        }
      ]
    },
    {
      title: "LEARNING",
      items: [
        {
          name: "Attendance & Schedule",
          path: "/student/attendance",
          icon: CalendarDays
        },
        {
          name: "Fees & Payments",
          path: "/student/payments",
          icon: Wallet
        },
        {
          name: "Certificates",
          path: "/student/certificates",
          icon: Award
        }
      ]
    }
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("email");
    localStorage.removeItem("name");
    localStorage.removeItem("userType");
    localStorage.removeItem("autoId");
    localStorage.removeItem("userId");

    sessionStorage.removeItem("pendingBooking");

    navigate("/login");
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <div className="elora-student-layout">

      {/* MOBILE OVERLAY */}
      {sidebarOpen && (
        <div
          className="student-sidebar-overlay"
          onClick={closeSidebar}
        />
      )}

      {/* SIDEBAR */}
      <aside className={`student-sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>

        <div className="student-sidebar-brand">
          <div className="student-brand-icon">
            <Sparkles size={22} />
          </div>

          <div>
            <h2>ELORA</h2>
            <span>BEAUTY ACADEMY</span>
          </div>

          <button
            className="student-sidebar-close"
            onClick={closeSidebar}
          >
            <X size={20} />
          </button>
        </div>

        <div className="student-sidebar-profile">
          <div className="student-sidebar-avatar">
            {studentName.charAt(0).toUpperCase()}
          </div>

          <div>
            <h3>{studentName}</h3>
            <p>Student Account</p>
          </div>
        </div>

        <nav className="student-sidebar-nav">
          {navItems.map((group) => (
            <div className="student-nav-group" key={group.title}>
              <span className="student-nav-heading">
                {group.title}
              </span>

              {group.items.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === "/student/dashboard"}
                    onClick={closeSidebar}
                    className={({ isActive }) =>
                      `student-nav-link ${isActive ? "active" : ""}`
                    }
                  >
                    <Icon size={19} strokeWidth={1.8} />
                    <span>{item.name}</span>
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="student-sidebar-bottom">
          <div className="student-sidebar-help">
            <Sparkles size={19} />
            <h4>Keep Growing!</h4>
            <p>Every new skill makes you more confident.</p>
          </div>

          <button
            className="student-logout-btn"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN AREA */}
      <div className="student-main-wrapper">

        {/* HEADER */}
        <header className="student-topbar">

          <div className="student-topbar-left">
            <button
              className="student-menu-toggle"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={22} />
            </button>

            <div className="student-topbar-title">
              <span>ELORA BEAUTY ACADEMY</span>
              <p>Your learning journey starts here</p>
            </div>
          </div>

          <div className="student-topbar-right">

            <button
              className="student-notification-btn"
              onClick={() => window.alert("No new notifications available.")}
              aria-label="Notifications"
            >
              <Bell size={19} />
              <span></span>
            </button>

            <div className="student-profile-dropdown-wrapper">
              <button
                className="student-header-profile"
                onClick={() => setProfileOpen(!profileOpen)}
              >
                <div className="student-header-avatar">
                  {studentName.charAt(0).toUpperCase()}
                </div>

                <div className="student-header-user-info">
                  <strong>{studentName}</strong>
                  <span>Student</span>
                </div>

                <ChevronDown size={16} />
              </button>

              {profileOpen && (
                <div className="student-profile-dropdown">
                  <div className="student-dropdown-user">
                    <div className="student-header-avatar">
                      {studentName.charAt(0).toUpperCase()}
                    </div>

                    <div>
                      <h4>{studentName}</h4>
                      <p>{studentEmail}</p>
                    </div>
                  </div>

                  <div className="student-dropdown-divider" />

                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      navigate("/student/profile");
                    }}
                  >
                    <UserRound size={17} />
                    My Profile
                  </button>

                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      navigate("/student/dashboard");
                    }}
                  >
                    <Home size={17} />
                    Dashboard
                  </button>

                  <button
                    className="student-dropdown-logout"
                    onClick={handleLogout}
                  >
                    <LogOut size={17} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="student-page-content">
          <Outlet />
        </main>

        {/* FOOTER */}
        <footer className="student-layout-footer">
          <p>
            © {new Date().getFullYear()} Elora Beauty Academy.
            All rights reserved.
          </p>

          <span>
            Made with <Sparkles size={13} /> for your beauty journey
          </span>
        </footer>
      </div>

      <style>{`
        .elora-student-layout {
          --student-cream: #F8F3EB;
          --student-ivory: #FFFDFA;
          --student-gold: #B89462;
          --student-brown: #574438;
          --student-muted: #928171;

          min-height: 100vh;
          display: flex;
          background: var(--student-cream);
          color: var(--student-brown);
          font-family: Georgia, serif;
        }

        .student-sidebar {
          width: 255px;
          height: 100vh;
          position: fixed;
          top: 0;
          left: 0;
          z-index: 1000;
          background: #FFFDFA;
          border-right: 1px solid #EDE3D7;
          display: flex;
          flex-direction: column;
          padding: 23px 17px;
          box-sizing: border-box;
          overflow-y: auto;
          transition: transform .3s ease;
        }

        .student-sidebar-brand {
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 0 7px 23px;
          border-bottom: 1px solid #EEE5DB;
        }

        .student-brand-icon {
          width: 43px;
          height: 43px;
          border-radius: 12px;
          background: #F0E4D5;
          color: #A78050;
          display: grid;
          place-items: center;
        }

        .student-sidebar-brand h2 {
          font-size: 21px;
          letter-spacing: 3px;
          font-weight: 500;
          margin: 0 0 4px;
        }

        .student-sidebar-brand span {
          color: #A78050;
          font: 8px Arial, sans-serif;
          letter-spacing: 2px;
        }

        .student-sidebar-close {
          display: none;
          margin-left: auto;
          border: 0;
          background: transparent;
          color: #806545;
          cursor: pointer;
        }

        .student-sidebar-profile {
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 19px 8px;
          margin-bottom: 12px;
          border-bottom: 1px solid #EEE5DB;
        }

        .student-sidebar-avatar,
        .student-header-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: #EADBC8;
          color: #806545;
          display: grid;
          place-items: center;
          font-size: 17px;
          flex-shrink: 0;
        }

        .student-sidebar-profile h3 {
          font-size: 13px;
          font-weight: 500;
          margin: 0 0 5px;
        }

        .student-sidebar-profile p {
          color: #A78050;
          font: 10px Arial, sans-serif;
          margin: 0;
        }

        .student-sidebar-nav {
          flex: 1;
        }

        .student-nav-group {
          margin-bottom: 22px;
        }

        .student-nav-heading {
          display: block;
          color: #AD9C89;
          font: 9px Arial, sans-serif;
          letter-spacing: 1.7px;
          padding: 0 10px;
          margin-bottom: 10px;
        }

        .student-nav-link {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 11px;
          margin-bottom: 5px;
          border-radius: 8px;
          color: #806F60;
          text-decoration: none;
          font: 12px Arial, sans-serif;
          transition: .2s;
        }

        .student-nav-link:hover {
          background: #F7F0E7;
          color: #806545;
        }

        .student-nav-link.active {
          background: #F0E4D5;
          color: #806545;
          font-weight: 600;
        }

        .student-nav-link.active svg {
          color: #B89462;
        }

        .student-sidebar-bottom {
          margin-top: auto;
        }

        .student-sidebar-help {
          background: #F6EFE6;
          padding: 15px;
          border-radius: 10px;
          margin-bottom: 14px;
          color: #A78050;
        }

        .student-sidebar-help h4 {
          color: #574438;
          font-size: 13px;
          font-weight: 500;
          margin: 9px 0 5px;
        }

        .student-sidebar-help p {
          color: #928171;
          font: 10px/1.6 Arial, sans-serif;
          margin: 0;
        }

        .student-logout-btn {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 12px;
          border: 1px solid #E9DDCE;
          border-radius: 8px;
          background: transparent;
          color: #986D5B;
          font: 12px Arial, sans-serif;
          cursor: pointer;
          transition: .2s;
        }

        .student-logout-btn:hover {
          background: #F8EDE5;
        }

        .student-main-wrapper {
          width: calc(100% - 255px);
          min-height: 100vh;
          margin-left: 255px;
          display: flex;
          flex-direction: column;
        }

        .student-topbar {
          height: 76px;
          padding: 0 30px;
          background: #FFFDFA;
          border-bottom: 1px solid #EDE3D7;
          display: flex;
          align-items: center;
          justify-content: space-between;
          position: sticky;
          top: 0;
          z-index: 500;
        }

        .student-topbar-left,
        .student-topbar-right {
          display: flex;
          align-items: center;
          gap: 15px;
        }

        .student-topbar-title span {
          color: #A78050;
          font: 9px Arial, sans-serif;
          letter-spacing: 1.6px;
        }

        .student-topbar-title p {
          color: #928171;
          font: 10px Arial, sans-serif;
          margin: 5px 0 0;
        }

        .student-menu-toggle {
          display: none;
          border: 0;
          background: transparent;
          color: #574438;
          cursor: pointer;
        }

        .student-notification-btn {
          position: relative;
          width: 39px;
          height: 39px;
          display: grid;
          place-items: center;
          border: 1px solid #EDE3D7;
          border-radius: 50%;
          background: #FFFDFA;
          color: #806545;
          cursor: pointer;
        }

        .student-notification-btn span {
          width: 7px;
          height: 7px;
          position: absolute;
          right: 8px;
          top: 8px;
          border-radius: 50%;
          background: #B89462;
        }

        .student-profile-dropdown-wrapper {
          position: relative;
        }

        .student-header-profile {
          display: flex;
          align-items: center;
          gap: 10px;
          border: 0;
          background: transparent;
          color: #574438;
          cursor: pointer;
        }

        .student-header-user-info {
          text-align: left;
        }

        .student-header-user-info strong {
          display: block;
          font-size: 12px;
          font-weight: 500;
        }

        .student-header-user-info span {
          display: block;
          color: #A78050;
          font: 10px Arial, sans-serif;
          margin-top: 4px;
        }

        .student-profile-dropdown {
          position: absolute;
          right: 0;
          top: 53px;
          width: 245px;
          padding: 12px;
          background: #FFFDFA;
          border: 1px solid #EDE3D7;
          border-radius: 11px;
          box-shadow: 0 12px 30px rgba(87,68,56,.12);
          z-index: 1100;
        }

        .student-dropdown-user {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px;
        }

        .student-dropdown-user h4 {
          font-size: 12px;
          font-weight: 500;
          margin: 0 0 5px;
        }

        .student-dropdown-user p {
          font: 9px Arial, sans-serif;
          color: #928171;
          margin: 0;
          overflow-wrap: anywhere;
        }

        .student-dropdown-divider {
          height: 1px;
          background: #EEE5DB;
          margin: 9px 0;
        }

        .student-profile-dropdown > button {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 11px 9px;
          border: 0;
          border-radius: 7px;
          background: transparent;
          color: #806545;
          text-align: left;
          font: 11px Arial, sans-serif;
          cursor: pointer;
        }

        .student-profile-dropdown > button:hover {
          background: #F6EFE6;
        }

        .student-profile-dropdown > button.student-dropdown-logout {
          color: #986D5B;
        }

        .student-page-content {
          width: 100%;
          max-width: 1600px;
          margin: 0 auto;
          padding: 27px 30px;
          box-sizing: border-box;
          flex: 1;
        }

        .student-layout-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          padding: 18px 30px;
          border-top: 1px solid #EDE3D7;
          background: #FFFDFA;
          color: #A09283;
          font: 10px Arial, sans-serif;
        }

        .student-layout-footer p {
          margin: 0;
        }

        .student-layout-footer span {
          display: flex;
          align-items: center;
          gap: 5px;
        }

        .student-layout-footer svg {
          color: #B89462;
        }

        .student-sidebar-overlay {
          display: none;
        }

        @media(max-width: 1100px) {
          .student-sidebar {
            width: 235px;
          }

          .student-main-wrapper {
            width: calc(100% - 235px);
            margin-left: 235px;
          }

          .student-page-content {
            padding: 23px 20px;
          }

          .student-topbar {
            padding: 0 20px;
          }
        }

        @media(max-width: 768px) {
          .student-sidebar {
            transform: translateX(-100%);
            width: 270px;
            box-shadow: 10px 0 35px rgba(0,0,0,.08);
          }

          .student-sidebar.sidebar-open {
            transform: translateX(0);
          }

          .student-sidebar-close {
            display: block;
          }

          .student-sidebar-overlay {
            display: block;
            position: fixed;
            inset: 0;
            z-index: 999;
            background: rgba(45,34,26,.45);
          }

          .student-main-wrapper {
            width: 100%;
            margin-left: 0;
          }

          .student-menu-toggle {
            display: grid;
            place-items: center;
          }

          .student-topbar {
            height: 68px;
          }
        }

        @media(max-width: 480px) {
          .student-topbar {
            padding: 0 13px;
          }

          .student-topbar-left,
          .student-topbar-right {
            gap: 9px;
          }

          .student-topbar-title span {
            font-size: 8px;
          }

          .student-topbar-title p {
            font-size: 9px;
          }

          .student-header-user-info {
            display: none;
          }

          .student-header-avatar {
            width: 35px;
            height: 35px;
          }

          .student-page-content {
            padding: 19px 13px;
          }

          .student-layout-footer {
            padding: 15px;
            flex-direction: column;
            text-align: center;
          }

          .student-profile-dropdown {
            right: -5px;
          }
        }
      `}</style>
    </div>
  );
}
