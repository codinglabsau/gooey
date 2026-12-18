<script setup lang="ts">
import type { DataTableSelection } from "./useDataTableSelection"
import { computed, onBeforeUnmount } from "vue"
import { MinusIcon, CheckIcon } from "lucide-vue-next"
import { Checkbox } from "@/components/checkbox"
import { TableHead } from "@/components/table"
import { cn } from "@/lib/utils"
import { injectDataTableContext } from "./context"
import { pinClasses } from "./pin"

const props = withDefaults(
  defineProps<{
    selection: DataTableSelection
    label?: string
  }>(),
  {
    label: "Select all rows",
  },
)

const { blur, selectable } = injectDataTableContext()

selectable.value = true

onBeforeUnmount(() => {
  selectable.value = false
})

const state = computed(() =>
  props.selection.allSelected ? true : props.selection.someSelected ? "indeterminate" : false,
)
</script>

<template>
  <TableHead
    data-slot="data-table-select-head"
    data-pinned="left"
    :class="cn('w-10 max-w-10 min-w-10 px-0', pinClasses('head', 'left', undefined, blur))"
  >
    <label class="flex h-full min-h-9 w-full cursor-pointer items-center justify-center">
      <Checkbox
        :model-value="state"
        :disabled="props.selection.total === 0"
        :aria-label="props.label"
        class="border-input data-[state=checked]:border-foreground data-[state=checked]:bg-foreground data-[state=checked]:text-background data-[state=indeterminate]:border-foreground data-[state=indeterminate]:bg-foreground data-[state=indeterminate]:text-background"
        @update:model-value="props.selection.toggleAll()"
      >
        <MinusIcon v-if="state === 'indeterminate'" class="size-3.5" />

        <CheckIcon v-else class="size-3.5" />
      </Checkbox>
    </label>
  </TableHead>
</template>
