// shadcn/ui Badge, restyled: status colors only (green done, amber needs a look, red wrong, blue info, gray not started).
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva("", {
  variants: {
    variant: { gray: "badge-gray", blue: "badge-blue", green: "badge-green", amber: "badge-amber", red: "badge-red" },
  },
  defaultVariants: { variant: "gray" },
});

export function Badge({ className, variant, ...props }: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
