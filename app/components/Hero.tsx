"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import dynamic from "next/dynamic";
import { getAge } from "@/app/lib/data";
import SplitReveal from "./SplitReveal";
import Magnetic from "./Magnetic";

const HeroBackground = dynamic(() => import("./HeroBackground"), {
  ssr: false,
});

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

export default function Hero() {
  const age = getAge();
  const sectionRef = useRef<HTMLElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!sectionRef.current || !innerRef.current) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const tween = gsap.to(innerRef.current, {
        y: -120,
        opacity: 0.15,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: 0.6,
        },
      });
      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative pt-32 pb-24 md:pt-44 md:pb-32 overflow-hidden"
    >
      {/* Subtle architectural drafting grid */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(10,10,10,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(10,10,10,0.035)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_40%,black_40%,transparent_100%)]"
      />

      <div
        ref={innerRef}
        className="relative z-10 mx-auto max-w-6xl px-6 grid lg:grid-cols-12 gap-10 lg:gap-8 items-center"
      >
        <div className="lg:col-span-7">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-border bg-card/90 px-3.5 py-1.5 text-[11px] font-mono uppercase tracking-[0.14em] text-muted"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
            <span>Yangon, MM · Software Engineer</span>
          </motion.div>

          <SplitReveal
            as="h1"
            splitBy="lines"
            delay={0.08}
            duration={1}
            stagger={0.09}
            className="max-w-3xl text-5xl md:text-7xl leading-[1.01] tracking-tight font-medium"
          >
            Full-stack developer,{" "}
            <span className="font-display italic text-muted">system-design</span>{" "}
            at heart.
          </SplitReveal>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 max-w-xl text-[17px] leading-relaxed text-muted"
          >
            I&apos;m Naing — a {age}-year-old developer from Yangon. Backend-focused
            full stack at Supacart, where I{" "}
            <span className="font-display italic text-foreground">lead</span>{" "}
            the SupaGym and Mingalar Trip products end-to-end: web, mobile, API,
            deployments, and CI/CD.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="mt-10 flex flex-col sm:flex-row items-start sm:items-center gap-3"
          >
            <Magnetic>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 bg-foreground text-background rounded-full px-5 py-3 text-[14px] font-medium hover:opacity-90 transition-opacity"
              >
                Get in touch
                <span aria-hidden>→</span>
              </Link>
            </Magnetic>
            <Magnetic>
              <a
                href="/naing-aung-zaw-cv.pdf"
                download="naing-aung-zaw-cv.pdf"
                className="inline-flex items-center gap-2 border border-border bg-card rounded-full px-5 py-3 text-[14px] font-medium hover:bg-foreground hover:text-background transition-colors"
              >
                Download CV
                <span aria-hidden>↓</span>
              </a>
            </Magnetic>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5"
        >
          <HeroBackground />
        </motion.div>
      </div>
    </section>
  );
}
