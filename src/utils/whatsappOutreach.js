import { BRAND } from "@/utils/constants";
import { SITE_NAME, SITE_URL } from "@/utils/seo";

export function normalizePhoneForWhatsApp(phone) {
  if (!phone) return null;
  const digits = String(phone).replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return digits;
  if (digits.length === 11 && digits.startsWith("0")) return `91${digits.slice(1)}`;
  return digits.length >= 10 ? digits : null;
}

export function isPromoLive(promo) {
  if (!promo?.is_active) return false;
  const today = new Date().toISOString().slice(0, 10);
  if (promo.valid_from && today < promo.valid_from) return false;
  if (promo.valid_to && today > promo.valid_to) return false;
  return true;
}

export function filterLivePromos(promos = []) {
  return promos.filter(isPromoLive);
}

function promoOfferLine(promo) {
  const offer =
    promo.action_type === "free_shipping"
      ? "free shipping"
      : `${promo.percent_value || 0}% off`;
  const who = promo.audience === "new_users" ? " on your first order" : "";
  const validTo = promo.valid_to
    ? new Date(`${promo.valid_to}T00:00:00`).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";
  let line = `Use code *${promo.code}* for ${offer}${who}.`;
  if (validTo) line += ` Valid till ${validTo}.`;
  return line;
}

/**
 * @param {{ customerName?: string, gift?: { enabled?: boolean, is_active?: boolean, title?: string }, promos?: object[] }} opts
 */
export function buildCustomerWhatsAppMessage({
  customerName,
  gift,
  promos = [],
}) {
  const name = (customerName || "").trim();
  const greeting = name ? `Hi ${name},` : "Hi,";
  const lines = [
    greeting,
    "",
    `Greetings from *${SITE_NAME}* — ${BRAND.tagline}!`,
    "",
    "We bring you quality kitchen essentials — chakla, tawa, belan, utensils & more — delivered across India.",
    "",
    `Shop here: ${SITE_URL}/shop`,
  ];

  const giftOn =
    gift &&
    (gift.enabled ||
      (gift.is_active && (gift.title || "").trim().length > 0));
  const giftTitle = (gift?.title || "").trim();
  if (giftOn && giftTitle) {
    lines.push("", `🎁 *Free gift with your order:* ${giftTitle}`);
  }

  const live = filterLivePromos(promos);
  if (live.length) {
    lines.push("", "*Active offers right now:*");
    live.forEach((p) => lines.push(`• ${promoOfferLine(p)}`));
  }

  lines.push(
    "",
    "Reply here if you need help choosing a product — we're happy to assist!",
    "",
    `— Team ${SITE_NAME}`,
  );

  return lines.join("\n");
}

export function buildWhatsAppChatUrl(phone, message) {
  const waPhone = normalizePhoneForWhatsApp(phone);
  if (!waPhone) return null;
  const text = encodeURIComponent(message || "");
  return `https://wa.me/${waPhone}?text=${text}`;
}