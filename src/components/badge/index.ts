import { type VariantProps, cva } from "class-variance-authority"

export { default as Badge } from "./Badge.vue"

export const badgeVariants = cva(
  "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground shadow hover:bg-primary/80",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
        destructive:
          "border-transparent bg-destructive text-destructive-foreground shadow hover:bg-destructive/80",
        success: "border-transparent bg-success text-success-foreground shadow hover:bg-success/80",
        warning: "border-transparent bg-warning text-warning-foreground shadow hover:bg-warning/80",
        outline: "text-foreground",
        "success-soft":
          "border-success/25 bg-success/10 text-[color:color-mix(in_srgb,hsl(var(--success))_50%,hsl(var(--foreground)))]",
        "destructive-soft":
          "border-destructive/25 bg-destructive/10 text-[color:color-mix(in_srgb,hsl(var(--destructive))_50%,hsl(var(--foreground)))]",
        "warning-soft":
          "border-warning/25 bg-warning/10 text-[color:color-mix(in_srgb,hsl(var(--warning))_50%,hsl(var(--foreground)))]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
)

export type BadgeVariants = VariantProps<typeof badgeVariants>
