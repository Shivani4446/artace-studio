"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import {
  BRIEF_ROOMS,
  MAX_SIDE,
  MIN_SIDE,
  STYLES,
  suggestSize,
  type Finish,
  type Idea,
  type RoomId,
  type StyleId,
} from "@/lib/custom-order/content";

export const MAX_REFERENCES = 5;
export const REFERENCE_ACCEPT = "image/png,image/jpeg,image/webp,image/heic,image/heif";
const MAX_FILE_BYTES = 10 * 1024 * 1024;

export type Reference = { id: string; name: string; preview: string; url: string | null };
export type Size = { width: number; height: number };

type Fields = {
  style: StyleId | "";
  concept: string;
  room: RoomId;
  /** null means "suggest a size for me". */
  size: Size | null;
  wide: boolean;
  palette: string;
  finish: Finish;
};

const START: Fields = {
  style: "",
  concept: "",
  room: "living",
  size: null,
  wide: true,
  palette: "",
  finish: "Not sure yet",
};

type Brief = Fields & {
  update: (changes: Partial<Fields>) => void;
  /** What the preview draws: the chosen size if it's valid, otherwise a suggestion. */
  shownSize: Size;
  applyIdea: (idea: Idea) => void;
  references: Reference[];
  referenceError: string;
  addReferences: (files: Iterable<File>) => void;
  removeReference: (id: string) => void;
};

const BriefContext = createContext<Brief | null>(null);

export const useBrief = () => {
  const value = useContext(BriefContext);
  if (!value) throw new Error("useBrief must be used inside BriefProvider");
  return value;
};

export const isValidSize = (size: Size) =>
  [size.width, size.height].every((side) => Number.isFinite(side) && side >= MIN_SIDE && side <= MAX_SIDE);

export const trackBrief = (event: string, params: Record<string, unknown> = {}) => {
  window.gtag?.("event", `custom_order_${event}`, params);
};

export const scrollToBrief = () => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById("brief")?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
};

const uploadReference = async (file: File): Promise<string> => {
  const body = new FormData();
  body.append("images", file);
  const response = await fetch("/api/upload-image", { method: "POST", body });
  const data = (await response.json().catch(() => null)) as { urls?: string[]; error?: string } | null;
  const url = data?.urls?.[0];
  if (!response.ok || !url) throw new Error(data?.error || "Upload failed.");
  return url;
};

/** One brief for the whole page, so an idea picked further down fills in the form. */
export default function BriefProvider({ children }: { children: ReactNode }) {
  const [fields, setFields] = useState<Fields>(START);
  const [references, setReferences] = useState<Reference[]>([]);
  const [referenceError, setReferenceError] = useState("");
  // The authoritative list for limit checks, so quick successive adds can't overshoot.
  const referencesRef = useRef<Reference[]>([]);

  const commit = useCallback((next: Reference[]) => {
    referencesRef.current = next;
    setReferences(next);
  }, []);

  useEffect(() => () => referencesRef.current.forEach((item) => URL.revokeObjectURL(item.preview)), []);

  const update = useCallback((changes: Partial<Fields>) => setFields((current) => ({ ...current, ...changes })), []);

  const applyIdea = useCallback(
    (idea: Idea) => {
      const style = STYLES.find((item) => item.id === idea.style);
      update({ style: idea.style, room: idea.room, concept: idea.concept, size: null, wide: (style?.ratio ?? 1) >= 1 });
      trackBrief("idea_used", { idea: idea.title });
      scrollToBrief();
    },
    [update]
  );

  const removeReference = useCallback(
    (id: string) => {
      const target = referencesRef.current.find((item) => item.id === id);
      if (target) URL.revokeObjectURL(target.preview);
      commit(referencesRef.current.filter((item) => item.id !== id));
    },
    [commit]
  );

  const addReferences = useCallback(
    (files: Iterable<File>) => {
      setReferenceError("");
      for (const file of files) {
        if (!REFERENCE_ACCEPT.split(",").includes(file.type)) {
          setReferenceError(`${file.name} isn't an image we can read. Use a JPG, PNG, WEBP or HEIC file.`);
          continue;
        }
        if (file.size > MAX_FILE_BYTES) {
          setReferenceError(`${file.name} is over 10 MB. Choose a smaller version.`);
          continue;
        }
        if (referencesRef.current.length >= MAX_REFERENCES) {
          setReferenceError(`You can add up to ${MAX_REFERENCES} images. Remove one to add another.`);
          break;
        }
        const item: Reference = { id: crypto.randomUUID(), name: file.name, preview: URL.createObjectURL(file), url: null };
        commit([...referencesRef.current, item]);
        uploadReference(file)
          .then((url) => commit(referencesRef.current.map((entry) => (entry.id === item.id ? { ...entry, url } : entry))))
          .catch(() => {
            // Already removed by the visitor: nothing to report.
            if (!referencesRef.current.some((entry) => entry.id === item.id)) return;
            removeReference(item.id);
            setReferenceError(`${file.name} didn't upload. Check your connection and add it again.`);
          });
      }
    },
    [commit, removeReference]
  );

  const shownSize = useMemo(() => {
    if (fields.size && isValidSize(fields.size)) return fields.size;
    const room = BRIEF_ROOMS.find((item) => item.id === fields.room) ?? BRIEF_ROOMS[0];
    return suggestSize(room.widthIn, fields.wide);
  }, [fields.size, fields.room, fields.wide]);

  const value = useMemo<Brief>(
    () => ({ ...fields, update, shownSize, applyIdea, references, referenceError, addReferences, removeReference }),
    [fields, update, shownSize, applyIdea, references, referenceError, addReferences, removeReference]
  );

  return (
    <BriefContext.Provider value={value}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </BriefContext.Provider>
  );
}
