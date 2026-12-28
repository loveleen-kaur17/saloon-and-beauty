import { useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import "../../styles/user-panel.css";
import UserFooter from "./UserFooter";
import UserHeader from "./UserHeader";

export default function UserLayout() {
  const { pathname, hash } = useLocation();
  const lenisRef = useRef(null);
  const mainRef = useRef(null);

  // Smooth momentum scrolling across all User Panel routes (respects reduced motion)
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (prefersReduced || typeof window === "undefined") return undefined;

    const lenis = new Lenis({
      autoRaf: true,
      smoothWheel: true,
      lerp: 0.11,
      duration: 1.0,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.0,
      allowNestedScroll: true,
      prevent: (node) =>
        Boolean(
          node?.closest?.(
            "textarea, select, [data-lenis-prevent], .elora-dropdown-menu, .eenroll-dropdown-menu, .ss-lightbox-backdrop, .et-modal-backdrop, .ac-video-backdrop, .elora-modal-backdrop"
          )
        ),
    });

    lenisRef.current = lenis;

    return () => {
      lenisRef.current = null;
      lenis.destroy();
    };
  }, []);

  // Scroll to hash anchor or top cleanly on route changes
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    if (hash) {
      const timer = setTimeout(() => {
        const target = document.querySelector(hash);
        if (target) {
          if (lenisRef.current && !prefersReduced) {
            lenisRef.current.scrollTo(target, { offset: -108 });
          } else {
            target.scrollIntoView({
              behavior: prefersReduced ? "auto" : "smooth",
              block: "start",
            });
          }
        }
      }, 120);
      return () => clearTimeout(timer);
    }

    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else if (typeof window !== "undefined" && window.scrollTo) {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
    return undefined;
  }, [pathname, hash]);

  // Subtle global viewport reveal for cards & headings across all User pages (never leaves blanks)
  useEffect(() => {
    const container = mainRef.current;
    if (!container || typeof IntersectionObserver === "undefined") {
      return undefined;
    }

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (prefersReduced) return undefined;

    const observed = new WeakSet();

    const sweep = () => {
      const nodes = container.querySelectorAll(
        ".up-heading, .up-eyebrow, .up-card, .elora-stat-box, .service-card, .elora-why-card"
      );
      nodes.forEach((el) => {
        if (observed.has(el)) return;
        observed.add(el);
        el.classList.add("elora-anim-target");

        const rect = el.getBoundingClientRect();
        if (rect.top <= window.innerHeight + 140) {
          el.classList.add("elora-anim-in");
        } else {
          io.observe(el);
        }
      });
    };

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("elora-anim-in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0, rootMargin: "140px 0px 140px 0px" }
    );

    sweep();

    const mo = new MutationObserver(() => sweep());
    mo.observe(container, { childList: true, subtree: true });

    const onScrollSafety = () => sweep();
    window.addEventListener("scroll", onScrollSafety, { passive: true });

    return () => {
      io.disconnect();
      mo.disconnect();
      window.removeEventListener("scroll", onScrollSafety);
    };
  }, [pathname]);

  return (
    <div className="elora-user-shell">
      <UserHeader />
      <div className="elora-user-main" ref={mainRef}>
        <div key={pathname} className="elora-route-stage">
          <Outlet />
        </div>
      </div>
      <UserFooter />
    </div>
  );
}
