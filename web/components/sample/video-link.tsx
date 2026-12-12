"use client";
import { useEffect, useState } from "react";
import { Icon } from "@/components/icon";

export function VideoLink() {
  const [open, setOpen] = useState(false);

  // Open once on a visitor's first demo visit, so the video is not missed.
  useEffect(() => {
    if (localStorage.getItem("demo-video-seen")) return;
    localStorage.setItem("demo-video-seen", "1");
    setOpen(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-4 flex w-full items-center gap-2 border-t border-slate-200 pt-3.5 text-sm font-medium text-accent hover:underline"
      >
        <Icon name="play" className="size-4" />
        Watch the 1-minute video
      </button>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Tallyable product demo video"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-50 grid place-items-center bg-slate-900/55 p-6"
        >
          <div className="group relative w-full max-w-5xl">
            <button
              type="button"
              aria-label="Close the video"
              onClick={() => setOpen(false)}
              className="absolute right-3 top-3 z-10 grid size-10 place-items-center rounded-full bg-black/55 text-white opacity-0 transition hover:bg-black/80 focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100"
            >
              <Icon name="x" className="size-5" />
            </button>
            <video
              onClick={(e) => e.stopPropagation()}
              className="aspect-video w-full rounded-ui bg-black shadow-float"
              src="/demo/tallyable-demo.mp4"
              poster="/demo/tallyable-demo-poster.jpg"
              controls
              autoPlay
              playsInline
            />
          </div>
        </div>
      )}
    </>
  );
}
