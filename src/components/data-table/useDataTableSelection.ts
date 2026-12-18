import type { MaybeRefOrGetter, Ref } from "vue"
import type { DataTableRowKey } from "./types"
import { computed, reactive, ref, toValue, watch } from "vue"

export interface DataTableSelectionOptions<T> {
  /** The rows on the current page. */
  rows: MaybeRefOrGetter<T[]>
  /** A stable key for a row, usually its id. */
  key: (row: T) => DataTableRowKey
}

/**
 * Tracks which rows on the current page are selected. Rows that leave the page, for example
 * after paginating or deleting, drop out of the selection, so bulk actions only ever run against
 * rows the user can see.
 */
export function useDataTableSelection<T>(options: DataTableSelectionOptions<T>) {
  const selected = ref(new Set<DataTableRowKey>()) as Ref<Set<DataTableRowKey>>

  const keys = computed(() => toValue(options.rows).map(options.key))

  watch(keys, (current) => {
    const onPage = new Set(current)
    const kept = [...selected.value].filter((key) => onPage.has(key))

    if (kept.length !== selected.value.size) {
      selected.value = new Set(kept)
    }
  })

  const isSelected = (key: DataTableRowKey) => selected.value.has(key)

  const toggle = (key: DataTableRowKey) => {
    const next = new Set(selected.value)

    if (next.has(key)) {
      next.delete(key)
    } else {
      next.add(key)
    }

    selected.value = next
  }

  const allSelected = computed(() => keys.value.length > 0 && keys.value.every(isSelected))

  const selectAll = () => {
    selected.value = new Set(keys.value)
  }

  const clear = () => {
    selected.value = new Set()
  }

  return reactive({
    count: computed(() => selected.value.size),
    total: computed(() => keys.value.length),
    selectedKeys: computed(() => keys.value.filter(isSelected)),
    selectedRows: computed(() =>
      toValue(options.rows).filter((row) => isSelected(options.key(row))),
    ),
    allSelected,
    someSelected: computed(() => selected.value.size > 0 && !allSelected.value),
    isSelected,
    toggle,
    selectAll,
    clear,
    toggleAll: () => (allSelected.value ? clear() : selectAll()),
  })
}

export type DataTableSelection = ReturnType<typeof useDataTableSelection<unknown>>
