export interface Coordinates {
  latitude: number;
  longitude: number;
}

export type CoordinatesInput =
  | { ok: true; value: Coordinates | null }
  | { ok: false; error: string };

const LATITUDE_MIN = -90;
const LATITUDE_MAX = 90;
const LONGITUDE_MIN = -180;
const LONGITUDE_MAX = 180;

/** Convierte un texto suelto en número, aceptando coma decimal. */
export function parseCoordinateValue(
  raw: string,
  min: number,
  max: number,
): number | null {
  const normalized = raw.trim().replace(",", ".");
  if (!/^[-+]?\d+(?:\.\d+)?$/.test(normalized)) {
    return null;
  }
  const value = Number(normalized);
  if (!Number.isFinite(value) || value < min || value > max) {
    return null;
  }
  return value;
}

/**
 * Lee los dos campos del formulario. Devuelve `null` cuando no hay ubicación,
 * y un error cuando falta un valor o alguno está fuera de rango.
 */
export function parseCoordinates(
  latitudeRaw: string,
  longitudeRaw: string,
): CoordinatesInput {
  const latitudeText = latitudeRaw.trim();
  const longitudeText = longitudeRaw.trim();

  if (!latitudeText && !longitudeText) {
    return { ok: true, value: null };
  }
  if (!latitudeText || !longitudeText) {
    return {
      ok: false,
      error: "Completá latitud y longitud, o dejá ambas vacías.",
    };
  }

  const latitude = parseCoordinateValue(
    latitudeText,
    LATITUDE_MIN,
    LATITUDE_MAX,
  );
  if (latitude === null) {
    return {
      ok: false,
      error: "La latitud debe ser un número entre -90 y 90.",
    };
  }

  const longitude = parseCoordinateValue(
    longitudeText,
    LONGITUDE_MIN,
    LONGITUDE_MAX,
  );
  if (longitude === null) {
    return {
      ok: false,
      error: "La longitud debe ser un número entre -180 y 180.",
    };
  }

  return { ok: true, value: { latitude, longitude } };
}

function fromMatches(
  match: RegExpMatchArray | null,
): Coordinates | null {
  if (!match) {
    return null;
  }
  const latitude = parseCoordinateValue(match[1], LATITUDE_MIN, LATITUDE_MAX);
  const longitude = parseCoordinateValue(
    match[2],
    LONGITUDE_MIN,
    LONGITUDE_MAX,
  );
  if (latitude === null || longitude === null) {
    return null;
  }
  return { latitude, longitude };
}

// El orden importa: !3d!4d identifica el punto exacto del lugar, mientras que
// @lat,lng es el centro del mapa y puede estar corrido unos metros.
const URL_PATTERNS = [
  /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/,
  /[?&](?:q|ll|query|destination|center)=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/i,
  /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/,
  /geo:(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/i,
];

const PAIR_PATTERNS = [
  /^\(?\s*(-?\d+(?:[.,]\d+)?)\s*[,;]\s*(-?\d+(?:[.,]\d+)?)\s*\)?$/,
  /^\(?\s*(-?\d+(?:[.,]\d+)?)\s+(-?\d+(?:[.,]\d+)?)\s*\)?$/,
];

/**
 * Acepta "lat, lng" o un enlace de Google Maps que ya tenga las coordenadas
 * (por ejemplo, al abrir "Compartir" o copiar la URL del navegador).
 */
export function parseCoordinateInput(raw: string): Coordinates | null {
  const text = raw.trim().replace(/%2C/gi, ",").replace(/%20/gi, " ");
  if (!text) {
    return null;
  }

  for (const pattern of URL_PATTERNS) {
    const coordinates = fromMatches(text.match(pattern));
    if (coordinates) {
      return coordinates;
    }
  }

  for (const pattern of PAIR_PATTERNS) {
    const coordinates = fromMatches(text.match(pattern));
    if (coordinates) {
      return coordinates;
    }
  }

  return null;
}

export function googleMapsUrl({ latitude, longitude }: Coordinates): string {
  return `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
}
