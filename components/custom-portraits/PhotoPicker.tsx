"use client";

import type { ReactNode } from "react";
import { PHOTO_ACCEPT, usePortraitOrder } from "./PortraitOrderProvider";

/** A file input styled as whatever is passed in. Everything it picks joins the shared order. */
export default function PhotoPicker({ className, children }: { className: string; children: ReactNode }) {
  const { addPhotos } = usePortraitOrder();
  return (
    <label
      className={`cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-[#c2673d] ${className}`}
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        addPhotos(Array.from(event.dataTransfer.files));
      }}
    >
      <input
        type="file"
        multiple
        accept={PHOTO_ACCEPT}
        className="sr-only"
        onChange={(event) => {
          addPhotos(Array.from(event.target.files ?? []));
          // Lets the same file be picked again after it was removed.
          event.target.value = "";
        }}
      />
      {children}
    </label>
  );
}
