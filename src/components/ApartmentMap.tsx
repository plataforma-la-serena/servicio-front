"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import type { Map as LeafletMap } from "leaflet";
import {
  createMapPin,
  MAP_ATTRIBUTION,
  MAP_TILE_URL,
} from "@/lib/map-config";

interface ApartmentMapProps {
  latitude: number;
  longitude: number;
  title: string;
}

export function ApartmentMap({
  latitude,
  longitude,
  title,
}: ApartmentMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    let map: LeafletMap | null = null;

    async function mount() {
      const L = (await import("leaflet")).default;
      if (cancelled || !containerRef.current) {
        return;
      }

      map = L.map(containerRef.current, {
        center: [latitude, longitude],
        zoom: 15,
        scrollWheelZoom: false,
      });

      L.tileLayer(MAP_TILE_URL, {
        attribution: MAP_ATTRIBUTION,
        maxZoom: 19,
      }).addTo(map);

      L.marker([latitude, longitude], {
        icon: createMapPin(L),
        title,
        alt: title,
      }).addTo(map);

      map.invalidateSize();
    }

    void mount().catch(() => undefined);

    return () => {
      cancelled = true;
      map?.remove();
      map = null;
    };
  }, [latitude, longitude, title]);

  return (
    <div
      ref={containerRef}
      className="apartment-map-canvas"
      role="region"
      aria-label={`Mapa de ubicación de ${title}`}
    />
  );
}
