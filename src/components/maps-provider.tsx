"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

type MapsContextValue = {
  loaded: boolean;
  error: string | null;
};

const MapsContext = createContext<MapsContextValue>({
  loaded: false,
  error: null,
});

export function useMapsLoaded() {
  return useContext(MapsContext);
}

export function MapsProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<MapsContextValue>({
    loaded: false,
    error: null,
  });

  useEffect(() => {
    if (typeof google !== "undefined") {
      setState({ loaded: true, error: null });
      return;
    }

    const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!key) {
      setState({ loaded: false, error: "Chave da API Google Maps não configurada." });
      return;
    }

    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${key}&libraries=places&loading=async`;
    script.async = true;
    script.defer = true;

    script.onload = () => {
      setState({ loaded: true, error: null });
    };
    script.onerror = () => {
      setState({ loaded: false, error: "Falha ao carregar Google Maps." });
    };

    document.head.appendChild(script);

    return () => {
      script.remove();
    };
  }, []);

  return <MapsContext.Provider value={state}>{children}</MapsContext.Provider>;
}
