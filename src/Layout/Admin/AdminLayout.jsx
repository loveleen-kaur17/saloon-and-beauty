import { useEffect, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import AdminHeader from "./AdminHeader";
import AdminSidebar from "./AdminSidebar";
import AdminFooter from "./AdminFooter";
import "../../styles/admin-panel.css";

export default function AdminLayout() {
  const { pathname } = useLocation();
  const lenisRef = useRef(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  // Smooth momentum scrolling across all Admin & Edit pages
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (prefersReduced || typeof window === "undefined") return undefined;

    const lenis = new Lenis({
      autoRaf: true,
      smoothWheel: true,
      lerp: 0.12,
      duration: 1.0,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.0,
      allowNestedScroll: true,
      anchors: true,
      prevent: (node) =>
        Boolean(
          node?.closest?.(
            "textarea, select, [data-lenis-prevent], .admin-sidebar-wrapper, .modal, .student-modal-overlay, .service-modal-overlay"
          )
        ),
    });

    lenisRef.current = lenis;

    return () => {
      lenisRef.current = null;
      lenis.destroy();
    };
  }, []);

  // Scroll smoothly to top when switching Admin / Edit routes
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: Boolean(prefersReduced) });
    } else if (typeof window !== "undefined" && window.scrollTo) {
      window.scrollTo({
        top: 0,
        behavior: prefersReduced ? "auto" : "smooth",
      });
    }
  }, [pathname]);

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
          {/* Subtle Champagne Gold Wave & Corner Botanical Decoration */}
          <div className="adm-bg-decor" aria-hidden="true">
            <svg
              className="adm-wave-top"
              viewBox="0 0 900 220"
              fill="none"
              preserveAspectRatio="none"
            >
              <path
                d="M0 40 C220 120, 480 -10, 900 95"
                stroke="#D6A04B"
                strokeWidth="1.4"
                strokeOpacity="0.22"
              />
              <path
                d="M120 10 C380 140, 620 20, 900 135"
                stroke="#D6A04B"
                strokeWidth="0.9"
                strokeOpacity="0.16"
              />
            </svg>
            <svg className="adm-floral-corner" viewBox="0 0 180 180" fill="none">
              <path
                d="M170 10 C130 40, 110 80, 95 140"
                stroke="#D6A04B"
                strokeWidth="1.2"
                strokeOpacity="0.28"
              />
              <path
                d="M135 55 C115 45, 95 55, 98 75 C118 75, 132 68, 135 55 Z"
                fill="#D6A04B"
                fillOpacity="0.11"
              />
              <path
                d="M115 95 C92 85, 76 98, 82 115 C100 116, 112 108, 115 95 Z"
                fill="#FCE5E5"
                fillOpacity="0.26"
              />
            </svg>
          </div>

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
          overflow-x: clip;
        }

        .admin-sidebar-wrapper {
          width: var(--sidebar-width);
          flex-shrink: 0;
          position: fixed;
          top: 0;
          left: 0;
          bottom: 0;
          z-index: 1200;
          transform: translateZ(0);
          will-change: transform;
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
          position: relative;
        }

        .adm-bg-decor {
          position: fixed;
          inset: 0;
          left: var(--sidebar-width);
          pointer-events: none;
          z-index: 0;
          overflow: hidden;
          transform: translateZ(0);
          will-change: transform;
        }

        .adm-wave-top {
          position: absolute;
          top: 52px;
          right: 0;
          width: 72%;
          height: 190px;
        }

        .adm-floral-corner {
          position: absolute;
          bottom: 24px;
          right: 10px;
          width: 170px;
          height: 170px;
        }

        .admin-content {
          flex: 1;
          padding: 0;
          min-width: 0;
          position: relative;
          z-index: 1;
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
