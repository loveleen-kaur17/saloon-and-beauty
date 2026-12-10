
import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";

import AdminHeader from "./AdminHeader";
import AdminSidebar from "./AdminSidebar";
import AdminFooter from "./AdminFooter";

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  // Global theme state
  const [theme, setTheme] = useState(
    () => localStorage.getItem("site-theme") || "light"
  );

  // Listen for theme changes from other panels
  useEffect(() => {
    const savedTheme = localStorage.getItem("site-theme") || "light";

    setTheme(savedTheme);
    document.documentElement.setAttribute("data-theme", savedTheme);

    const handleThemeChange = (event) => {
      const newTheme = event.detail || "light";

      setTheme(newTheme);
      document.documentElement.setAttribute("data-theme", newTheme);
    };

    window.addEventListener("themeChanged", handleThemeChange);

    // Also sync changes made in another browser tab
    const handleStorageChange = (event) => {
      if (event.key === "site-theme" && event.newValue) {
        setTheme(event.newValue);
        document.documentElement.setAttribute(
          "data-theme",
          event.newValue
        );
      }
    };

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("themeChanged", handleThemeChange);
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  const toggleSidebar = () => {
    if (window.innerWidth <= 768) {
      setSidebarOpen((prev) => !prev);
    } else {
      setCollapsed((prev) => !prev);
    }
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <>
      <div
        className={`admin-layout ${collapsed ? "collapsed" : ""}`}
        data-theme={theme}
      >
        {/* Mobile Sidebar Overlay */}
        <div
          className={`sidebar-overlay ${sidebarOpen ? "show" : ""}`}
          onClick={closeSidebar}
        />

        {/* Sidebar */}
        <aside
          className={`admin-sidebar-wrapper ${
            sidebarOpen ? "open" : ""
          }`}
        >
          <AdminSidebar
            closeSidebar={closeSidebar}
            isCollapsed={collapsed}
          />
        </aside>

        {/* Main Content */}
        <div className="admin-main">
          <AdminHeader onMenuClick={toggleSidebar} />

          <main className="admin-content">
            <Outlet />
          </main>

          <AdminFooter />
        </div>
      </div>

      <style>{`
        /* ==============================
           ADMIN LAYOUT
        ============================== */

        .admin-layout {
          display: flex;
          min-height: 100vh;
          width: 100%;
          background: var(--bg) !important;
          color: var(--text);
          transition: background 0.3s ease, color 0.3s ease;
        }

        .admin-main {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
          min-height: 100vh;
          background: var(--bg) !important;
          transition: background 0.3s ease;
        }

        .admin-content {
          flex: 1;
          width: 100%;
          min-width: 0;
          padding: 25px;
          background: var(--bg) !important;
          color: var(--text);
          transition: background 0.3s ease, color 0.3s ease;
        }

        /* ==============================
           SIDEBAR WRAPPER
        ============================== */

        .admin-sidebar-wrapper {
          width: 260px;
          min-width: 260px;
          height: 100vh;
          position: sticky;
          top: 0;
          z-index: 1000;
          background: var(--surface);
          border-right: 1px solid var(--border);
          transition:
            width 0.3s ease,
            min-width 0.3s ease,
            background 0.3s ease;
        }

        .admin-layout.collapsed .admin-sidebar-wrapper {
          width: 80px;
          min-width: 80px;
        }

        /* ==============================
           MOBILE OVERLAY
        ============================== */

        .sidebar-overlay {
          display: none;
        }

        /* ==============================
           DARK THEME
        ============================== */

        html[data-theme="dark"] .admin-layout,
        html[data-theme="dark"] .admin-main,
        html[data-theme="dark"] .admin-content {
          background: var(--bg) !important;
          color: var(--text);
        }

        html[data-theme="dark"] .admin-sidebar-wrapper {
          background: var(--surface);
          border-color: var(--border);
        }

        /* ==============================
           RESPONSIVE
        ============================== */

        @media (max-width: 768px) {
          .admin-sidebar-wrapper {
            position: fixed;
            top: 0;
            left: -280px;
            width: 260px;
            min-width: 260px;
            height: 100vh;
            z-index: 1200;
            transition: left 0.3s ease;
          }

          .admin-sidebar-wrapper.open {
            left: 0;
          }

          .admin-layout.collapsed .admin-sidebar-wrapper {
            width: 260px;
            min-width: 260px;
          }

          .sidebar-overlay {
            display: block;
            position: fixed;
            inset: 0;
            background: rgba(0, 0, 0, 0.45);
            z-index: 1100;
            opacity: 0;
            visibility: hidden;
            transition: opacity 0.3s ease, visibility 0.3s ease;
          }

          .sidebar-overlay.show {
            opacity: 1;
            visibility: visible;
          }

          .admin-content {
            padding: 16px;
          }
        }

        @media (max-width: 480px) {
          .admin-content {
            padding: 12px;
          }
        }
      `}</style>
    </>
  );
}
