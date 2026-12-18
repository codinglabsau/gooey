import type { ComputedRef, Ref, Slots } from "vue"
import type { FilterBarCollapse } from "./breakpoints"
import type { FilterBarLabels, FilterDefinition, FilterValues } from "./types"
import { createContext } from "@/lib/createContext"

export interface FilterBarContext {
  filters: Ref<FilterDefinition[]>
  values: Ref<FilterValues>
  text: ComputedRef<FilterBarLabels>
  activeFilterCount: ComputedRef<number>
  apply: (key: string, value: unknown) => void
  clearAll: () => void
  searchDraft: Ref<string>
  submitSearch: () => void
  loading: Ref<boolean>
  searchPlaceholder: Ref<string>
  collapse: Ref<FilterBarCollapse>
  chipsRendered: Ref<boolean>
  slots: Slots
}

export const [injectFilterBarContext, provideFilterBarContext] =
  createContext<FilterBarContext>("FilterBar")
