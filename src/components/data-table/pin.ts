import type { DataTableBlur, DataTableBreakpoint, DataTablePinSide } from "./types"

const stickyClasses: Record<DataTableBreakpoint | "base", string> = {
  base: "sticky",
  sm: "sm:sticky",
  md: "md:sticky",
  lg: "lg:sticky",
  xl: "xl:sticky",
  "2xl": "2xl:sticky",
}

const edgeShadowClasses: Record<DataTablePinSide, Record<DataTableBreakpoint | "base", string>> = {
  left: {
    base: "group-data-[overflow-left]/data-table:shadow-[2px_0_6px_-2px_rgba(0,0,0,0.08)]",
    sm: "sm:group-data-[overflow-left]/data-table:shadow-[2px_0_6px_-2px_rgba(0,0,0,0.08)]",
    md: "md:group-data-[overflow-left]/data-table:shadow-[2px_0_6px_-2px_rgba(0,0,0,0.08)]",
    lg: "lg:group-data-[overflow-left]/data-table:shadow-[2px_0_6px_-2px_rgba(0,0,0,0.08)]",
    xl: "xl:group-data-[overflow-left]/data-table:shadow-[2px_0_6px_-2px_rgba(0,0,0,0.08)]",
    "2xl": "2xl:group-data-[overflow-left]/data-table:shadow-[2px_0_6px_-2px_rgba(0,0,0,0.08)]",
  },
  right: {
    base: "group-data-[overflow-right]/data-table:shadow-[-2px_0_6px_-2px_rgba(0,0,0,0.08)]",
    sm: "sm:group-data-[overflow-right]/data-table:shadow-[-2px_0_6px_-2px_rgba(0,0,0,0.08)]",
    md: "md:group-data-[overflow-right]/data-table:shadow-[-2px_0_6px_-2px_rgba(0,0,0,0.08)]",
    lg: "lg:group-data-[overflow-right]/data-table:shadow-[-2px_0_6px_-2px_rgba(0,0,0,0.08)]",
    xl: "xl:group-data-[overflow-right]/data-table:shadow-[-2px_0_6px_-2px_rgba(0,0,0,0.08)]",
    "2xl": "2xl:group-data-[overflow-right]/data-table:shadow-[-2px_0_6px_-2px_rgba(0,0,0,0.08)]",
  },
}

export function pinClasses(
  part: "head" | "cell",
  side: DataTablePinSide | undefined,
  from: DataTableBreakpoint | undefined,
  blur: DataTableBlur,
  besideSelect = false,
): string[] {
  if (!side) {
    return []
  }

  const breakpoint = from ?? "base"
  const edge = side === "right" ? "right-0" : besideSelect ? "left-10" : "left-0"

  if (part === "head") {
    return [blur === "none" ? "bg-muted" : "", stickyClasses[breakpoint], edge, "z-30"]
  }

  return [
    stickyClasses[breakpoint],
    edge,
    "z-10",
    cellSurfaceClasses[blur],
    "transition-shadow",
    edgeShadowClasses[side][breakpoint],
  ]
}

export const headerSurfaceClasses: Record<DataTableBlur, string> = {
  none: "bg-muted",
  sm: "bg-muted/50 [&_th]:backdrop-blur-sm",
  md: "bg-muted/50 [&_th]:backdrop-blur-md",
  lg: "bg-muted/50 [&_th]:backdrop-blur-lg",
}

const cellSurfaceClasses: Record<DataTableBlur, string> = {
  none: "bg-background [tr:hover>&]:bg-muted [tr[data-state=selected]>&]:bg-muted",
  sm: "bg-background/60 backdrop-blur-sm [tr:hover>&]:bg-transparent [tr[data-state=selected]>&]:bg-transparent",
  md: "bg-background/60 backdrop-blur-md [tr:hover>&]:bg-transparent [tr[data-state=selected]>&]:bg-transparent",
  lg: "bg-background/60 backdrop-blur-lg [tr:hover>&]:bg-transparent [tr[data-state=selected]>&]:bg-transparent",
}
