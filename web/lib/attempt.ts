// Runs a save for a server action. A failure comes back as { error } with the API's own sentence,
// so the screen can show it next to the button that failed.
import "server-only";
import { revalidatePath } from "next/cache";
import { ApiError } from "@/lib/api";

type Result<T> = { ok: true; data: T } | { ok: false; error: string };

/** `creates`: a server error (a timeout, say) can come after the change was saved, and a repeat could do harm, so it is thrown for trySave's `lost` message. */
export async function attempt<T>(work: () => Promise<T>, creates = false): Promise<Result<T>> {
  try {
    const data = await work();
    revalidatePath("/", "layout");
    return { ok: true, data };
  } catch (e) {
    if (!(e instanceof ApiError)) throw e; // redirects and real bugs go on as usual
    if (creates && e.status >= 500) throw e;
    return { ok: false, error: e.message };
  }
}
