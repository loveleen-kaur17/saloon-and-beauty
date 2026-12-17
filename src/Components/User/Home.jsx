import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import AboutSection from "./AboutSection";
import BeautyAcademy from "./BeautyAcademy";
import ContactUs from "./Contactus";
import CustomerReviews from "./CustomerReviews";
import HeroSection from "./HeroSection";
import Services from "./Services";
import WhyChooseUs from "./WhyChooseUs";

gsap.registerPlugin(ScrollTrigger);

export default function Home() {
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    if (prefersReduced) return undefined;

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    });

    lenis.on("scroll", ScrollTrigger.update);

    let rafId;
    const raf = (time) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return (
    <main className="glow-home">
      <HeroSection />
      <AboutSection />
      <WhyChooseUs />
      <Services />
      <BeautyAcademy />
      <CustomerReviews />
      <ContactUs />
    </main>
  );
}
