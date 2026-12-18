<script setup lang="ts">
import type { HTMLAttributes } from "vue"
import type { DataTableBlur } from "./types"
import { ref, toRef } from "vue"
import { useResizeObserver } from "@vueuse/core"
import { cn } from "@/lib/utils"
import { provideDataTableContext } from "./context"

const props = withDefaults(
  defineProps<{
    class?: HTMLAttributes["class"]
    tableClass?: HTMLAttributes["class"]
    blur?: DataTableBlur
  }>(),
  {
    class: undefined,
    tableClass: undefined,
    blur: "sm",
  },
)

provideDataTableContext({ blur: toRef(props, "blur"), selectable: ref(false) })

const scroller = ref<HTMLElement | null>(null)
const table = ref<HTMLElement | null>(null)
const canScrollLeft = ref(false)
const canScrollRight = ref(false)

const updateScrollIndicators = () => {
  const element = scroller.value

  if (!element) {
    return
  }

  canScrollLeft.value = element.scrollLeft > 0
  canScrollRight.value = element.scrollLeft < element.scrollWidth - element.clientWidth - 1
}

useResizeObserver([scroller, table], updateScrollIndicators)
</script>

<template>
  <div
    data-slot="data-table"
    :class="cn('relative min-h-0 shrink overflow-hidden rounded-lg border', props.class)"
  >
    <div
      ref="scroller"
      data-slot="data-table-scroller"
      :data-overflow-left="canScrollLeft || undefined"
      :data-overflow-right="canScrollRight || undefined"
      class="group/data-table max-h-full overflow-auto [&::-webkit-scrollbar]:size-2 [&::-webkit-scrollbar]:appearance-none [&::-webkit-scrollbar-thumb]:rounded [&::-webkit-scrollbar-thumb]:bg-muted-foreground/30 [&::-webkit-scrollbar-thumb:hover]:bg-muted-foreground/50 [&::-webkit-scrollbar-track]:bg-muted"
      @scroll="updateScrollIndicators"
    >
      <table
        ref="table"
        :class="
          cn(
            'w-full min-w-full caption-bottom border-separate border-spacing-0 bg-background text-sm',
            '[&_tbody_tr:last-child>td]:border-b-0 [&_tbody_tr>td]:border-b',
            props.tableClass,
          )
        "
      >
        <slot />
      </table>

      <slot name="empty" />
    </div>

    <div
      v-show="canScrollLeft"
      data-slot="data-table-fade-left"
      class="pointer-events-none absolute inset-y-0 left-0 z-10 w-6 rounded-l-lg bg-gradient-to-r from-background/80 to-transparent"
    />

    <div
      v-show="canScrollRight"
      data-slot="data-table-fade-right"
      class="pointer-events-none absolute inset-y-0 right-0 z-10 w-6 rounded-r-lg bg-gradient-to-l from-background/80 to-transparent"
    />
  </div>
</template>
