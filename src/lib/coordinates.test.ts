import { describe, expect, it } from "vitest";
import {
  googleMapsUrl,
  parseCoordinateInput,
  parseCoordinates,
  parseCoordinateValue,
} from "./coordinates";

describe("parseCoordinates", () => {
  it("devuelve null cuando ambos campos están vacíos", () => {
    expect(parseCoordinates("", "")).toEqual({ ok: true, value: null });
  });

  it("acepta latitud y longitud con coma decimal", () => {
    expect(parseCoordinates("-29,9027", "-71,2519")).toEqual({
      ok: true,
      value: { latitude: -29.9027, longitude: -71.2519 },
    });
  });

  it("rechaza que falte uno de los dos valores", () => {
    expect(parseCoordinates("-29.9027", "")).toEqual({
      ok: false,
      error: "Completá latitud y longitud, o dejá ambas vacías.",
    });
  });

  it("rechaza coordenadas fuera de rango", () => {
    expect(parseCoordinates("91", "-71.2519")).toEqual({
      ok: false,
      error: "La latitud debe ser un número entre -90 y 90.",
    });
    expect(parseCoordinates("-29.9027", "181")).toEqual({
      ok: false,
      error: "La longitud debe ser un número entre -180 y 180.",
    });
  });

  it("rechaza texto que no es un número", () => {
    expect(parseCoordinates("-29.9abc", "-71.2")).toEqual({
      ok: false,
      error: "La latitud debe ser un número entre -90 y 90.",
    });
  });
});

describe("parseCoordinateValue", () => {
  it("acepta signos y decimales", () => {
    expect(parseCoordinateValue("+12.5", -90, 90)).toBe(12.5);
    expect(parseCoordinateValue("-12,5", -90, 90)).toBe(-12.5);
  });

  it("rechaza vacíos y valores fuera de rango", () => {
    expect(parseCoordinateValue("", -90, 90)).toBeNull();
    expect(parseCoordinateValue("90.1", -90, 90)).toBeNull();
  });
});

describe("parseCoordinateInput", () => {
  it("lee un par de coordenadas separado por coma", () => {
    expect(parseCoordinateInput("-29.902700, -71.251900")).toEqual({
      latitude: -29.9027,
      longitude: -71.2519,
    });
  });

  it("lee un par separado por espacio", () => {
    expect(parseCoordinateInput("-29.902700 -71.251900")).toEqual({
      latitude: -29.9027,
      longitude: -71.2519,
    });
  });

  it("lee la URL de Google Maps con @lat,lng", () => {
    expect(
      parseCoordinateInput(
        "https://www.google.com/maps/@-29.9027,-71.2519,17z/data=!3m1",
      ),
    ).toEqual({ latitude: -29.9027, longitude: -71.2519 });
  });

  it("lee la URL con el parámetro q", () => {
    expect(
      parseCoordinateInput(
        "https://www.google.com/maps/search/?api=1&query=-29.9027%2C-71.2519",
      ),
    ).toEqual({ latitude: -29.9027, longitude: -71.2519 });
    expect(
      parseCoordinateInput(
        "https://www.google.com/maps/search/?api=1&query=-29.9027,-71.2519",
      ),
    ).toEqual({ latitude: -29.9027, longitude: -71.2519 });
  });

  it("lee las coordenadas embebidas !3d!4d", () => {
    expect(
      parseCoordinateInput(
        "https://www.google.com/maps/place/Algo/data=!4m2!3d-29.9027!4d-71.2519",
      ),
    ).toEqual({ latitude: -29.9027, longitude: -71.2519 });
  });

  it("prioriza el punto exacto sobre el centro del mapa", () => {
    expect(
      parseCoordinateInput(
        "https://www.google.com/maps/place/Algo/@-29.9000,-71.2500,17z/data=!4m2!3d-29.9027!4d-71.2519",
      ),
    ).toEqual({ latitude: -29.9027, longitude: -71.2519 });
  });

  it("devuelve null con un enlace corto o texto inválido", () => {
    expect(parseCoordinateInput("https://maps.app.goo.gl/abc123")).toBeNull();
    expect(parseCoordinateInput("La Serena")).toBeNull();
    expect(parseCoordinateInput("")).toBeNull();
  });
});

describe("googleMapsUrl", () => {
  it("arma un enlace de búsqueda con las coordenadas", () => {
    expect(
      googleMapsUrl({ latitude: -29.9027, longitude: -71.2519 }),
    ).toBe(
      "https://www.google.com/maps/search/?api=1&query=-29.9027,-71.2519",
    );
  });
});
