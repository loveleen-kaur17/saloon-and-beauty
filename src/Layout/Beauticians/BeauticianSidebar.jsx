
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
} from "lucide-react";

export default function BeauticianSidebar({
  sidebarOpen,
  setSidebarOpen
}) {
  const nav = useNavigate();

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("email");
    localStorage.removeItem("name");
    localStorage.removeItem("userType");

    window.dispatchEvent(new Event("authChanged"));
    toast.success("Logout successful");
    nav("/login");
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <>
      <aside className={`beautician-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="beautician-logo">
          <h2>Elora <span>Academy</span></h2>
          <p>BEAUTICIAN PANEL</p>
        </div>

        <nav className="beautician-nav">
          <NavLink to="/beautician" end onClick={closeSidebar}>
            <LayoutDashboard size={18} /> Dashboard
          </NavLink>

          <NavLink to="/beautician/appointments" onClick={closeSidebar}>
            <CalendarCheck size={18} /> My Appointments
          </NavLink>

          <NavLink to="/beautician/schedule" onClick={closeSidebar}>
            <Clock size={18} /> My Schedule
          </NavLink>

          <NavLink to="/beautician/clients" onClick={closeSidebar}>
            <Users size={18} /> My Clients
          </NavLink>

          <NavLink to="/beautician/earnings" onClick={closeSidebar}>
            <Wallet size={18} /> My Earnings
          </NavLink>

          <NavLink to="/beautician/profile" onClick={closeSidebar}>
            <UserRound size={18} /> My Profile
          </NavLink>
        </nav>

        <button type="button" className="beautician-logout" onClick={logout} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
          <LogOut size={16} /> Logout
        </button>
      </aside>

      {/* Keeps space for the fixed sidebar on desktop */}
      <div className="beautician-sidebar-space"></div>

      <style>{`
        .beautician-sidebar {
          position: fixed;
          top: 0;
          left: 0;
          bottom: 0;
          width: 250px;
          height: 100vh;
          box-sizing: border-box;
          background: #654735;
          color: #fffaf4;
          padding: 25px 15px;
          display: flex;
          flex-direction: column;
          flex-shrink: 0;
          z-index: 1000;
          overflow-y: auto;
          overflow-x: hidden;
          transition: transform .3s ease;
        }

        .beautician-sidebar-space {
          width: 250px;
          min-width: 250px;
          flex-shrink: 0;
        }

        .beautician-sidebar::-webkit-scrollbar {
          width: 5px;
        }

        .beautician-sidebar::-webkit-scrollbar-thumb {
          background: #b89462;
          border-radius: 10px;
        }

        .beautician-logo {
          text-align: center;
          padding: 10px 0 30px;
          border-bottom: 1px solid #ffffff30;
        }

        .beautician-logo h2 {
          font: 400 25px Georgia, serif;
          margin: 0;
        }

        .beautician-logo h2 span {
          color: #e5c795;
        }

        .beautician-logo p {
          font-size: 9px;
          letter-spacing: 2px;
          color: #e5c795;
        }

        .beautician-nav {
          display: flex;
          flex-direction: column;
          gap: 9px;
          margin-top: 30px;
        }

        .beautician-nav a {
          text-decoration: none;
          color: #f6e9dc;
          padding: 13px;
          border-radius: 7px;
          font-size: 14px;
          display: flex;
          align-items: center;
          gap: 12px;
          transition: .2s;
        }

        .beautician-nav a span {
          width: 20px;
          text-align: center;
          color: #e5c795;
          font-size: 17px;
        }

        .beautician-nav a.active,
        .beautician-nav a:hover {
          background: #e5c795;
          color: #49382c;
        }

        .beautician-nav a.active span,
        .beautician-nav a:hover span {
          color: #49382c;
        }

        .beautician-logout {
          margin-top: auto;
          padding: 12px;
          background: transparent;
          border: 1px solid #e5c795;
          border-radius: 7px;
          color: white;
          cursor: pointer;
          flex-shrink: 0;
        }

        .beautician-logout:hover {
          background: #e5c795;
          color: #49382c;
        }

        @media(max-width: 700px) {
          .beautician-sidebar {
            width: 260px;
            transform: translateX(-100%);
          }

          .beautician-sidebar.open {
            transform: translateX(0);
          }

          .beautician-sidebar-space {
            display: none;
          }
        }
      `}</style>
    </>
  );
}
