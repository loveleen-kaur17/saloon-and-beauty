import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import BeauticianHeader from "./BeauticianHeader";
import BeauticianSidebar from "./BeauticianSidebar";
import BeauticianFooter from "./BeauticianFooter";
import "../../styles/beautician-panel.css";

export default function BeauticianLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const applyTheme = (value) => {
      const resolved = value === "dark" ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", resolved);
    };

    applyTheme(localStorage.getItem("site-theme") || "light");

    const onThemeChanged = (event) => {
      applyTheme(event?.detail || localStorage.getItem("site-theme") || "light");
    };

    window.addEventListener("themeChanged", onThemeChanged);
    return () => window.removeEventListener("themeChanged", onThemeChanged);
  }, []);

  const toggleSidebar = () => {
    if (window.innerWidth <= 768) {
      setSidebarOpen((prev) => !prev);
    } else {
      setCollapsed((prev) => !prev);
    }
  };

  return (
    <>
      <div className={`beautician-layout ${collapsed ? "collapsed" : ""}`}>
        <aside className={`bp-sidebar-shell ${sidebarOpen ? "open" : ""}`}>
          <BeauticianSidebar
            sidebarOpen={sidebarOpen}
            setSidebarOpen={setSidebarOpen}
            isCollapsed={collapsed}
          />
        </aside>

        {sidebarOpen && (
          <div
            className="beautician-overlay"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <div className="beautician-main">
          <BeauticianHeader
            onMenuClick={toggleSidebar}
            setSidebarOpen={setSidebarOpen}
          />

          <main className="beautician-content">
            <Outlet />
          </main>

          <BeauticianFooter />
        </div>
      </div>

      <style>{`
        :root {
          --bp-sidebar-w: 256px;
        }

        .beautician-layout.collapsed {
          --bp-sidebar-w: 84px;
        }

        * {
          box-sizing: border-box;
        }

        .beautician-layout {
          min-height: 100vh;
          min-height: 100dvh;
          width: 100%;
          display: flex;
          position: relative;
          overflow-x: clip;
        }

        .bp-sidebar-shell {
          width: var(--bp-sidebar-w);
          position: fixed;
          top: 0;
          left: 0;
          bottom: 0;
          z-index: 1200;
          transition: width 0.32s cubic-bezier(0.22, 1, 0.36, 1), transform 0.32s cubic-bezier(0.22, 1, 0.36, 1);
          border-right: 1px solid var(--bp-sidebar-border);
          box-shadow: 6px 0 28px rgba(32, 15, 6, 0.14);
        }

        .beautician-main {
          margin-left: var(--bp-sidebar-w);
          width: calc(100% - var(--bp-sidebar-w));
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          min-width: 0;
          transition: margin-left 0.32s cubic-bezier(0.22, 1, 0.36, 1), width 0.32s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .beautician-content {
          flex: 1;
          padding: 24px 26px 34px;
          min-width: 0;
        }

        .beautician-overlay {
          display: none;
        }

        @media (max-width: 768px) {
          .beautician-layout {
            --bp-sidebar-w: 256px;
          }

          .bp-sidebar-shell {
            width: 256px;
            transform: translateX(-100%);
          }

          .bp-sidebar-shell.open {
            transform: translateX(0);
          }

          .beautician-main {
            margin-left: 0 !important;
            width: 100% !important;
          }

          .beautician-content {
            padding: 16px 14px 26px;
          }

          .beautician-overlay {
            display: block;
            position: fixed;
            inset: 0;
            background: rgba(12, 6, 3, 0.6);
            backdrop-filter: blur(4px);
            z-index: 1150;
          }
        }
      `}</style>
    </>
  );
}
