import type { DivIcon } from "leaflet";

export const MAP_TILE_URL =
  "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";

export const MAP_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

export const LA_SERENA_CENTER = {
  latitude: -29.9027,
  longitude: -71.2519,
};

export function createMapPin(
  L: typeof import("leaflet"),
): DivIcon {
  return L.divIcon({
    className: "apartment-map-pin",
    html: '<span class="apartment-map-pin-dot"></span>',
    iconSize: [26, 26],
    iconAnchor: [13, 26],
    popupAnchor: [0, -26],
  });
}
