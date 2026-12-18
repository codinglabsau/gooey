<script setup lang="ts">
import type { HTMLAttributes } from "vue"
import type { DataTableBreakpoint, DataTablePinSide } from "./types"
import { TableCell } from "@/components/table"
import { cn } from "@/lib/utils"
import { injectDataTableContext } from "./context"
import { pinClasses } from "./pin"

const props = defineProps<{
  class?: HTMLAttributes["class"]
  pin?: DataTablePinSide
  pinFrom?: DataTableBreakpoint
}>()

const { blur, selectable } = injectDataTableContext()
</script>

<template>
  <TableCell
    data-slot="data-table-cell"
    :data-pinned="props.pin"
    :class="
      cn('px-3 py-2', pinClasses('cell', props.pin, props.pinFrom, blur, selectable), props.class)
    "
  >
    <slot />
  </TableCell>
</template>
