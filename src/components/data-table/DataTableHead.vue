<script setup lang="ts">
import type { HTMLAttributes } from "vue"
import type { DataTableBreakpoint, DataTablePinSide } from "./types"
import { TableHead } from "@/components/table"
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
  <TableHead
    data-slot="data-table-head"
    :data-pinned="props.pin"
    :class="
      cn(
        'h-auto px-3 py-2 text-xs font-medium tracking-wider text-muted-foreground uppercase',
        pinClasses('head', props.pin, props.pinFrom, blur, selectable),
        props.class,
      )
    "
  >
    <slot />
  </TableHead>
</template>
