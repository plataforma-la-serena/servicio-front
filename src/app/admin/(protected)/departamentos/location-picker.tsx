"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef, useState } from "react";
import type {
  LeafletMouseEvent,
  Map as LeafletMap,
  Marker,
} from "leaflet";
import {
  createMapPin,
  LA_SERENA_CENTER,
  MAP_ATTRIBUTION,
  MAP_TILE_URL,
} from "@/lib/map-config";
import {
  googleMapsUrl,
  parseCoordinateInput,
  parseCoordinates,
} from "@/lib/coordinates";

interface LocationPickerProps {
  initialLatitude: number | null;
  initialLongitude: number | null;
}

export function LocationPicker({
  initialLatitude,
  initialLongitude,
}: LocationPickerProps) {
  const [latitudeText, setLatitudeText] = useState(
    initialLatitude === null ? "" : String(initialLatitude),
  );
  const [longitudeText, setLongitudeText] = useState(
    initialLongitude === null ? "" : String(initialLongitude),
  );
  const [pasteValue, setPasteValue] = useState("");
  const [pasteError, setPasteError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markerRef = useRef<Marker | null>(null);

  const coordinates = parseCoordinates(latitudeText, longitudeText);
  const location = coordinates.ok ? coordinates.value : null;
  const locationError = coordinates.ok ? null : coordinates.error;
  const hasAnyValue =
    latitudeText.trim() !== "" || longitudeText.trim() !== "";

  useEffect(() => {
    let cancelled = false;
    let map: LeafletMap | null = null;

    async function mount() {
      const L = (await import("leaflet")).default;
      if (cancelled || !containerRef.current) {
        return;
      }

      map = L.map(containerRef.current, {
        center: [LA_SERENA_CENTER.latitude, LA_SERENA_CENTER.longitude],
        zoom: 13,
        scrollWheelZoom: false,
      });

      L.tileLayer(MAP_TILE_URL, {
        attribution: MAP_ATTRIBUTION,
        maxZoom: 19,
      }).addTo(map);

      map.on("click", (event: LeafletMouseEvent) => {
        setLatitudeText(event.latlng.lat.toFixed(6));
        setLongitudeText(event.latlng.lng.toFixed(6));
        setPasteError(null);
      });

      mapRef.current = map;
      setReady(true);
      requestAnimationFrame(() => map?.invalidateSize());
    }

    void mount().catch(() => undefined);

    return () => {
      cancelled = true;
      map?.remove();
      map = null;
      mapRef.current = null;
      markerRef.current = null;
      setReady(false);
    };
  }, []);

  useEffect(() => {
    if (!ready) {
      return;
    }
    const map = mapRef.current;
    if (!map) {
      return;
    }

    if (!location) {
      markerRef.current?.remove();
      markerRef.current = null;
      return;
    }

    void import("leaflet").then(({ default: L }) => {
      const currentMap = mapRef.current;
      if (!currentMap) {
        return;
      }

      const point: [number, number] = [
        location.latitude,
        location.longitude,
      ];

      if (markerRef.current) {
        markerRef.current.setLatLng(point);
      } else {
        markerRef.current = L.marker(point, {
          icon: createMapPin(L),
          title: "Ubicación del departamento",
        }).addTo(currentMap);
      }

      if (!currentMap.getBounds().contains(point)) {
        currentMap.setView(point, 15);
      }
    });
  }, [ready, location?.latitude, location?.longitude]);

  function applyPastedCoordinates() {
    const parsed = parseCoordinateInput(pasteValue);
    if (!parsed) {
      setPasteError(
        'No pudimos leer las coordenadas. Probá con "-29.902700, -71.251900" o con la URL completa de Google Maps. Si el enlace es corto (maps.app.goo.gl), abrilo y copiá las coordenadas.',
      );
      return;
    }

    setLatitudeText(String(parsed.latitude));
    setLongitudeText(String(parsed.longitude));
    setPasteValue("");
    setPasteError(null);
  }

  function clearLocation() {
    setLatitudeText("");
    setLongitudeText("");
    setPasteValue("");
    setPasteError(null);
  }

  return (
    <section className="location-editor" aria-labelledby="af-location-title">
      <div className="location-editor-head">
        <div>
          <h2 className="editor-label" id="af-location-title">
            Ubicación en el mapa
          </h2>
          <p className="form-hint">
            Hacé clic en el mapa o pegá las coordenadas de Google Maps. Si el
            departamento no tiene ubicación, dejá los campos vacíos.
          </p>
        </div>
        {location && (
          <a
            className="text-link"
            href={googleMapsUrl(location)}
            target="_blank"
            rel="noopener noreferrer"
          >
            Ver en Google Maps
          </a>
        )}
      </div>

      <div className="location-editor-grid">
        <div className="location-map-wrap">
          <div
            ref={containerRef}
            className="apartment-map-canvas location-picker-canvas"
            role="region"
            aria-label="Mapa para marcar la ubicación del departamento"
          />
          {!ready && (
            <span className="location-map-loading">Cargando mapa…</span>
          )}
        </div>

        <div className="location-fields">
          <div className="location-field-row">
            <label className="location-field">
              <span className="editor-label">Latitud</span>
              <input
                className="input"
                inputMode="decimal"
                value={latitudeText}
                onChange={(event) => setLatitudeText(event.target.value)}
                placeholder="-29.902700"
              />
            </label>

            <label className="location-field">
              <span className="editor-label">Longitud</span>
              <input
                className="input"
                inputMode="decimal"
                value={longitudeText}
                onChange={(event) => setLongitudeText(event.target.value)}
                placeholder="-71.251900"
              />
            </label>
          </div>

          <label className="location-field">
            <span className="editor-label">Pegar desde Google Maps</span>
            <input
              className="input"
              value={pasteValue}
              onChange={(event) => {
                setPasteValue(event.target.value);
                setPasteError(null);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  applyPastedCoordinates();
                }
              }}
              placeholder="-29.902700, -71.251900"
            />
          </label>

          <div className="location-actions">
            <button
              className="text-link"
              type="button"
              onClick={applyPastedCoordinates}
              disabled={!pasteValue.trim()}
            >
              Usar estas coordenadas
            </button>
            <button
              className="text-link text-link-danger"
              type="button"
              onClick={clearLocation}
              disabled={!hasAnyValue && !pasteValue}
            >
              Quitar ubicación
            </button>
          </div>

          {pasteError && (
            <p className="form-error" role="alert">
              {pasteError}
            </p>
          )}
          {locationError && (
            <p className="form-error" role="alert">
              {locationError}
            </p>
          )}
          {location && (
            <p className="form-hint">
              Ubicación marcada: {location.latitude}, {location.longitude}
            </p>
          )}
        </div>
      </div>

      <input type="hidden" name="latitude" value={latitudeText} />
      <input type="hidden" name="longitude" value={longitudeText} />
    </section>
  );
}
