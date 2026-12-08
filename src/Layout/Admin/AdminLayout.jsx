
import { useState } from "react";
import { Outlet } from "react-router-dom";
import AdminHeader from "./AdminHeader";
import AdminSidebar from "./AdminSidebar";
import AdminFooter from "./AdminFooter";

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const toggleSidebar = () => {
    if (window.innerWidth <= 768) {
      setSidebarOpen((prev) => !prev);
    } else {
      setCollapsed((prev) => !prev);
    }
  };

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <>
      <div className={`admin-layout ${collapsed ? "collapsed" : ""}`}>
        <div
          className={`sidebar-overlay ${sidebarOpen ? "show" : ""}`}
          onClick={closeSidebar}
        />

        <aside className={`admin-sidebar-wrapper ${sidebarOpen ? "open" : ""}`}>
          <AdminSidebar
            closeSidebar={closeSidebar}
            isCollapsed={collapsed}
          />
        </aside>

        <div className="admin-main">
          <AdminHeader onMenuClick={toggleSidebar} />

          <main className="admin-content">
            <Outlet />
          </main>

          <AdminFooter />
        </div>
      </div>

      <style>{`
        * { box-sizing: border-box; }

        .admin-layout {
          --sidebar-width: 258px;
          display: flex;
          min-height: 100vh;
          width: 100%;
          background: #f4f3f0;
        }

        .admin-sidebar-wrapper {
          width: var(--sidebar-width);
          flex: 0 0 var(--sidebar-width);
          min-height: 100vh;
          transition: width .3s ease, flex-basis .3s ease;
        }

        .admin-layout.collapsed {
          --sidebar-width: 82px;
        }

        .admin-main {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
        }

        .admin-content {
          flex: 1;
          min-width: 0;
          padding: 26px;
          background: #f4f3f0;
        }

        .sidebar-overlay { display: none; }

        @media(max-width:768px) {
          .admin-sidebar-wrapper {
            position: fixed;
            top: 0;
            left: 0;
            bottom: 0;
            width: 258px;
            z-index: 1002;
            transform: translateX(-100%);
            transition: transform .3s ease;
          }

          .admin-sidebar-wrapper.open {
            transform: translateX(0);
          }

          .admin-layout.collapsed {
            --sidebar-width: 0px;
          }

          .admin-main { width: 100%; }

          .sidebar-overlay.show {
            display: block;
            position: fixed;
            inset: 0;
            background: rgba(0,0,0,.5);
            z-index: 1001;
          }

          .admin-content { padding: 15px; }
        }

        @media(max-width:480px) {
          .admin-content { padding: 10px; }
        }
      `}</style>
    </>
  );
}
