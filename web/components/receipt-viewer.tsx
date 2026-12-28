"use client";
// The gray canvas that holds a receipt: fills its card, with zoom and rotate controls in the corner.
import { useState } from "react";
import { Icon } from "@/components/icon";

const tool = "grid size-10 place-content-center rounded-ui text-slate-600 hover:bg-slate-100 disabled:text-slate-300 disabled:hover:bg-transparent focus-visible:outline-2 focus-visible:outline-accent";

/** A receipt photo with its highlight (children) on top. Both stay hidden until the photo is in.
 * Give it key={src}, so the last receipt's photo never shows beside the next receipt's rows. */
export function ReceiptPhoto({ src, alt, className, imgClass, children }: { src: string; alt: string; className: string; imgClass: string; children?: React.ReactNode }) {
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  // The photo can finish before React is listening (first page load), so onLoad alone would miss it.
  const settle = (img: HTMLImageElement | null) => {
    if (img?.complete) setStatus(img.naturalWidth ? "ready" : "failed");
  };
  const ready = status === "ready";
  return (
    <div className={`relative mx-auto ${className} ${ready ? "" : "min-h-96 min-w-64 bg-slate-100"}`}>
      <img ref={settle} src={src} alt={alt} className={`${imgClass} ${ready ? "" : "invisible"}`} onLoad={() => setStatus("ready")} onError={() => setStatus("failed")} />
      {ready ? children : (
        <p role="status" className="absolute inset-0 grid place-content-center p-4 text-center text-sm text-slate-600">
          {status === "loading" ? "Loading photo" : "The photo did not load. Reload the page to try again."}
        </p>
      )}
    </div>
  );
}

export function ReceiptViewer({ children }: { children: React.ReactNode }) {
  const [zoom, setZoom] = useState(1);
  const [turn, setTurn] = useState(0);
  return (
    <div className="relative mt-3 flex-1 overflow-auto rounded-ui bg-slate-100 p-3">
      <div className="grid min-h-full place-content-center p-3">
        <div className="origin-center transition-transform duration-150" style={{ transform: `rotate(${turn}deg) scale(${zoom})` }}>{children}</div>
      </div>
      <div className="sticky bottom-0 -mb-3 flex justify-end pt-2">
        <div className="flex gap-0.5 rounded-ui border border-slate-200 bg-white p-0.5 shadow-card">
          <button type="button" className={tool} aria-label="Zoom out" disabled={zoom <= 0.5} onClick={() => setZoom(zoom - 0.25)}><Icon name="minus" className="size-4" /></button>
          <button type="button" className={tool} aria-label="Zoom in" disabled={zoom >= 2} onClick={() => setZoom(zoom + 0.25)}><Icon name="plus" className="size-4" /></button>
          <button type="button" className={tool} aria-label="Rotate clockwise" onClick={() => setTurn(turn + 90)}><Icon name="spin" className="size-4" /></button>
          <span role="status" className="sr-only">{`Zoom ${zoom * 100}%`}</span>
        </div>
      </div>
    </div>
  );
}
