export interface FilterOption {
  value: string
  label: string
}

export interface FilterRange {
  from?: string
  to?: string
}

export type FilterValues = Record<string, unknown>

interface BaseFilter {
  key: string
  label: string
  /** Heading for the range popover, when it should differ from the chip label. */
  title?: string
  /** Always show this filter as a chip. Unpinned filters live in the Filters menu until they have a value, and every filter moves into the menu below the collapse breakpoint. */
  pinned?: boolean
}

export interface SelectFilter extends BaseFilter {
  type: "select"
  options: FilterOption[]
}

export interface RangeFilter extends BaseFilter {
  type: "range"
  min?: number
  step?: number
}

export interface DateRangeFilter extends BaseFilter {
  type: "date-range"
}

export interface CustomFilter extends BaseFilter {
  type: "custom"
  /** Text shown in the active chip; defaults to the raw value. */
  display?: (value: unknown) => string
}

export type FilterDefinition = SelectFilter | RangeFilter | DateRangeFilter | CustomFilter

export interface FilterBarLabels {
  filters: string
  apply: string
  clearAll: string
  clear: string
  all: string
  from: string
  to: string
  min: string
  max: string
  since: string
  until: string
  search: string
}

export type FilterBarBreakpoint = "sm" | "md" | "lg" | "xl"
