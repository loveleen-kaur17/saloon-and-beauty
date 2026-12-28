import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function useScrollReveal(containerRef, selector, deps = []) {
  useEffect(() => {
    const root = containerRef?.current;
    if (!root) return undefined;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    if (prefersReduced) return undefined;

    const targets = root.querySelectorAll(selector);
    if (!targets.length) return undefined;

    const ctx = gsap.context(() => {
      gsap.from(targets, {
        y: 18,
        duration: 0.55,
        stagger: 0.06,
        ease: "power2.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: root,
          start: "top 98%",
          once: true,
        },
      });
    }, containerRef);

    ScrollTrigger.refresh();
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
