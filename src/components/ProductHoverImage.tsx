"use client";

import { useState } from "react";
import Image from "next/image";

export function ProductHoverImage({ src, sizes }: { src: string; sizes: string }) {
  const [loadedSrc, setLoadedSrc] = useState<string>();

  return (
    <Image
      src={src}
      alt=""
      fill
      sizes={sizes}
      onLoad={() => setLoadedSrc(src)}
      className={`pointer-events-none bg-white object-contain p-2 sm:p-2.5 opacity-0 motion-safe:transition-opacity motion-safe:duration-300 ${
        loadedSrc === src ? "group-hover:opacity-100" : ""
      }`}
    />
  );
}
