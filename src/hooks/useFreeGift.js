"use client";

import { useEffect, useState } from "react";

import { useFreeGiftContext } from "@/context/FreeGiftContext";
import { fetchFreeGift } from "@/services/freeGiftService";

export function useFreeGift() {
  const ctx = useFreeGiftContext();
  const [solo, setSolo] = useState(null);

  useEffect(() => {
    if (ctx) return undefined;
    let active = true;
    fetchFreeGift().then((data) => {
      if (active) setSolo(data);
    });
    return () => {
      active = false;
    };
  }, [ctx]);

  if (ctx) return ctx.gift;
  return solo;
}