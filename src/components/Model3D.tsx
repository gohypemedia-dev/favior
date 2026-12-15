"use client";

import { useState, useEffect, forwardRef, useImperativeHandle, useRef } from "react";
import Script from "next/script";

interface Model3DProps {
  src: string;
  poster?: string;
  alt: string;
  loading?: 'auto' | 'lazy' | 'eager';
  cameraOrbit?: string;
}

const Model3D = forwardRef<HTMLElement, Model3DProps>(({ src, poster, alt, loading = "eager", cameraOrbit }, ref) => {
  const [isMounted, setIsMounted] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const internalRef = useRef<HTMLElement>(null);

  useImperativeHandle(ref, () => internalRef.current!, [isMounted]);

  useEffect(() => {
    const container = containerRef.current;
    if (loading !== "lazy" || !container || typeof IntersectionObserver === "undefined") {
      setIsMounted(true);
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setIsMounted(true);
      observer.disconnect();
    }, { rootMargin: "250px" });
    observer.observe(container);
    return () => observer.disconnect();
  }, [loading]);

  return (
    <div ref={containerRef} className="w-full h-full relative flex items-center justify-center">
      {isMounted ? <>
        <Script
          src="https://ajax.googleapis.com/ajax/libs/model-viewer/3.5.0/model-viewer.min.js"
          type="module"
          strategy="afterInteractive"
        />
        {/* @ts-ignore */}
        <model-viewer
          ref={internalRef}
          src={src}
          poster={poster}
          alt={alt}
          loading={loading}
          camera-controls
          disable-zoom
          auto-rotate
          camera-orbit={cameraOrbit}
          rotation-per-second="30deg"
          interaction-prompt="none"
          shadow-intensity="1"
          exposure="1.1"
          environment-image="neutral"
          style={{ width: "100%", height: "100%", background: "transparent", "--poster-color": "transparent" } as React.CSSProperties}
        >
          {/* Hide default model-viewer progress bar / spinner slot */}
          <div slot="progress-bar" style={{ display: "none" }}></div>
          {/* @ts-ignore */}
        </model-viewer>
      </> : <span className="sr-only">Loading 3D model…</span>}
    </div>
  );
});

Model3D.displayName = "Model3D";

export default Model3D;
