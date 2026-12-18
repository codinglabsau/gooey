import type { MaybeRefOrGetter, Ref } from "vue"
import type { DataTableColumn, DataTableColumnVisibility } from "./types"
import { computed, reactive, ref, toValue } from "vue"
import { useLocalStorage } from "@vueuse/core"

export interface DataTableColumnsOptions {
  /** Save the user's choices to localStorage under this key. */
  storageKey?: string
  /** Hold the user's choices in your own ref instead, e.g. to save them on the server. */
  visibility?: Ref<DataTableColumnVisibility>
}

/**
 * Tracks which DataTable columns the user has shown or hidden. Render each column with
 * `v-if="columns.isVisible(key)"` and pass the result to DataTableColumnToggle.
 */
export function useDataTableColumns(
  definitions: MaybeRefOrGetter<DataTableColumn[]>,
  options: DataTableColumnsOptions = {},
) {
  const visibility =
    options.visibility ??
    (options.storageKey
      ? useLocalStorage<DataTableColumnVisibility>(options.storageKey, {})
      : ref<DataTableColumnVisibility>({}))

  const columns = computed(() => toValue(definitions))

  const column = (key: string): DataTableColumn => {
    const match = columns.value.find((definition) => definition.key === key)

    if (!match) {
      throw new Error(`Unknown DataTable column "${key}"`)
    }

    return match
  }

  const isVisible = (key: string): boolean => {
    const definition = column(key)

    if (definition.hideable === false) {
      return true
    }

    return visibility.value[key] ?? !definition.hidden
  }

  const setVisible = (key: string, visible: boolean) => {
    const { [key]: _previous, ...rest } = visibility.value

    visibility.value = visible === !column(key).hidden ? rest : { ...rest, [key]: visible }
  }

  const reset = () => {
    visibility.value = {}
  }

  return reactive({
    columns,
    visibility,
    isVisible,
    setVisible,
    reset,
    isDefault: computed(() => Object.keys(visibility.value).length === 0),
  })
}

export type DataTableColumns = ReturnType<typeof useDataTableColumns>
