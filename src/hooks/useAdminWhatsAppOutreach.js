import { useEffect, useState } from "react";

import { getAdminFreeGift, getAdminPromoCodes } from "@/services/adminService";

/**
 * Loads store-wide free gift + promo codes for admin WhatsApp outreach messages.
 */
export function useAdminWhatsAppOutreach() {
  const [gift, setGift] = useState(null);
  const [promos, setPromos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      getAdminFreeGift().then((r) => r.data).catch(() => null),
      getAdminPromoCodes().then((r) => r.data || []).catch(() => []),
    ])
      .then(([giftData, promoList]) => {
        if (!active) return;
        setGift(giftData);
        setPromos(promoList);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { gift, promos, loading };
}