import { OG_IMAGE, pageMetadata } from "@/utils/seo";

/** Same OG image as homepage so /shop link previews correctly in WhatsApp, etc. */
export const metadata = pageMetadata({
  title: "Kitchen Essentials — Chakla, Tawa, Belan & More",
  description:
    "ChaklaDekho — shop chakla, tawa, belan, serving spoons, spatulas, and mortar & pestle. Quality kitchen essentials with free shipping across India.",
  path: "/shop",
  image: OG_IMAGE,
});

export default function ShopLayout({ children }) {
  return children;
}