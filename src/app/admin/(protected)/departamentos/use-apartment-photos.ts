"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import type { Area } from "react-easy-crop";
import type { AdminApartment } from "@/types/admin";
import { resolveImageSources, type CropMeta } from "./crop-actions";
import { saveApartmentImages, uploadApartmentPhoto } from "./actions";
import {
  ALLOWED_IMAGE_TYPES,
  MAX_IMAGE_BYTES,
  MAX_PHOTOS,
} from "./photo-limits";

export interface ApartmentPhoto {
  src: string;
}

export interface EditingImage {
  src: string;
  sourceUrl: string;
  index: number;
  initialPercentages: Area | null;
}

function fileError(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return "Las fotos deben ser JPG o PNG.";
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return "Cada foto debe pesar menos de 5 MB.";
  }
  return null;
}

export function useApartmentPhotos(apartment?: AdminApartment) {
  const [urlValue, setUrlValue] = useState(apartment?.images.join(", ") ?? "");
  const [coverIndex, setCoverIndex] = useState(apartment?.coverIndex ?? 0);
  const [sources, setSources] = useState<Record<string, CropMeta>>({});
  const [editingImage, setEditingImage] = useState<EditingImage | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const urls = (apartment?.images ?? []).filter((url) =>
      url.startsWith("/media/"),
    );

    if (urls.length === 0) {
      return;
    }

    let active = true;
    resolveImageSources(urls)
      .then((map) => {
        if (active) {
          setSources((current) => ({ ...current, ...map }));
        }
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, [apartment?.id]);

  const parsedImages = urlValue
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  const photos: ApartmentPhoto[] = parsedImages.map((src) => ({ src }));
  const safeCover =
    photos.length > 0 ? Math.min(coverIndex, photos.length - 1) : 0;

  async function persist(list: string[], cover: number): Promise<void> {
    if (!apartment) {
      return;
    }
    const result = await saveApartmentImages(apartment.id, list, cover);
    if (!result.ok) {
      setSaveError(
        result.error ?? "No se pudieron guardar los cambios en las fotos.",
      );
    }
  }

  async function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []).filter(
      (file) => file.size > 0,
    );
    event.target.value = "";

    if (files.length === 0) {
      return;
    }

    if (parsedImages.length + files.length > MAX_PHOTOS) {
      setUploadError(
        `Podés cargar hasta ${MAX_PHOTOS} fotos por departamento.`,
      );
      return;
    }

    const invalid = files.map(fileError).find(Boolean);
    if (invalid) {
      setUploadError(invalid);
      return;
    }

    setUploading(true);
    setUploadError(null);

    const uploaded: string[] = [];
    try {
      for (const file of files) {
        const formData = new FormData();
        formData.append("file", file);
        const result = await uploadApartmentPhoto(formData);

        if (!result.ok) {
          setUploadError(result.error);
          break;
        }
        uploaded.push(result.url);
      }

      if (uploaded.length > 0) {
        const list = [...parsedImages, ...uploaded];
        setUrlValue(list.join(", "));
        await persist(list, safeCover);
      }
    } finally {
      setUploading(false);
    }
  }

  function replaceImage(
    index: number,
    url: string,
    sourceUrl: string,
    cropData: Area | null,
  ) {
    const list = [...parsedImages];
    list[index] = url;
    setUrlValue(list.join(", "));
    setSources((current) => ({
      ...current,
      [url]: { sourceUrl, cropData },
    }));
    setEditingImage(null);
    void persist(list, safeCover);
  }

  function removePhoto(index: number) {
    if (index < 0 || index >= parsedImages.length) {
      return;
    }

    const removed = parsedImages[index];
    const list = [...parsedImages];
    list.splice(index, 1);

    const nextCover =
      list.length === 0
        ? 0
        : Math.min(
            coverIndex > index ? coverIndex - 1 : coverIndex,
            list.length - 1,
          );

    setUrlValue(list.join(", "));
    setCoverIndex(nextCover);
    setSources((current) => {
      const next = { ...current };
      delete next[removed];
      return next;
    });
    void persist(list, nextCover);
  }

  function editPhoto(photo: { src: string }, index: number) {
    const meta = sources[photo.src];
    const sourceUrl = meta?.sourceUrl ?? photo.src;
    setEditingImage({
      src: sourceUrl,
      sourceUrl,
      index,
      initialPercentages: (meta?.cropData as Area | null) ?? null,
    });
  }

  return {
    urlValue,
    setUrlValue,
    setCoverIndex,
    sources,
    editingImage,
    setEditingImage,
    saveError,
    setSaveError,
    uploadError,
    uploading,
    photos,
    safeCover,
    handleFiles,
    replaceImage,
    removePhoto,
    editPhoto,
  };
}

export type ApartmentPhotosState = ReturnType<typeof useApartmentPhotos>;
