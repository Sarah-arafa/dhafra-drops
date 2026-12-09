"use client";

import { useId } from "react";
import { compressPhoto } from "@/lib/store";

/** Styled photo picker (no native "Choose File"): tap to pick, or paste from WhatsApp Web. */
export function PhotoDrop({ label, photo, onPhoto, maxSide }: { label: string; photo?: string; onPhoto: (dataUrl: string) => void; maxSide?: number }) {
  const id = useId();
  return (
    <label
      htmlFor={id}
      tabIndex={0}
      onPaste={async (e) => {
        const file = [...e.clipboardData.files].find((f) => f.type.startsWith("image/"));
        if (file) onPhoto(await compressPhoto(file, maxSide));
      }}
      className="!mb-0 cursor-pointer flex items-center gap-3 min-h-[48px] px-3 rounded-doc border border-dashed border-ink/40 bg-[#F6F1E6] hover:bg-white !font-sans !font-normal !text-[15px] focus-visible:ring-2 focus-visible:ring-water/30"
    >
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo} alt="" className="h-9 w-9 object-cover rounded-doc" />
      ) : (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
          <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
          <circle cx="12" cy="13" r="3.5" />
        </svg>
      )}
      <span>{photo ? "Photo attached" : label}</span>
      <input
        id={id}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (f) onPhoto(await compressPhoto(f, maxSide));
          e.target.value = "";
        }}
      />
    </label>
  );
}
