"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import useScrollReveal from "@/hooks/useScrollReveal";
import styles from "./ShopCollectionBanner.module.css";

export default function ShopCollectionBanner() {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const [revealRef, textVisible] = useScrollReveal({ threshold: 0.2 });

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduceMotion) return undefined;

    const tryPlay = () => {
      if (document.hidden) return;
      const paused = video.paused;
      if (!paused) return;
      video.play().catch(() => {});
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          tryPlay();
        } else {
          video.pause();
        }
      },
      { threshold: [0, 0.08, 0.2, 0.5], rootMargin: "80px 0px" },
    );

    observer.observe(video);

    video.addEventListener("canplay", tryPlay);
    video.addEventListener("loadeddata", tryPlay);

    const syncOnLoad = () => {
      const rect = video.getBoundingClientRect();
      const inView =
        rect.top < window.innerHeight && rect.bottom > 0 && rect.width > 0;
      if (inView) tryPlay();
    };
    const rafId = requestAnimationFrame(syncOnLoad);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      video.removeEventListener("canplay", tryPlay);
      video.removeEventListener("loadeddata", tryPlay);
      video.pause();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className={styles.section}
      aria-labelledby="collection-banner-title"
    >
      <div className={styles.backdrop} aria-hidden="true" />
      <div
        ref={revealRef}
        className={`container ${styles.content} ${
          textVisible ? styles.textVisible : ""
        }`}
      >
        <p className={`${styles.eyebrow} ${styles.revealItem}`}>
          The ChaklaDekho Collection
        </p>
        <h2
          id="collection-banner-title"
          className={`${styles.title} ${styles.revealItem}`}
        >
          Everything your kitchen needs, in one place
        </h2>
        <p className={`${styles.copy} ${styles.revealItem}`}>
          Discover thoughtfully selected tools made for everyday Indian cooking.
        </p>
        <div className={styles.videoFrame}>
          <video
            ref={videoRef}
            className={styles.video}
            src="/assets/videos/ctavideo.mp4"
            muted
            loop
            playsInline
            autoPlay
            preload="auto"
            aria-label="ChaklaDekho kitchen collection"
          />
        </div>
        <Link href="/shop" className={`${styles.cta} ${styles.revealItem}`}>
          Explore All Products
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}
