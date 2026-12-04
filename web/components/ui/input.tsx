// shadcn/ui Input, restyled. Add "input-error" and aria-invalid for the wrong-value state.
import { cn } from "@/lib/utils";

export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return <input className={cn("input", className)} {...props} />;
}
