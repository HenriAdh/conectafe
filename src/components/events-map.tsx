"use client";

import { useRef, useEffect } from "react";
import { useMapsLoaded } from "./maps-provider";

interface EventPin {
  id: string;
  title: string;
  lat: number;
  lng: number;
}

interface EventsMapProps {
  events: EventPin[];
  className?: string;
}

export function EventsMap({ events, className = "h-80 w-full" }: EventsMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const instanceRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);
  const { loaded } = useMapsLoaded();

  useEffect(() => {
    if (!loaded || !mapRef.current || events.length === 0) return;

    const bounds = new google.maps.LatLngBounds();

    if (!instanceRef.current) {
      instanceRef.current = new google.maps.Map(mapRef.current, {
        zoom: 12,
        mapTypeControl: false,
        streetViewControl: false,
      });
    }

    markersRef.current.forEach((m) => m.setMap(null));
    markersRef.current = [];

    events.forEach((event) => {
      const pos = new google.maps.LatLng(event.lat, event.lng);
      bounds.extend(pos);

      const marker = new google.maps.Marker({
        position: pos,
        map: instanceRef.current!,
        title: event.title,
      });

      marker.addListener("click", () => {
        window.location.href = `/events/${event.id}`;
      });

      markersRef.current.push(marker);
    });

    instanceRef.current.fitBounds(bounds);
  }, [loaded, events]);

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
