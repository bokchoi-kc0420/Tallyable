// A saved receipt photo, passed through from the API so the key stays on the server.
import { apiFetch } from "@/lib/api";

export async function GET(_: Request, { params }: { params: Promise<{ club: string; sha: string }> }) {
  const { club, sha } = await params;
  const res = await apiFetch(`/clubs/${club}/photos/${sha}`);
  if (!res.ok) return new Response("Photo not found.", { status: res.status });
  return new Response(res.body, { headers: { "Content-Type": res.headers.get("content-type")!, "Cache-Control": "private, max-age=86400" } });
}
