import { useEffect, useRef } from "react";

type Next = { target: string | Element | null; from: Element | null };

/**
 * Keeps a keyboard user's place when an edit removes or disables the control they used.
 * Call the returned function with the edit: focus moves to `target` (an id or an element) once it is on the page and
 * `wait` is over. It stays put if the person has moved on from `from`, the control that started the edit.
 */
export function useFocusNext(wait = false) {
  const next = useRef<Next | null>(null);
  useEffect(() => {
    if (wait || !next.current) return;
    const { target, from } = next.current;
    const el = (typeof target === "string" ? document.getElementById(target) : target) as HTMLElement | null;
    if (!el) return;
    next.current = null;
    const active = document.activeElement;
    if (active && active !== document.body && active !== from) return;
    el.focus({ preventScroll: true });
    if (el.matches(":focus-visible")) el.scrollIntoView({ block: "nearest" }); // a mouse click never makes the page jump
  });
  return (target: Next["target"], from: Next["from"] = document.activeElement) => { next.current = { target, from }; };
}
