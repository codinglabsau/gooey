import type { WritableComputedRef } from "vue"
import type { FilterValues } from "@/components/filter-bar/types"
import type { DataTableState } from "./query"
import type { DataTableSort } from "./types"
import { computed, reactive, watch } from "vue"

export interface UseDataTableStateOptions {
  /**
   * The applied state, usually read from the URL or page props. It is re-read whenever it
   * changes (back/forward navigation, a server round trip) without calling `onChange`.
   */
  state: () => Partial<DataTableState>
  /** Called once per user change, with every change made in the same tick batched together. */
  onChange: (state: DataTableState) => void
}

export interface UseDataTableStateReturn {
  sort: WritableComputedRef<DataTableSort | null>
  filters: WritableComputedRef<FilterValues>
  search: WritableComputedRef<string>
  page: WritableComputedRef<string | number | null>
  cursor: WritableComputedRef<string | null>
  state: Readonly<DataTableState>
}

/**
 * Holds a server-driven table's sort, filters, search and page or cursor, independent of how
 * the request is made. Filter and search changes return to the first page; sort changes keep
 * the page but drop the cursor, since a cursor only holds for the order it was made in.
 */
export function useDataTableState(options: UseDataTableStateOptions): UseDataTableStateReturn {
  const state = reactive<DataTableState>({
    sort: null,
    filters: {},
    search: "",
    page: null,
    cursor: null,
  })

  const sync = (applied: Partial<DataTableState>) => {
    state.sort = applied.sort ?? null
    state.filters = applied.filters ?? {}
    state.search = applied.search ?? ""
    state.page = applied.page ?? null
    state.cursor = applied.cursor ?? null
  }

  watch(options.state, sync, { immediate: true, deep: true })

  let pending = false

  const changed = () => {
    if (pending) {
      return
    }

    pending = true

    queueMicrotask(() => {
      pending = false
      options.onChange({ ...state, filters: { ...state.filters } })
    })
  }

  const sort = computed({
    get: () => state.sort,
    set: (value: DataTableSort | null) => {
      state.sort = value
      state.cursor = null
      changed()
    },
  })

  const filters = computed({
    get: () => state.filters,
    set: (value: FilterValues) => {
      state.filters = value
      state.page = null
      state.cursor = null
      changed()
    },
  })

  const search = computed({
    get: () => state.search,
    set: (value: string) => {
      state.search = value
      state.page = null
      state.cursor = null
      changed()
    },
  })

  const page = computed({
    get: () => state.page,
    set: (value: string | number | null) => {
      state.page = value
      state.cursor = null
      changed()
    },
  })

  const cursor = computed({
    get: () => state.cursor,
    set: (value: string | null) => {
      state.cursor = value
      state.page = null
      changed()
    },
  })

  return { sort, filters, search, page, cursor, state }
}
