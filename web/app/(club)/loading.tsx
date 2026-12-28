// Shown inside the club layout while a page waits for its data, so a click answers at once.
export default function Loading() {
  return (
    <div role="status">
      <span className="sr-only">Loading</span>
      <div className="animate-pulse" aria-hidden="true">
        <div className="h-8 w-64 rounded-ui bg-slate-200" />
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="h-24 rounded-ui bg-slate-100" />
          <div className="h-24 rounded-ui bg-slate-100" />
          <div className="h-24 rounded-ui bg-slate-100" />
        </div>
        <div className="mt-6 h-64 rounded-ui bg-slate-100" />
      </div>
    </div>
  );
}
