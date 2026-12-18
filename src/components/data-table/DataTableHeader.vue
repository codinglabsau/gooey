<script setup lang="ts">
import type { HTMLAttributes } from "vue"
import { cn } from "@/lib/utils"
import { injectDataTableContext } from "./context"
import { headerSurfaceClasses } from "./pin"

const props = withDefaults(
  defineProps<{
    class?: HTMLAttributes["class"]
    sticky?: boolean
  }>(),
  {
    class: undefined,
    sticky: true,
  },
)

const { blur } = injectDataTableContext()
</script>

<template>
  <thead
    data-slot="data-table-header"
    :class="
      cn(
        '[&_th]:border-b',
        headerSurfaceClasses[blur],
        props.sticky && 'sticky top-0 z-20',
        props.class,
      )
    "
  >
    <slot />
  </thead>
</template>
