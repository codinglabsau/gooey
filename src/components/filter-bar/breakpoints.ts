import type { FilterBarBreakpoint } from "./types"

export type FilterBarCollapse = FilterBarBreakpoint | "never"

export const hiddenFromClasses: Record<FilterBarCollapse, string> = {
  never: "hidden",
  sm: "sm:hidden",
  md: "md:hidden",
  lg: "lg:hidden",
  xl: "xl:hidden",
}

export const chipsVisibilityClasses: Record<FilterBarCollapse, string> = {
  never: "contents",
  sm: "hidden sm:contents",
  md: "hidden md:contents",
  lg: "hidden lg:contents",
  xl: "hidden xl:contents",
}

export const searchGroupClasses: Record<FilterBarCollapse, string> = {
  never: "ml-auto flex-none",
  sm: "sm:ml-auto sm:flex-none",
  md: "md:ml-auto md:flex-none",
  lg: "lg:ml-auto lg:flex-none",
  xl: "xl:ml-auto xl:flex-none",
}
