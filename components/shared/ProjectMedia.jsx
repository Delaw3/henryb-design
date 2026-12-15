"use client";

import Image from "next/image";
import { useState } from "react";

/**
 * Image shell with a sand-toned placeholder that fades out once the
 * photograph has decoded, and a typographic fallback if the remote image
 * cannot be fetched (so a CDN hiccup never shows a broken-image icon).
 */
export default function ProjectMedia({
  src,
  alt,
  ratio = "aspect-[4/5]",
  sizes = "100vw",
  priority = false,
  className = "",
  imageClassName = "",
  objectPosition = "center",
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <div className={`media-frame ${ratio} ${className}`}>
      {failed ? (
        <>
          <span className="absolute inset-0 grid place-items-center bg-sand">
            <span aria-hidden="true" className="font-display text-3xl tracking-[0.2em] text-stone/60">
              HB
            </span>
          </span>
          <span className="sr-only">{alt}</span>
        </>
      ) : (
        <>
          <span
            aria-hidden="true"
            className={`absolute inset-0 bg-sand transition-opacity duration-700 ${
              loaded ? "opacity-0" : "opacity-100"
            }`}
          />
          <Image
            src={src}
            alt={alt}
            fill
            sizes={sizes}
            preload={priority}
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
            style={{ objectPosition }}
            className={`object-cover transition-[opacity,transform] duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
              loaded ? "opacity-100" : "opacity-0"
            } ${imageClassName}`}
          />
        </>
      )}
    </div>
  );
}
