import type { Component } from "vue"

export type DataTableSortDirection = "asc" | "desc"

export interface DataTableSort {
  column: string
  direction: DataTableSortDirection
}

export type DataTablePinSide = "left" | "right"

export type DataTableBreakpoint = "sm" | "md" | "lg" | "xl" | "2xl"

export type DataTableBlur = "none" | "sm" | "md" | "lg"

export interface DataTableRowAction {
  label: string
  icon?: Component
  onSelect: () => void
}

export interface DataTableColumn {
  key: string
  label: string
  /** Hidden until the user turns it on. */
  hidden?: boolean
  /** Set false for columns the user can't hide, such as pinned ones. */
  hideable?: boolean
}

/** The user's departures from each column's default visibility, keyed by column. */
export type DataTableColumnVisibility = Record<string, boolean>

export type DataTableRowKey = string | number

export interface DataTableBulkAction {
  label: string
  icon?: Component
  /** Styles the action as destructive, e.g. delete. */
  destructive?: boolean
  onSelect: (keys: DataTableRowKey[]) => void
}
