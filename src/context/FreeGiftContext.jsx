"use client";

import { createContext, useContext, useEffect, useState } from "react";

import { fetchFreeGift } from "@/services/freeGiftService";

const FreeGiftContext = createContext(null);

export function FreeGiftProvider({ children }) {
  const [gift, setGift] = useState(null);
  const [loaded, setLoaded] = useState(false);

  const refresh = (fresh = false) =>
    fetchFreeGift({ fresh }).then((data) => {
      setGift(data);
      setLoaded(true);
      return data;
    });

  useEffect(() => {
    let active = true;
    refresh(false).catch(() => {
      if (active) setLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <FreeGiftContext.Provider value={{ gift, loaded, refresh }}>
      {children}
    </FreeGiftContext.Provider>
  );
}

export function useFreeGiftContext() {
  return useContext(FreeGiftContext);
}