"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import type { ProductImage } from "./productData";
import { BottleMotion } from "./BottleMotion";

export function ProductGallery({ images, animateBottle = false }: { images: ProductImage[]; animateBottle?: boolean }) {
  const [selection, setSelection] = useState({ primary: images[0]?.src, index: 0 });
  const primary = images[0]?.src;
  const activeImageIndex = selection.primary === primary ? selection.index : 0;
  const setActiveImageIndex = (index: number) => setSelection({ primary, index });
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  if (!images || images.length === 0) return null;
  const activeImage = images[activeImageIndex] || images[0];

  const handleThumbnailClick = (index: number) => {
    setActiveImageIndex(index);
    if (scrollContainerRef.current) {
      const width = scrollContainerRef.current.clientWidth;
      scrollContainerRef.current.scrollTo({
        left: index * width,
        behavior: "smooth",
      });
    }
  };

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const container = e.currentTarget;
    const width = container.clientWidth;
    if (width > 0) {
      const index = Math.round(container.scrollLeft / width);
      if (index !== activeImageIndex && index >= 0 && index < images.length) {
        setActiveImageIndex(index);
      }
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const deltaX = touchStartX.current - e.changedTouches[0].clientX;
    const deltaY = Math.abs(touchStartY.current - e.changedTouches[0].clientY);

    if (Math.abs(deltaX) > deltaY && Math.abs(deltaX) > 30) {
      if (deltaX > 0) {
        const nextIndex = (activeImageIndex + 1) % images.length;
        handleThumbnailClick(nextIndex);
      } else {
        const prevIndex = (activeImageIndex - 1 + images.length) % images.length;
        handleThumbnailClick(prevIndex);
      }
    }
    touchStartX.current = null;
    touchStartY.current = null;
  };

  return (
    <div className="w-full flex flex-col lg:flex-row gap-4 items-start">
      {/* DESKTOP VIEW: Left Vertical Thumbnails */}
      <div className="scrollbar-hide hidden max-h-[calc(100vh-120px)] w-[76px] shrink-0 flex-col gap-2.5 self-start overflow-x-hidden overflow-y-auto p-0.5 lg:flex">
        {images.map((image, index) => {
          const isSelected = index === activeImageIndex;
          return (
            <button
              key={`${image.src}-thumb-desk-${index}`}
              type="button"
              onClick={() => handleThumbnailClick(index)}
              aria-label={`View image ${index + 1}`}
              aria-pressed={isSelected}
              className={`relative w-full shrink-0 aspect-square overflow-hidden rounded-xl bg-white transition-colors duration-200 cursor-pointer border-2 ${
                isSelected
                  ? "border-black opacity-100 shadow-xs"
                  : "border-neutral-200/80 opacity-60 hover:opacity-100 hover:border-neutral-400"
              }`}
            >
              <Image
                src={image.src}
                alt=""
                fill
                sizes="76px"
                className="object-contain p-1"
              />
            </button>
          );
        })}
      </div>

      {/* DESKTOP VIEW: Main Product Image Card */}
      <figure className="hidden lg:block relative w-full flex-1 aspect-[4/5] max-h-[calc(100vh-120px)] overflow-hidden rounded-2xl bg-white border border-neutral-200/80 m-0 self-start">
        {animateBottle ? (
          <BottleMotion image={activeImage} sizes="(min-width: 1280px) 600px, 50vw" />
        ) : (
          <Image
            src={activeImage.src}
            alt={activeImage.alt}
            fill
            fetchPriority="high"
            sizes="(min-width: 1280px) 600px, 50vw"
            className="object-contain p-4 transition-transform duration-500 ease-out hover:scale-[1.02]"
          />
        )}
      </figure>

      {/* MOBILE VIEW: Main Product Image + Gallery Thumbnails Below in Columns */}
      <div className="block lg:hidden w-full">
        {/* Main Product Image Card */}
        <div
          className="relative w-full aspect-[4/5] max-h-[60vh] overflow-hidden rounded-2xl bg-white border border-neutral-200/80 shadow-xs touch-pan-y"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {animateBottle ? (
            <BottleMotion image={activeImage} sizes="(max-width: 1023px) calc(100vw - 32px), 1px" />
          ) : <div
            ref={scrollContainerRef}
            onScroll={handleScroll}
            className="flex overflow-x-auto snap-x snap-mandatory w-full h-full scrollbar-none"
            style={{ scrollbarWidth: "none" }}
          >
            {images.map((image, index) => (
              <div
                key={`${image.src}-main-mob-${index}`}
                className="relative w-full h-full shrink-0 snap-start bg-white"
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  fetchPriority={index === 0 ? "high" : "low"}
                  sizes="(max-width: 1023px) calc(100vw - 32px), 1px"
                  className="object-contain p-2"
                />
              </div>
            ))}
          </div>}

          {/* Mobile Overlay Pagination Dots */}
          {images.length > 1 && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-10 bg-black/40 px-2.5 py-1 rounded-full backdrop-blur-md">
              {images.map((_, index) => (
                <div
                  key={index}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    index === activeImageIndex
                      ? "w-4 bg-white"
                      : "w-1.5 bg-white/40"
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Mobile Gallery Thumbnails Strip UNDER Product Image in Columns Format */}
        <div style={{ marginTop: "12px", width: "100%" }}>
          <div
            className="w-full grid"
            style={{
              gridTemplateColumns: `repeat(${Math.min(images.length, 5)}, minmax(0, 60px))`,
              justifyContent: "center",
              gap: "8px",
            }}
          >
            {images.map((image, index) => {
              const isSelected = index === activeImageIndex;
              return (
                <button
                  key={`${image.src}-thumb-mob-${index}`}
                  type="button"
                  onClick={() => handleThumbnailClick(index)}
                  aria-label={`View image ${index + 1}`}
                  aria-pressed={isSelected}
                  className={`relative w-full aspect-square overflow-hidden rounded-xl bg-white transition-all duration-200 cursor-pointer border-2 ${
                    isSelected
                      ? "border-black ring-2 ring-black/10 opacity-100 shadow-xs"
                      : "border-neutral-200/80 opacity-60 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={image.src}
                    alt=""
                    fill
                    sizes="60px"
                    className="object-contain p-1"
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

