"use client";
// Download card on the Export step: the Excel summary and the receipts PDF, each tile one button.
const SVG = { width: 22, height: 26, viewBox: "0 0 22 26", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const TableIcon = () => (
  <svg {...SVG} className="shrink-0 text-accent" aria-hidden>
    <path d="M3.75 3.75h14.5a2 2 0 0 1 2 2v3.75H1.75V5.75a2 2 0 0 1 2-2z" fill="currentColor" />
    <rect x="1.75" y="3.75" width="18.5" height="18.5" rx="2" />
    <path d="M1.75 14h18.5M1.75 18.25h18.5M8 9.5v12.75" />
  </svg>
);

const ReceiptIcon = () => (
  <svg {...SVG} className="shrink-0 text-accent" aria-hidden>
    <path d="M4 2.75h14v20.5l-2.33-1.5-2.34 1.5L11 21.75l-2.33 1.5-2.34-1.5L4 23.25z" />
    <path d="M7.5 8h7M7.5 12h7M7.5 16h4.5" />
  </svg>
);

function Tile({ href, icon, name, kind, onGet }: { href: string | null; icon: React.ReactNode; name: string; kind: string; onGet?: () => void }) {
  const look = "flex h-[42px] flex-auto items-center gap-2.5 rounded-ui border border-slate-300 bg-white px-3 text-left";
  const text = (
    <span className="min-w-0">
      <span className="block whitespace-nowrap text-[13px] leading-[15px] font-semibold text-ink">{name}</span>
      <span className="-mt-0.5 block text-xs leading-3 text-slate-500">{kind}</span>
    </span>
  );
  if (!href) return <span className={`${look} cursor-not-allowed opacity-50`} aria-disabled="true">{icon}{text}</span>;
  return (
    <a className={`${look} transition hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent`}
      href={href} download onClick={onGet}>{icon}{text}</a>
  );
}

/** `eventId` null: sample data, tiles off with a note. `ready` false: no accepted receipt yet, tiles off. */
export function DownloadCard({ eventId, ready = true, onGet, children }:
  { eventId: string | null; ready?: boolean; onGet?: () => void; children?: React.ReactNode }) {
  const link = (path: string) => (ready && eventId ? `/files/${path}/${eventId}` : null);
  return (
    <div className="card mt-auto px-4 py-3">
      <h2 className="h2">Download</h2>
      <div className="mt-2 flex gap-2">
        <Tile href={link("xlsx")} icon={<TableIcon />} name="Excel (Summary)" kind="XLSX" onGet={onGet} />
        <Tile href={link("receipts")} icon={<ReceiptIcon />} name="Receipts" kind="PDF" onGet={onGet} />
      </div>
      {!eventId && <p className="mt-2 text-xs text-slate-600">Sample only, so there are no files here. Your own events download both.</p>}
      {children}
    </div>
  );
}
