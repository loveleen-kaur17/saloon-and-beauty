import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import AdminHeader from "./AdminHeader";
import AdminSidebar from "./AdminSidebar";
import AdminFooter from "./AdminFooter";
import "../../styles/admin-panel.css";

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const applyTheme = (themeValue) => {
      const resolved = themeValue === "dark" ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", resolved);
    };

    const storedTheme = localStorage.getItem("site-theme") || "light";
    applyTheme(storedTheme);

    const handleThemeChanged = (event) => {
      applyTheme(event?.detail || localStorage.getItem("site-theme") || "light");
    };

    window.addEventListener("themeChanged", handleThemeChanged);
    return () => {
      window.removeEventListener("themeChanged", handleThemeChanged);
    };
  }, []);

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
        <aside className={`admin-sidebar-wrapper ${sidebarOpen ? "open" : ""}`}>
          <AdminSidebar
            closeSidebar={closeSidebar}
            isCollapsed={collapsed}
          />
        </aside>

        {sidebarOpen && (
          <div
            className="admin-sidebar-backdrop"
            onClick={closeSidebar}
          />
        )}

        <div className="admin-main">
          <AdminHeader
            onMenuClick={toggleSidebar}
            isCollapsed={collapsed}
          />

          <main className="admin-content">
            <Outlet />
          </main>

          <AdminFooter />
        </div>
      </div>

      <style>{`
        :root {
          --sidebar-width: 262px;
        }

        .admin-layout.collapsed {
          --sidebar-width: 86px;
        }

        * {
          box-sizing: border-box;
        }

        .admin-layout {
          display: flex;
          min-height: 100vh;
          width: 100%;
          position: relative;
          overflow-x: hidden;
        }

        .admin-sidebar-wrapper {
          width: var(--sidebar-width);
          flex-shrink: 0;
          position: fixed;
          top: 0;
          left: 0;
          bottom: 0;
          z-index: 1200;
          transition: width 0.32s cubic-bezier(0.22, 1, 0.36, 1), transform 0.32s cubic-bezier(0.22, 1, 0.36, 1);
          box-shadow: 6px 0 30px rgba(22, 10, 4, 0.35);
          border-right: 1px solid rgba(214, 163, 84, 0.22);
        }

        .admin-main {
          margin-left: var(--sidebar-width);
          width: calc(100% - var(--sidebar-width));
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          transition: margin-left 0.32s cubic-bezier(0.22, 1, 0.36, 1), width 0.32s cubic-bezier(0.22, 1, 0.36, 1);
          min-width: 0;
        }

        .admin-content {
          flex: 1;
          padding: 0;
          min-width: 0;
        }

        .admin-sidebar-backdrop {
          display: none;
        }

        @media (max-width: 768px) {
          .admin-layout {
            --sidebar-width: 262px;
          }

          .admin-sidebar-wrapper {
            transform: translateX(-100%);
            width: 262px;
          }

          .admin-sidebar-wrapper.open {
            transform: translateX(0);
          }

          .admin-main {
            margin-left: 0 !important;
            width: 100% !important;
          }

          .admin-sidebar-backdrop {
            display: block;
            position: fixed;
            inset: 0;
            background: rgba(12, 6, 3, 0.62);
            backdrop-filter: blur(4px);
            z-index: 1150;
          }
        }
      `}</style>
    </>
  );
}
