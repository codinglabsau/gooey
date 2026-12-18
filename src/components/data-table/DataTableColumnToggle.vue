<script setup lang="ts">
import type { HTMLAttributes } from "vue"
import type { DataTableColumns } from "./useDataTableColumns"
import { computed } from "vue"
import { Settings2Icon } from "lucide-vue-next"
import { Button } from "@/components/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/dropdown-menu"
import { cn } from "@/lib/utils"

const props = withDefaults(
  defineProps<{
    columns: DataTableColumns
    label?: string
    resetLabel?: string
    class?: HTMLAttributes["class"]
  }>(),
  {
    label: "View",
    resetLabel: "Reset to default",
    class: undefined,
  },
)

const hideableColumns = computed(() =>
  props.columns.columns.filter((column) => column.hideable !== false),
)
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger as-child>
      <Button
        variant="outline"
        size="sm"
        data-slot="data-table-column-toggle"
        :class="cn('h-8 gap-1.5 text-xs', props.class)"
      >
        <Settings2Icon class="size-3.5" />
        {{ props.label }}
      </Button>
    </DropdownMenuTrigger>

    <DropdownMenuContent align="end" class="w-48">
      <DropdownMenuCheckboxItem
        v-for="column in hideableColumns"
        :key="column.key"
        :model-value="props.columns.isVisible(column.key)"
        @update:model-value="(visible: boolean) => props.columns.setVisible(column.key, visible)"
        @select.prevent
      >
        {{ column.label }}
      </DropdownMenuCheckboxItem>

      <DropdownMenuSeparator />

      <DropdownMenuItem :disabled="props.columns.isDefault" @select="props.columns.reset()">
        {{ props.resetLabel }}
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
