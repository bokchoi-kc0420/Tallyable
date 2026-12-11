// The event's receipts PDF, passed through from the API so the key stays on the server.
import { apiFetch } from "@/lib/api";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const res = await apiFetch(`/events/${(await params).id}/receipts.pdf`);
  if (!res.ok) return new Response((await res.json()).detail ?? "Couldn't generate the file.", { status: res.status });
  return new Response(res.body, { headers: {
    "Content-Type": "application/pdf", "Content-Disposition": res.headers.get("content-disposition") ?? "attachment" } });
}
