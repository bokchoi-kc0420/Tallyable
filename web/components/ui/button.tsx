// shadcn/ui Button, restyled to the Tallyable design system (classes live in app/globals.css).
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva("", {
  variants: { variant: { primary: "btn-primary", secondary: "btn-secondary", danger: "btn-danger", link: "btn-link" } },
  defaultVariants: { variant: "primary" },
});

type Props = React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean };

export function Button({ className, variant, asChild = false, ...props }: Props) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(buttonVariants({ variant }), className)} {...props} />;
}
