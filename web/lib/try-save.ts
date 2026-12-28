// Calls a save action from the browser. A dropped connection or a crash becomes an error the screen can show.
import { unstable_rethrow } from "next/navigation";

type Failed = { ok: false; error: string };
export type Saved = { ok: true } | Failed;

/** `lost` is the message when nobody knows if the action went through. Set it when a blind retry could do harm. */
export async function trySave<T>(work: () => Promise<T>, lost = "Couldn't save changes. Check your connection and try again."): Promise<T | Failed> {
  try {
    return await work();
  } catch (e) {
    unstable_rethrow(e); // an action's redirect arrives as an error, and Next has to get it
    return { ok: false, error: lost };
  }
}
