<script setup lang="ts">
import type { DataTableBulkAction } from "./types"
import type { DataTableSelection } from "./useDataTableSelection"
import { computed } from "vue"
import { useMediaQuery } from "@vueuse/core"
import { EllipsisIcon, XIcon } from "lucide-vue-next"
import { Button } from "@/components/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/dropdown-menu"
import { cn } from "@/lib/utils"

const props = withDefaults(
  defineProps<{
    selection: DataTableSelection
    actions: DataTableBulkAction[]
    /** How many actions get their own button; the rest go in the menu. 0 puts them all in the menu. */
    maxButtons?: number
    selectedLabel?: (count: number) => string
    selectAllLabel?: string
    moreLabel?: string
    clearLabel?: string
  }>(),
  {
    maxButtons: 3,
    selectedLabel: (count: number) => `${count} selected`,
    selectAllLabel: "Select all",
    moreLabel: "More actions",
    clearLabel: "Clear selection",
  },
)

const buttons = computed(() => props.actions.slice(0, props.maxButtons))
const overflow = computed(() => props.actions.slice(props.maxButtons))
const isWide = useMediaQuery("(min-width: 640px)")
const menuActions = computed(() => (isWide.value ? overflow.value : props.actions))

const run = (action: DataTableBulkAction) => {
  action.onSelect(props.selection.selectedKeys)
}
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="translate-y-4 opacity-0"
      leave-active-class="transition duration-150 ease-in"
      leave-to-class="translate-y-4 opacity-0"
    >
      <div
        v-if="props.selection.count > 0"
        data-slot="data-table-bulk-actions"
        class="pointer-events-none fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 flex justify-center px-4"
      >
        <div
          role="toolbar"
          :aria-label="props.selectedLabel(props.selection.count)"
          class="pointer-events-auto flex max-w-full items-center gap-1 rounded-xl border bg-background p-1.5 text-sm shadow-lg"
        >
          <span
            data-slot="data-table-bulk-count"
            class="px-2 font-medium whitespace-nowrap tabular-nums"
          >
            {{ props.selectedLabel(props.selection.count) }}
          </span>

          <Button
            v-if="!props.selection.allSelected"
            variant="ghost"
            size="sm"
            class="text-muted-foreground"
            @click="props.selection.selectAll()"
          >
            {{ props.selectAllLabel }}
          </Button>

          <div v-if="props.actions.length > 0" class="mx-1 h-5 w-px shrink-0 bg-border" />

          <Button
            v-for="action in buttons"
            :key="action.label"
            variant="ghost"
            size="sm"
            :class="cn('hidden sm:inline-flex', action.destructive && 'text-destructive')"
            @click="run(action)"
          >
            <component :is="action.icon" v-if="action.icon" />
            {{ action.label }}
          </Button>

          <DropdownMenu v-if="props.actions.length > 0">
            <DropdownMenuTrigger as-child>
              <Button
                variant="ghost"
                size="icon-sm"
                data-slot="data-table-bulk-more"
                :aria-label="props.moreLabel"
                :class="overflow.length === 0 && 'sm:hidden'"
              >
                <EllipsisIcon />
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent side="top" align="end" class="min-w-44">
              <DropdownMenuItem
                v-for="action in menuActions"
                :key="action.label"
                :class="action.destructive && 'text-destructive'"
                @select="run(action)"
              >
                <component :is="action.icon" v-if="action.icon" />
                {{ action.label }}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <div class="mx-1 h-5 w-px shrink-0 bg-border" />

          <Button
            variant="ghost"
            size="icon-sm"
            :aria-label="props.clearLabel"
            @click="props.selection.clear()"
          >
            <XIcon />
          </Button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
