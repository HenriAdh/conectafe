"use client";

import { useRef, useEffect } from "react";
import { useMapsLoaded } from "./maps-provider";

interface MapProps {
  center: { lat: number; lng: number };
  title?: string;
  className?: string;
}

export function Map({ center, title, className = "h-64 w-full" }: MapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const instanceRef = useRef<google.maps.Map | null>(null);
  const { loaded } = useMapsLoaded();

  useEffect(() => {
    if (!loaded || !mapRef.current) return;

    if (!instanceRef.current) {
      instanceRef.current = new google.maps.Map(mapRef.current, {
        center,
        zoom: 15,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: true,
      });

      new google.maps.Marker({
        position: center,
        map: instanceRef.current,
        title: title || "Localização",
      });
    } else {
      instanceRef.current.setCenter(center);
    }
  }, [loaded, center, title]);

  return (
    <div ref={mapRef} className={`rounded-xl ${className}`}>
      {!loaded && (
        <div className="flex h-full items-center justify-center text-sm text-zinc-400">
          Carregando mapa...
        </div>
      )}
    </div>
  );
}
