"use client";
import { useState } from "react";
import { Dialog } from "@/components/dialog";
import { Icon } from "@/components/icon";

export function VideoLink() {
  const [open, setOpen] = useState(false);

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
        <Dialog aria-label="Tallyable product demo video" onClose={() => setOpen(false)}>
          <div className="relative w-full max-w-5xl">
            <button
              type="button"
              data-autofocus
              aria-label="Close the video"
              onClick={() => setOpen(false)}
              className="absolute right-3 top-3 z-10 grid size-10 place-items-center rounded-full bg-black/55 text-white transition hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Icon name="x" className="size-5" />
            </button>
            <video
              className="aspect-video w-full rounded-ui bg-black shadow-float"
              src="/demo/tallyable-demo.mp4"
              poster="/demo/tallyable-demo-poster.jpg"
              controls
              autoPlay
              playsInline
            />
          </div>
        </Dialog>
      )}
    </>
  );
}
