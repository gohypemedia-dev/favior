"use client";

import { useRef, useState, type PointerEvent } from "react";
import Image from "next/image";
import {
  AnimatePresence, motion, useInView, useReducedMotion, useSpring,
} from "framer-motion";
import type { ProductImage } from "./productData";
import styles from "./BottleMotion.module.css";

const defaults = { stiffness: 135, damping: 22 };
const loupeScale = 2.4;

export function BottleMotion({ image, sizes }: { image: ProductImage; sizes: string }) {
  const stage = useRef<HTMLButtonElement>(null);
  const inView = useInView(stage);
  const reducedMotion = useReducedMotion();
  const rotateX = useSpring(0, defaults);
  const rotateY = useSpring(0, defaults);
  const [loupe, setLoupe] = useState<{ x: number; y: number; width: number; height: number }>();
  const [zoomedImage, setZoomedImage] = useState<string>();
  const zoomed = zoomedImage === image.src;
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const holding = useRef(false);

  function measure(event: PointerEvent<HTMLButtonElement>) {
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(width, event.clientX - left)),
      y: Math.max(0, Math.min(height, event.clientY - top)),
      width,
      height,
    };
  }

  function handleMove(event: PointerEvent<HTMLButtonElement>) {
    const point = measure(event);
    if (holding.current) {
      setLoupe(point);
    } else if (!reducedMotion && event.pointerType !== "touch") {
      rotateX.set(7 - 14 * point.y / point.height);
      rotateY.set(22 * point.x / point.width - 11);
    }
  }

  function reset() {
    holding.current = false;
    rotateX.set(0);
    rotateY.set(0);
    setLoupe(undefined);
  }

  function toggleZoom() {
    setZoomedImage((current) => current === image.src ? undefined : image.src);
  }

  const imageEdge = loupe ? Math.min(loupe.width, loupe.height * 0.84) : 0;
  const zoomX = loupe ? loupe.x - (loupe.width - imageEdge) / 2 : 0;
  const zoomY = loupe ? loupe.y - (loupe.height * 0.46 - imageEdge / 2) : 0;

  return (
    <button
      type="button"
      className={styles.stage}
      ref={stage}
      aria-label={image.alt + ". Zoom product photo."}
      aria-pressed={zoomed}
      onClick={(event) => {
        if (event.detail === 0) toggleZoom();
      }}
      onPointerDown={(event) => {
        if (event.pointerType === "touch") {
          touchStart.current = { x: event.clientX, y: event.clientY };
          return;
        }
        if (event.button !== 0) return;
        holding.current = true;
        event.currentTarget.setPointerCapture(event.pointerId);
        rotateX.set(0);
        rotateY.set(0);
        setLoupe(measure(event));
      }}
      onPointerMove={handleMove}
      onPointerUp={(event) => {
        const start = touchStart.current;
        touchStart.current = null;
        if (event.pointerType === "touch" && start && Math.hypot(event.clientX - start.x, event.clientY - start.y) < 12) {
          toggleZoom();
        }
        reset();
      }}
      onPointerCancel={() => { touchStart.current = null; reset(); }}
      onPointerLeave={reset}
      onLostPointerCapture={reset}
      onBlur={() => { setZoomedImage(undefined); reset(); }}
    >
      <span className={styles.float} data-moving={inView && !loupe && !zoomed}>
        <motion.span className={styles.tilt} style={{ rotateX, rotateY }}>
          <AnimatePresence initial={false}>
            <motion.span
              key={image.src}
              className={styles.layer}
              aria-hidden="true"
              initial={reducedMotion ? false : { y: "105%", rotate: 9, opacity: 0 }}
              animate={{ y: 0, rotate: 0, opacity: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { y: "-105%", rotate: -7, opacity: 0, transition: { duration: 0.43, ease: "easeIn" } }}
              transition={{ duration: reducedMotion ? 0 : 0.67, ease: [0.2, 0.82, 0.28, 1.12] }}
            >
              <Image src={image.src} alt="" fill sizes={sizes} fetchPriority="high" className={styles.image} />
              <span className={styles.sweep} />
            </motion.span>
          </AnimatePresence>
        </motion.span>
      </span>
      <span className={styles.hint} aria-hidden="true">Hold to zoom</span>
      <span className={styles.touchHint} aria-hidden="true">{zoomed ? "Tap to reset" : "Tap to zoom"}</span>
      {loupe && (
        <span
          aria-hidden="true"
          className={styles.loupe}
          style={{
            left: loupe.x,
            top: loupe.y,
            backgroundImage: `url("${image.src}")`,
            backgroundSize: `${imageEdge * loupeScale}px`,
            backgroundPosition: `calc(50% + ${(imageEdge / 2 - zoomX) * loupeScale}px) calc(50% + ${(imageEdge / 2 - zoomY) * loupeScale}px)`,
          }}
        />
      )}
      {zoomed && <Image src={image.src} alt="" fill sizes={sizes} className={styles.zoomed} aria-hidden="true" />}
    </button>
  );
}
