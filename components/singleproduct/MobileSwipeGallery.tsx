"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

type GalleryImage = { id: number; src: string; alt?: string };

type MobileSwipeGalleryProps = {
  images: GalleryImage[];
  alt: string;
  activeIndex: number;
  onIndexChange: (index: number) => void;
  /** Tapping a slide (e.g. open the full-screen lightbox). */
  onImageTap?: () => void;
  badge?: React.ReactNode;
};

/**
 * Phone-only product gallery: full-bleed, swipe between photos with native
 * scroll-snap (momentum and rubber-banding come free from the browser), a
 * position counter and dots. Thumbnails cost a second look and a precise
 * tap on a phone; a swipe is the gesture people already expect.
 */
export default function MobileSwipeGallery({
  images,
  alt,
  activeIndex,
  onIndexChange,
  onImageTap,
  badge,
}: MobileSwipeGalleryProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const reportedIndex = useRef(activeIndex);

  // Follow the swipe: the slide nearest the centre is the active one.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const index = Math.round(track.scrollLeft / Math.max(track.clientWidth, 1));
        if (index !== reportedIndex.current) {
          reportedIndex.current = index;
          onIndexChange(index);
        }
      });
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      track.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [onIndexChange]);

  // Something else changed the photo (a variant, the lightbox): scroll to it.
  useEffect(() => {
    const track = trackRef.current;
    if (!track || activeIndex === reportedIndex.current) return;
    reportedIndex.current = activeIndex;
    track.scrollTo({ left: activeIndex * track.clientWidth, behavior: "smooth" });
  }, [activeIndex]);

  const goTo = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollTo({ left: index * track.clientWidth, behavior: "smooth" });
  };

  return (
    <div className="relative -mx-4 sm:mx-0">
      <div
        ref={trackRef}
        className="app-no-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain bg-[#e8e5df] sm:rounded-[12px]"
        aria-roledescription="carousel"
        aria-label="Product photos"
      >
        {images.map((image, index) => {
          const slide = (
            <Image
              src={image.src}
              alt={image.alt || `${alt} - image ${index + 1}`}
              fill
              sizes="100vw"
              priority={index === 0}
              className="object-contain"
            />
          );
          return (
            <div
              key={`${image.id}-${index}`}
              className="relative aspect-[4/5] w-full shrink-0 snap-center snap-always"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${images.length}`}
            >
              {onImageTap ? (
                <button type="button" onClick={onImageTap} className="absolute inset-0" aria-label="View full size">
                  {slide}
                </button>
              ) : (
                slide
              )}
            </div>
          );
        })}
      </div>

      {badge ? <div className="pointer-events-none absolute left-3 top-3">{badge}</div> : null}

      {images.length > 1 && (
        <>
          <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-[11.5px] font-semibold tabular-nums text-white backdrop-blur-sm">
            {Math.min(activeIndex + 1, images.length)} / {images.length}
          </span>
          <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
            {images.map((image, index) => (
              <button
                key={`dot-${image.id}-${index}`}
                type="button"
                onClick={() => goTo(index)}
                aria-label={`Show photo ${index + 1}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  index === activeIndex ? "w-5 bg-[#1f1b16]" : "w-1.5 bg-[#1f1b16]/30"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
