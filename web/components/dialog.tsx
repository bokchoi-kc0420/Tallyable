"use client";
import { useLayoutEffect, useRef } from "react";

type Props = { onClose: () => void; children: React.ReactNode } & Pick<React.ComponentProps<"dialog">, "aria-label" | "aria-labelledby">;

/** Native modal: the browser keeps focus inside and returns it to the trigger. Mark the safe button with data-autofocus. */
export function Dialog({ onClose, children, ...aria }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  // Layout effect, not effect: close() must run before React removes the node, or focus is not returned.
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    dialog.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      {...aria}
      className="size-full max-h-none max-w-none place-items-center bg-transparent p-4 backdrop:bg-slate-900/40 open:grid"
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {children}
    </dialog>
  );
}
