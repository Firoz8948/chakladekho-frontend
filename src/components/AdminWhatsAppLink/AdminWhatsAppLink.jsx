"use client";

import { FaWhatsapp } from "react-icons/fa";

import {
  buildCustomerWhatsAppMessage,
  buildWhatsAppChatUrl,
} from "@/utils/whatsappOutreach";
import styles from "./AdminWhatsAppLink.module.css";

/**
 * Opens WhatsApp Web / app with a pre-filled brand + offers message (editable before send).
 */
export default function AdminWhatsAppLink({
  phone,
  customerName,
  gift,
  promos,
  className = "",
  iconSize = 18,
  onClick,
}) {
  const href = buildWhatsAppChatUrl(
    phone,
    buildCustomerWhatsAppMessage({ customerName, gift, promos }),
  );

  if (!href) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`${styles.link} ${className}`.trim()}
      aria-label={`WhatsApp ${customerName || phone}`}
      title="Open WhatsApp with a pre-filled message"
      onClick={(e) => {
        e.stopPropagation();
        onClick?.(e);
      }}
    >
      <FaWhatsapp size={iconSize} aria-hidden />
    </a>
  );
}