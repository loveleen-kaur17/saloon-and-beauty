import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import "../../styles/user-panel.css";
import UserFooter from "./UserFooter";
import UserHeader from "./UserHeader";

export default function UserLayout() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    if (hash) {
      const timer = setTimeout(() => {
        const target = document.querySelector(hash);
        if (target) {
          target.scrollIntoView({
            behavior: prefersReduced ? "auto" : "smooth",
            block: "start",
          });
        }
      }, 120);
      return () => clearTimeout(timer);
    }

    window.scrollTo({ top: 0, behavior: "auto" });
    return undefined;
  }, [pathname, hash]);

  return (
    <div className="elora-user-shell">
      <UserHeader />
      <div className="elora-user-main">
        <Outlet />
      </div>
      <UserFooter />
    </div>
  );
}
