// The 6-step bar on event screens. Done steps link back, future steps are gray and cannot be clicked.
import Link from "next/link";
import { Icon } from "@/components/icon";
import { STEPS, STEP_PATHS } from "@/lib/screens";

const STEP_ICONS = ["calendar", "doc", "clipboard-check", "banknotes", "table", "users"];

// The bar and label are 32px tall; the invisible ::before makes the hit area 40px.
const HIT = "relative block before:absolute before:inset-x-0 before:-inset-y-1";

type Props = { step: number; status: string; crumb?: string; id?: string; reached?: number };

/** `id` links the steps to one event; `reached` is the last step that event can open (the current one if left out). */
export function StepBar({ step, status, crumb = "Film Society / Film Night", id, reached = step }: Props) {
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="eyebrow wrap-anywhere">{crumb}</p>
        <p className="num text-sm font-medium text-ink">{status}</p>
      </div>
      <ol className="mt-3 grid grid-cols-3 gap-2 text-sm sm:grid-cols-6">
        {STEPS.map((label, i) => <Step key={label} n={i + 1} label={label} current={step} top={Math.max(step, reached)} id={id} />)}
      </ol>
    </div>
  );
}

function Step({ n, label, current, top, id }: { n: number; label: string; current: number; top: number; id?: string }) {
  const done = n < top && n !== current, now = n === current;
  const bar = done ? "bg-ink transition-colors duration-150 group-hover:bg-slate-500" : now ? "bg-accent" : "bg-slate-200";
  const txt = now
    ? "font-semibold text-accent"
    : done ? "text-slate-700 transition-colors duration-150 group-hover:text-ink group-hover:underline underline-offset-4" : "text-slate-500";
  const inner = (
    <>
      <span className={`block h-1 rounded-full ${bar}`} />
      <span className={`mt-2 flex items-center gap-1.5 ps-1.5 ${txt}`}>
        <Icon name={done ? "check-circle" : STEP_ICONS[n - 1]} className="size-4 shrink-0" />
        <span className="num">{n}</span> {label}
      </span>
    </>
  );
  if (n > top) {
    return (
      <li>
        <span className={`${HIT} cursor-not-allowed`} title="Finish the step you are on first">
          {inner}
          <span className="sr-only">Not available yet. Finish the step you are on first.</span>
        </span>
      </li>
    );
  }
  return (
    <li>
      <Link href={id ? `${STEP_PATHS[n - 1]}?id=${id}` : STEP_PATHS[n - 1]!} className={`${HIT} group rounded-ui focus-visible:outline-2 focus-visible:outline-accent`} aria-current={now ? "step" : undefined}>
        {inner}
      </Link>
    </li>
  );
}
