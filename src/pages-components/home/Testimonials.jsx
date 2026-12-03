"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { FiChevronLeft, FiChevronRight, FiStar, FiX } from "react-icons/fi";

import {
  GOOGLE_REVIEWS_URL,
  REVIEW_VIDEOS,
  TEXT_REVIEWS,
} from "./testimonialsData";
import styles from "./Testimonials.module.css";

function StarRating({ rating }) {
  return (
    <div className={styles.stars}>
      {Array.from({ length: 5 }).map((_, i) => (
        <FiStar
          key={i}
          fill={i < rating ? "var(--color-gold)" : "none"}
          color="var(--color-gold)"
          size={14}
        />
      ))}
    </div>
  );
}

function ReviewTextCard({ review, onViewMore }) {
  const textRef = useRef(null);
  const [overflows, setOverflows] = useState(false);

  const measure = useCallback(() => {
    const el = textRef.current;
    if (!el) return;
    setOverflows(el.scrollHeight > el.clientHeight + 2);
  }, []);

  useLayoutEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure, review.text]);

  return (
    <article className={styles.card}>
      <StarRating rating={review.rating} />
      <div ref={textRef} className={styles.textClip}>
        <p className={styles.text}>
          &ldquo;{review.text}&rdquo;
        </p>
      </div>
      {overflows ? (
        <button
          type="button"
          className={styles.viewMoreBtn}
          onClick={() => onViewMore(review)}
        >
          View more
        </button>
      ) : (
        <span className={styles.viewMorePlaceholder} aria-hidden />
      )}
      <div className={styles.author}>
        <div>
          <strong>{review.name}</strong>
          {review.location ? <span>{review.location}</span> : null}
        </div>
      </div>
    </article>
  );
}

function CarouselRow({ children, ariaLabel, centerDesktop = false }) {
  const scrollRef = useRef(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  const updateEdges = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setEdges({
      start: el.scrollLeft <= 2,
      end: el.scrollLeft >= maxScroll - 2,
    });
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return undefined;
    updateEdges();
    el.addEventListener("scroll", updateEdges, { passive: true });
    window.addEventListener("resize", updateEdges);
    return () => {
      el.removeEventListener("scroll", updateEdges);
      window.removeEventListener("resize", updateEdges);
    };
  }, [updateEdges, children]);

  const scroll = (dir) => {
    const el = scrollRef.current;
    if (!el) return;
    const step = Math.max(el.clientWidth * 0.85, 280);
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  const hasOverflow = !(edges.start && edges.end);

  return (
    <div className={styles.rowWrap}>
      {hasOverflow ? (
        <>
          <button
            type="button"
            className={`${styles.navBtn} ${styles.navPrev}`}
            onClick={() => scroll(-1)}
            disabled={edges.start}
            aria-label={`Previous ${ariaLabel}`}
          >
            <FiChevronLeft size={22} />
          </button>
          <button
            type="button"
            className={`${styles.navBtn} ${styles.navNext}`}
            onClick={() => scroll(1)}
            disabled={edges.end}
            aria-label={`Next ${ariaLabel}`}
          >
            <FiChevronRight size={22} />
          </button>
        </>
      ) : null}
      <div
        className={`${styles.row} ${
          centerDesktop && !hasOverflow ? styles.rowCentered : ""
        }`}
        ref={scrollRef}
        aria-label={ariaLabel}
      >
        {children}
      </div>
    </div>
  );
}

function ReviewModal({ review, onClose }) {
  useLayoutEffect(() => {
    if (!review) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [review, onClose]);

  if (!review) return null;

  return (
    <div
      className={styles.modalBackdrop}
      role="presentation"
      onClick={onClose}
    >
      <div
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className={styles.modalClose}
          onClick={onClose}
          aria-label="Close review"
        >
          <FiX size={22} />
        </button>
        <StarRating rating={review.rating} />
        <h3 id="review-modal-title" className={styles.modalName}>
          {review.name}
        </h3>
        {review.location ? (
          <p className={styles.modalLocation}>{review.location}</p>
        ) : null}
        <p className={styles.modalText}>{review.text}</p>
      </div>
    </div>
  );
}

export default function Testimonials() {
  const [modalReview, setModalReview] = useState(null);

  return (
    <section className={`section ${styles.wrap}`}>
      <div className="container">
        <h2 className="section-title">Our Happy Customers</h2>
        <p className="section-subtitle">
          Real voices from kitchens across India
        </p>

        <div className={styles.videoRow}>
          <h3 className={styles.rowLabel}>Video reviews</h3>
          <CarouselRow ariaLabel="video reviews" centerDesktop>
            {REVIEW_VIDEOS.map((src, index) => (
              <div key={src} className={styles.videoSlide}>
                <video
                  className={styles.video}
                  controls
                  playsInline
                  preload="metadata"
                  aria-label={`Customer video review ${index + 1}`}
                >
                  <source src={src} type="video/mp4" />
                </video>
              </div>
            ))}
          </CarouselRow>
        </div>

        <div className={styles.textRow}>
          <h3 className={styles.rowLabel}>What they wrote</h3>
          <CarouselRow ariaLabel="text reviews">
            {TEXT_REVIEWS.map((review) => (
              <div
                key={`${review.name}-${review.text.slice(0, 24)}`}
                className={styles.textSlide}
              >
                <ReviewTextCard
                  review={review}
                  onViewMore={setModalReview}
                />
              </div>
            ))}
          </CarouselRow>
        </div>

        <p className={styles.googleCta}>
          Our reviews are real. You can check and review them from here —{" "}
          <a
            href={GOOGLE_REVIEWS_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            click here
          </a>
          .
        </p>
      </div>

      <ReviewModal review={modalReview} onClose={() => setModalReview(null)} />
    </section>
  );
}