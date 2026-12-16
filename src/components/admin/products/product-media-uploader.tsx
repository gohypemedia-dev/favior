"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Star, Trash2, Upload } from "lucide-react";

type MediaItem = {
  id: string;
  file: File;
  name: string;
  url: string;
};

const imageTypes = ["image/avif", "image/gif", "image/jpeg", "image/png", "image/webp"];
const maxImageSize = 10 * 1024 * 1024;

export function ProductMediaUploader({ onFilesChange, hasExistingMain = false, disabled = false }: {
  onFilesChange: (files: File[]) => void;
  hasExistingMain?: boolean;
  disabled?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const objectUrls = useRef(new Set<string>());
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => () => {
    objectUrls.current.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  useEffect(() => {
    onFilesChange(media.map((item) => item.file));
  }, [media, onFilesChange]);

  function addFiles(files: File[]) {
    if (disabled || !files.length) return;
    const supportedFiles = files.filter((file) => imageTypes.includes(file.type) && file.size > 0 && file.size <= maxImageSize);
    if (supportedFiles.length === 0) {
      setError("Choose a PNG, JPG, WebP, AVIF, or GIF image up to 10 MB.");
      return;
    }

    setError(supportedFiles.length === files.length ? "" : "Unsupported or oversized files were skipped. Images can be up to 10 MB each.");
    const newMedia = supportedFiles.map((file) => {
      const url = URL.createObjectURL(file);
      objectUrls.current.add(url);
      return {
        id: crypto.randomUUID(),
        file,
        name: file.name,
        url,
      } satisfies MediaItem;
    });
    setMedia((current) => [...current, ...newMedia]);
  }

  function removeMedia(item: MediaItem) {
    URL.revokeObjectURL(item.url);
    objectUrls.current.delete(item.url);
    setMedia((current) => current.filter((entry) => entry.id !== item.id));
  }

  function makeMainImage(item: MediaItem) {
    setMedia((current) => [item, ...current.filter((entry) => entry.id !== item.id)]);
  }

  return (
    <div style={{"marginTop":"calc(0.75rem * calc(1 - 0))","marginBottom":"calc(0.75rem * 0)"}}>
      <input
        ref={inputRef}
        type="file"
        accept={imageTypes.join(",")}
        multiple
        disabled={disabled}
        style={{"position":"absolute","width":"1px","height":"1px","padding":"0","margin":"-1px","overflow":"hidden","clip":"rect(0, 0, 0, 0)","whiteSpace":"nowrap","borderWidth":"0"}}
        onChange={(event) => {
          if (event.target.files) addFiles(Array.from(event.target.files));
          event.target.value = "";
        }}
      />

      <div
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          addFiles(Array.from(event.dataTransfer.files));
        }}
        className={`flex min-h-28 flex-col items-center justify-center gap-2 rounded-lg border border-dashed text-center transition-colors ${
          isDragging ? "border-black bg-black/[0.04]" : "border-black/35"
        }`}
      >
        <button type="button" disabled={disabled} onClick={() => inputRef.current?.click()} className="inline-flex items-center gap-1.5 rounded-lg border bg-black/5 px-3 py-1.5 text-sm font-medium disabled:opacity-50">
          <Upload className="size-3.5" /> Add images
        </button>
        <p className="text-xs">Drop or select multiple images. {hasExistingMain ? "New images go in the gallery." : "Choose one main image for the product."}</p>
      </div>

      {error ? <p role="alert" style={{"fontSize":"0.75rem","lineHeight":"1rem","color":"rgb(185,28,28)"}}>{error}</p> : null}

      {media.length > 0 ? (
        <div style={{"display":"grid","gridTemplateColumns":"repeat(2, minmax(0, 1fr))","gap":"0.75rem"}}>
          {media.map((item, index) => (
            <div key={item.id} style={{"position":"relative","overflow":"hidden","borderRadius":"0.5rem","borderWidth":"1px","borderColor":"rgb(0,0,0,0.1)","backgroundColor":"rgb(0,0,0,0.02)"}}>
              <div className="relative aspect-square">
                <Image src={item.url} alt={item.name} fill sizes="240px" unoptimized className="object-contain" />
              </div>
              <div className="space-y-2 border-t bg-white px-2 py-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs" title={item.name}>{item.name}</span>
                  <button type="button" disabled={disabled} aria-label={`Remove ${item.name}`} onClick={() => removeMedia(item)} className="shrink-0 rounded bg-red-50 p-1 text-red-700"><Trash2 className="size-3.5" /></button>
                </div>
                {!hasExistingMain && index > 0 ? (
                  <button type="button" disabled={disabled} aria-label={`Set ${item.name} as main image`} onClick={() => makeMainImage(item)} className="inline-flex items-center gap-1 text-xs font-medium underline">
                    <Star className="size-3" aria-hidden="true" /> Set as main
                  </button>
                ) : <p className="text-xs font-semibold">{hasExistingMain ? "Gallery image" : "Main image"}</p>}
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
