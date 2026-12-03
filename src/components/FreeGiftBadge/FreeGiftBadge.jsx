"use client";

import { FiGift } from "react-icons/fi";

import { useFreeGift } from "@/hooks/useFreeGift";
import styles from "./FreeGiftBadge.module.css";

/**
 * @param {{ variant?: "card" | "pdp" | "video" }} props
 */
export default function FreeGiftBadge({ variant = "card" }) {
  const gift = useFreeGift();
  if (!gift?.title) return null;

  const className =
    variant === "pdp"
      ? styles.pdp
      : variant === "video"
        ? styles.video
        : styles.card;

  const iconSize = variant === "pdp" ? 14 : 12;

  return (
    <div className={className}>
      <FiGift size={iconSize} aria-hidden="true" />
      <span>{gift.title}</span>
    </div>
  );
}