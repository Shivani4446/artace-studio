"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  calculatePortraitEstimate,
  isPortraitType,
  type PortraitEstimate,
  type PortraitType,
} from "@/lib/custom-portraits/pricing";
import { findPortraitDiscount, type PortraitDiscount } from "@/lib/custom-portraits/discount";
import type { IsoDate } from "@/lib/custom-portraits/occasions";

export const MAX_PHOTOS = 3;
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp", "image/heic", "image/heif"];
export const PHOTO_ACCEPT = ACCEPTED_TYPES.join(",");

export type Photo = {
  id: string;
  name: string;
  preview: string;
  /** Set once the upload has finished. */
  url: string | null;
};

export type NeededBy = { label: string; date: IsoDate };

type PortraitOrder = {
  portraitType: PortraitType;
  setPortraitType: (type: PortraitType) => void;
  width: number;
  height: number;
  setSize: (width: number, height: number) => void;
  estimate: PortraitEstimate | null;
  discount: PortraitDiscount | null;
  /** Applies a code, or clears it with an empty string. Returns an error message, or null. */
  applyCode: (code: string) => string | null;
  photos: Photo[];
  photoError: string | null;
  addPhotos: (files: Iterable<File>) => void;
  removePhoto: (id: string) => void;
  neededBy: NeededBy | null;
  setNeededBy: (value: NeededBy | null) => void;
};

const PortraitOrderContext = createContext<PortraitOrder | null>(null);

export const usePortraitOrder = () => {
  const value = useContext(PortraitOrderContext);
  if (!value) throw new Error("usePortraitOrder must be used inside PortraitOrderProvider");
  return value;
};

export const trackPortrait = (event: string, params: Record<string, unknown> = {}) => {
  window.gtag?.("event", `portrait_${event}`, params);
};

export const scrollToEstimator = () => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document
    .getElementById("estimator")
    ?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
};

const uploadPhoto = async (file: File): Promise<string> => {
  const formData = new FormData();
  formData.append("images", file);
  const response = await fetch("/api/upload-image", { method: "POST", body: formData });
  const data = (await response.json().catch(() => null)) as { urls?: string[]; error?: string } | null;
  const url = data?.urls?.[0];
  if (!response.ok || !url) throw new Error(data?.error || "Upload failed.");
  return url;
};

/**
 * One order shared by the whole page, so a photo added in the hero or a date
 * picked in the deadlines section is already filled in at the estimator.
 */
export default function PortraitOrderProvider({ children }: { children: ReactNode }) {
  const [portraitType, setPortraitType] = useState<PortraitType>("single");
  const [size, setSizeState] = useState({ width: 12, height: 12 });
  const [discountCode, setDiscountCode] = useState("");
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [neededBy, setNeededBy] = useState<NeededBy | null>(null);
  // The authoritative list for limit checks, so quick successive adds can't overshoot.
  const photosRef = useRef<Photo[]>([]);

  const commitPhotos = useCallback((next: Photo[]) => {
    photosRef.current = next;
    setPhotos(next);
  }, []);

  // /custom-portraits?type=couple still preselects a type (existing links use it).
  // Read on the client so the page can stay static.
  useEffect(() => {
    const fromQuery = new URLSearchParams(window.location.search).get("type");
    if (isPortraitType(fromQuery)) setPortraitType(fromQuery);
  }, []);

  useEffect(() => () => photosRef.current.forEach((photo) => URL.revokeObjectURL(photo.preview)), []);

  const setSize = useCallback((width: number, height: number) => setSizeState({ width, height }), []);

  const removePhoto = useCallback(
    (id: string) => {
      const target = photosRef.current.find((photo) => photo.id === id);
      if (target) URL.revokeObjectURL(target.preview);
      commitPhotos(photosRef.current.filter((photo) => photo.id !== id));
    },
    [commitPhotos]
  );

  const addPhotos = useCallback(
    (files: Iterable<File>) => {
      setPhotoError(null);
      for (const file of files) {
        if (!ACCEPTED_TYPES.includes(file.type)) {
          setPhotoError(`${file.name} isn't a photo we can read. Use a JPG, PNG, WEBP or HEIC file.`);
          continue;
        }
        if (file.size > MAX_FILE_BYTES) {
          setPhotoError(`${file.name} is over 10 MB. Choose a smaller version.`);
          continue;
        }
        if (photosRef.current.length >= MAX_PHOTOS) {
          setPhotoError(`You can add up to ${MAX_PHOTOS} photos. Remove one to add another.`);
          break;
        }
        const photo: Photo = {
          id: crypto.randomUUID(),
          name: file.name,
          preview: URL.createObjectURL(file),
          url: null,
        };
        commitPhotos([...photosRef.current, photo]);
        uploadPhoto(file)
          .then((url) => {
            commitPhotos(photosRef.current.map((item) => (item.id === photo.id ? { ...item, url } : item)));
            trackPortrait("photo_added");
          })
          .catch(() => {
            // Already removed by the visitor: nothing to report.
            if (!photosRef.current.some((item) => item.id === photo.id)) return;
            removePhoto(photo.id);
            setPhotoError(`${file.name} didn't upload. Check your connection and add it again.`);
          });
      }
    },
    [commitPhotos, removePhoto]
  );

  // Paste a photo from the clipboard anywhere on the page.
  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      const files = Array.from(event.clipboardData?.files ?? []).filter((f) => f.type.startsWith("image/"));
      if (files.length) addPhotos(files);
    };
    document.addEventListener("paste", onPaste);
    return () => document.removeEventListener("paste", onPaste);
  }, [addPhotos]);

  const { estimate, discount } = useMemo(() => {
    const input = { portraitType, widthInches: size.width, heightInches: size.height };
    const full = calculatePortraitEstimate(input);
    const result = full && discountCode ? findPortraitDiscount(discountCode, full.fullPrice) : null;
    if (!result?.ok) return { estimate: full, discount: null };
    return {
      estimate: calculatePortraitEstimate({ ...input, discountPercent: result.discount.percent }),
      discount: result.discount,
    };
  }, [portraitType, size, discountCode]);

  const fullPrice = estimate?.fullPrice ?? 0;
  const applyCode = useCallback(
    (code: string) => {
      if (!code) {
        setDiscountCode("");
        return null;
      }
      const result = findPortraitDiscount(code, fullPrice);
      if (!result.ok) return result.message;
      setDiscountCode(result.discount.code);
      return null;
    },
    [fullPrice]
  );

  const value = useMemo<PortraitOrder>(
    () => ({
      portraitType,
      setPortraitType,
      width: size.width,
      height: size.height,
      setSize,
      estimate,
      discount,
      applyCode,
      photos,
      photoError,
      addPhotos,
      removePhoto,
      neededBy,
      setNeededBy,
    }),
    [portraitType, size, setSize, estimate, discount, applyCode, photos, photoError, addPhotos, removePhoto, neededBy]
  );

  return <PortraitOrderContext.Provider value={value}>{children}</PortraitOrderContext.Provider>;
}
