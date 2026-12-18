<script setup lang="ts">
import type { DataTableRowKey } from "./types"
import type { DataTableSelection } from "./useDataTableSelection"
import { CheckIcon } from "lucide-vue-next"
import { Checkbox } from "@/components/checkbox"
import { TableCell } from "@/components/table"
import { cn } from "@/lib/utils"
import { injectDataTableContext } from "./context"
import { pinClasses } from "./pin"

const props = withDefaults(
  defineProps<{
    selection: DataTableSelection
    rowKey: DataTableRowKey
    label?: string
  }>(),
  {
    label: "Select row",
  },
)

const { blur } = injectDataTableContext()
</script>

<template>
  <TableCell
    data-slot="data-table-select-cell"
    data-pinned="left"
    :class="cn('w-10 max-w-10 min-w-10 p-0', pinClasses('cell', 'left', undefined, blur))"
  >
    <label class="flex h-full min-h-10 w-full cursor-pointer items-center justify-center">
      <Checkbox
        :model-value="props.selection.isSelected(props.rowKey)"
        :aria-label="props.label"
        class="border-input data-[state=checked]:border-foreground data-[state=checked]:bg-foreground data-[state=checked]:text-background"
        @update:model-value="props.selection.toggle(props.rowKey)"
      >
        <CheckIcon class="size-3.5" />
      </Checkbox>
    </label>
  </TableCell>
</template>
