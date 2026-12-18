<script setup lang="ts">
import type { HTMLAttributes } from "vue"
import type { DataTableRowAction } from "./types"
import { computed, ref } from "vue"
import { onClickOutside, onKeyStroke } from "@vueuse/core"
import { EllipsisIcon } from "lucide-vue-next"
import { cn } from "@/lib/utils"

const props = withDefaults(
  defineProps<{
    class?: HTMLAttributes["class"]
    actions: DataTableRowAction[]
    label?: string
  }>(),
  {
    label: "Actions",
  },
)

const root = ref<HTMLElement | null>(null)
const open = ref(false)

const nearestFirst = computed(() => [...props.actions].reverse())

const select = (action: DataTableRowAction) => {
  open.value = false
  ;(document.activeElement as HTMLElement | null)?.blur()
  action.onSelect()
}

onClickOutside(root, () => {
  open.value = false
})

onKeyStroke("Escape", () => {
  open.value = false
})
</script>

<template>
  <div
    v-if="props.actions.length > 0"
    ref="root"
    data-slot="data-table-row-actions"
    :data-state="open ? 'open' : 'closed'"
    :class="cn('group/actions flex items-center justify-end', props.class)"
  >
    <div class="relative flex items-center">
      <div
        role="menu"
        :aria-label="props.label"
        :class="
          cn(
            'absolute top-1/2 right-full z-40 hidden -translate-y-1/2 items-center divide-x rounded-l-md border border-r-0 bg-background shadow-md group-hover/actions:flex group-has-[:focus-visible]/actions:flex',
            open && 'flex',
          )
        "
      >
        <button
          v-for="action in nearestFirst"
          :key="action.label"
          type="button"
          role="menuitem"
          class="flex items-center gap-1.5 px-2.5 py-1 text-xs whitespace-nowrap text-muted-foreground first:rounded-l-md hover:bg-muted/50 hover:text-foreground focus-visible:bg-muted/50 focus-visible:outline-none"
          @click="select(action)"
        >
          <component :is="action.icon" v-if="action.icon" class="size-3.5" />
          {{ action.label }}
        </button>
      </div>

      <button
        type="button"
        :aria-label="props.label"
        aria-haspopup="menu"
        :aria-expanded="open"
        :class="
          cn(
            'flex items-center rounded-md border bg-background px-1.5 py-1 shadow-md group-hover/actions:rounded-l-none group-has-[:focus-visible]/actions:rounded-l-none focus-visible:outline-none',
            open && 'rounded-l-none',
          )
        "
        @click="open = !open"
      >
        <EllipsisIcon class="size-4 text-muted-foreground" />
      </button>
    </div>
  </div>
</template>
