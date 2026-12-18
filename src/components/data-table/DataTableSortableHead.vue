<script setup lang="ts">
import type { HTMLAttributes } from "vue"
import type { DataTableBreakpoint, DataTablePinSide, DataTableSort } from "./types"
import { computed } from "vue"
import { ArrowUpDownIcon, ArrowUpNarrowWideIcon, ArrowUpWideNarrowIcon } from "lucide-vue-next"
import { cn } from "@/lib/utils"
import DataTableHead from "./DataTableHead.vue"

const props = defineProps<{
  class?: HTMLAttributes["class"]
  column: string
  pin?: DataTablePinSide
  pinFrom?: DataTableBreakpoint
}>()

const sort = defineModel<DataTableSort | null>("sort", { default: null })

const direction = computed(() =>
  sort.value?.column === props.column ? sort.value.direction : null,
)

const ariaSort = computed(() => {
  if (direction.value === "asc") {
    return "ascending"
  }

  if (direction.value === "desc") {
    return "descending"
  }

  return "none"
})

const toggle = () => {
  sort.value = {
    column: props.column,
    direction: direction.value === "asc" ? "desc" : "asc",
  }
}
</script>

<template>
  <DataTableHead
    :pin="props.pin"
    :pin-from="props.pinFrom"
    :aria-sort="ariaSort"
    :class="cn('cursor-pointer select-none', props.class)"
    @click="toggle"
  >
    <button
      type="button"
      data-slot="data-table-sort-button"
      class="flex items-center gap-1 uppercase focus-visible:underline focus-visible:outline-none"
      @click.stop="toggle"
    >
      <slot />

      <ArrowUpDownIcon v-if="direction === null" class="size-3.5 text-muted-foreground/60" />

      <ArrowUpNarrowWideIcon v-else-if="direction === 'asc'" class="size-3.5" />

      <ArrowUpWideNarrowIcon v-else class="size-3.5" />
    </button>
  </DataTableHead>
</template>
