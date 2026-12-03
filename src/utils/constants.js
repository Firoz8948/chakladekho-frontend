export const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8000/api/v1";

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const RAZORPAY_KEY_ID = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "";

export const BRAND = {
  name: "ChaklaDekho",
  tagline: "Kitchen Essentials for Every Home",
  phone: "+91 96991 64131",
  whatsapp: "919699164131",
  whatsappDisplay: "+91 96991 64131",
  email: "brjangu29@gmail.com",
  address:
    "Umadevi mandir, Umrale, Samel Pada, Nalasopara West, Vasai-Virar, Maharashtra 401203",
  /** Parent brand behind ChaklaDekho */
  legalEntity: "PrimeCraft",
  brandOf: "A brand of PrimeCraft",
  packagedBy: "ChaklaDekho",
  hours: "Daily: 9:00 AM - 8:00 PM",
  mapsUrl: "https://maps.app.goo.gl/6vu33aYvzsYzrq4YA",
  instagram: "https://www.instagram.com/chakladekho1/",
};

export const ASSETS = {
  logo: "/assets/images/logo/logo.svg",
  icon: "/assets/images/logo/icon.svg",
  ogImage: "/assets/images/logo/ogimage.webp",
  packageBox: "/assets/images/package-box.webp",
  heroVideo: "/assets/videos/hero.mp4",
  heroBanner: "/assets/images/banners/herobanner.webp",
  aboutStory: "/assets/images/banners/about.webp",
  owner: "/assets/images/banners/owner.jpeg",
  images: {
    banners: "/assets/images/banners",
    products: "/assets/images/products",
    icons: "/assets/images/icons",
    logo: "/assets/images/logo",
  },
  videos: "/assets/videos",
};

export const CATEGORIES = [
  { name: "Chakla", slug: "chakla" },
  { name: "Tawa", slug: "tawa" },
  { name: "Belan / Rolling Pin", slug: "belan-rolling-pin" },
  { name: "Serving Spoon", slug: "serving-spoon" },
  { name: "Spatula", slug: "spatula" },
  { name: "Mortar and Pestle", slug: "mortar-and-pestle" },
];

export const ORDER_STATUS = [
  "pending",
  "accepted",
  "picked_up",
  "shipped",
  "delivered",
  "cancelled",
];

/** Admin-only internal statuses (shown on admin orders UI). */
export const ADMIN_ORDER_STATUS = [
  "pending",
  "accepted",
  "sent_to_shadowfax",
  "picked_up",
  "shipped",
  "delivered",
  "cancelled",
];

export const ORDER_STATUS_LABELS = {
  pending: "Pending",
  accepted: "Accepted",
  sent_to_shadowfax: "Sent to Shadowfax",
  picked_up: "Picked up",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
  confirmed: "Accepted",
  processing: "Pending",
};

export function formatOrderStatus(status, { admin = false } = {}) {
  const key = (status || "pending").toLowerCase();
  if (!admin && key === "sent_to_shadowfax") return "Accepted";
  return ORDER_STATUS_LABELS[key] || key.replace(/_/g, " ");
}

export const FREE_SHIPPING_THRESHOLD = 0;
export const FLAT_SHIPPING_CHARGE = 0;

export const TOKEN_COOKIE = "access_token";
export const CART_STORAGE_KEY = "chakladkho_cart";
export const LAST_ORDER_KEY = "chakladkho_last_order";
