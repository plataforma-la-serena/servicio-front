"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ActionResult } from "@/types/admin";
import { createApartment, deleteApartment, updateApartment, uploadImage } from "@/lib/api/mutations";
import { getSession } from "@/lib/api/session";
import { readApartmentInput, validateImageFile } from "./apartment-input";
import { MAX_PHOTOS } from "./photo-limits";

export type PhotoUploadResult =
  | { ok: true; url: string }
  | { ok: false; error: string };

export async function uploadApartmentPhoto(
  formData: FormData,
): Promise<PhotoUploadResult> {
  const session = await getSession();
  if (!session) {
    return { ok: false, error: "La sesión expiró. Volvé a iniciar sesión." };
  }

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: "No se recibió la foto." };
  }

  const invalid = validateImageFile(file);
  if (invalid) {
    return { ok: false, error: invalid };
  }

  const data = Buffer.from(await file.arrayBuffer());
  const result = await uploadImage({
    mimeType: file.type,
    dataBase64: data.toString("base64"),
  });

  if (!result.ok) {
    return { ok: false, error: "No se pudo subir la foto." };
  }

  return { ok: true, url: result.data.url };
}

function fail(error: string): ActionResult {
  return { ok: false, error };
}

function refresh(): void {
  revalidatePath("/admin/departamentos");
  // Invalida el sitio público completo: portada, catálogo y fichas.
  revalidatePath("/", "layout");
}

export async function createApartmentAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const session = await getSession();
  if (!session) {
    redirect("/admin/login");
  }

  const input = readApartmentInput(formData);
  if (!input) {
    return fail(
      "Revisá los campos: título, descripción, precio, capacidad y ubicación.",
    );
  }
  if (input.images.length > MAX_PHOTOS) {
    return fail(`Podés cargar hasta ${MAX_PHOTOS} fotos por departamento.`);
  }

  const result = await createApartment(input);
  if (!result.ok) {
    return fail("No se pudo crear el departamento.");
  }

  refresh();
  return { ok: true };
}

export async function updateApartmentAction(
  id: string,
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const session = await getSession();
  if (!session) {
    redirect("/admin/login");
  }

  const input = readApartmentInput(formData);
  if (!input) {
    return fail(
      "Revisá los campos: título, descripción, precio, capacidad y ubicación.",
    );
  }
  if (input.images.length > MAX_PHOTOS) {
    return fail(`Podés cargar hasta ${MAX_PHOTOS} fotos por departamento.`);
  }

  const result = await updateApartment(id, input);
  if (!result.ok) {
    return fail("No se pudo actualizar el departamento.");
  }

  refresh();
  return { ok: true };
}

export async function deleteApartmentAction(formData: FormData): Promise<void> {
  const session = await getSession();
  if (!session) {
    redirect("/admin/login");
  }

  const id = String(formData.get("id") ?? "");
  if (id) {
    await deleteApartment(id);
  }

  refresh();
  redirect("/admin/departamentos");
}

export async function toggleActiveAction(formData: FormData): Promise<void> {
  const session = await getSession();
  if (!session) {
    redirect("/admin/login");
  }

  const id = String(formData.get("id") ?? "");
  const isActive = formData.get("isActive") === "true";

  if (id) {
    await updateApartment(id, { isActive: !isActive });
  }

  refresh();
}

export async function saveApartmentImages(
  id: string,
  images: string[],
  coverIndex: number,
): Promise<ActionResult> {
  const session = await getSession();
  if (!session) {
    return { ok: false, error: "La sesión expiró. Volvé a iniciar sesión." };
  }

  if (images.length > MAX_PHOTOS) {
    return {
      ok: false,
      error: `Podés cargar hasta ${MAX_PHOTOS} fotos por departamento.`,
    };
  }

  const result = await updateApartment(id, { images, coverIndex });
  if (!result.ok) {
    return { ok: false, error: "No se pudieron guardar las fotos." };
  }

  refresh();
  return { ok: true };
}
