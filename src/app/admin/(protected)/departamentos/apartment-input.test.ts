import { describe, expect, it } from "vitest";
import { readApartmentInput } from "./apartment-input";

function apartmentForm(extra: Record<string, string> = {}): FormData {
  const formData = new FormData();
  formData.set("title", "Dpto. Edita Piso 1");
  formData.set("description", "Departamento con tres dormitorios y balcón.");
  formData.set("pricePerNight", "45000");
  formData.set("capacity", "5");
  formData.set("features", "Wi-Fi, Balcón");
  formData.set("images", "/media/12345678-abcd");
  formData.set("coverIndex", "0");
  formData.set("isActive", "on");

  for (const [key, value] of Object.entries(extra)) {
    formData.set(key, value);
  }

  return formData;
}

describe("readApartmentInput location", () => {
  it("guarda latitud y longitud cuando están completas", () => {
    const input = readApartmentInput(
      apartmentForm({ latitude: "-29.9027", longitude: "-71.2519" }),
    );

    expect(input?.latitude).toBe(-29.9027);
    expect(input?.longitude).toBe(-71.2519);
  });

  it("deja la ubicación vacía cuando no se completó", () => {
    const input = readApartmentInput(apartmentForm());

    expect(input?.latitude).toBeNull();
    expect(input?.longitude).toBeNull();
  });

  it("rechaza el formulario si falta una sola coordenada", () => {
    expect(
      readApartmentInput(apartmentForm({ latitude: "-29.9027" })),
    ).toBeNull();
  });

  it("rechaza coordenadas fuera de rango", () => {
    expect(
      readApartmentInput(
        apartmentForm({ latitude: "120", longitude: "-71.2519" }),
      ),
    ).toBeNull();
  });
});
