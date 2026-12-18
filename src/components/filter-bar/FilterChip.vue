<script setup lang="ts">
import type { HTMLAttributes } from "vue"
import { PlusIcon, XIcon } from "lucide-vue-next"
import { Button } from "@/components/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/popover"
import { cn } from "@/lib/utils"

const props = withDefaults(
  defineProps<{
    label: string
    value?: string | null
    contentClass?: HTMLAttributes["class"]
    clearLabel?: string
  }>(),
  {
    value: null,
    contentClass: undefined,
    clearLabel: "Clear",
  },
)

const emit = defineEmits<{
  clear: []
}>()

const open = defineModel<boolean>("open", { default: false })

const close = () => {
  open.value = false
}
</script>

<template>
  <Popover v-model:open="open">
    <div
      v-if="props.value"
      data-slot="filter-chip"
      data-state="active"
      class="inline-flex h-8 items-center rounded-md border bg-background text-xs"
    >
      <PopoverTrigger as-child>
        <button
          type="button"
          class="flex h-full items-center gap-1.5 rounded-l-md px-3 hover:bg-muted/50"
        >
          {{ props.label }}
          <span class="h-4 w-px bg-border" />

          <span class="font-semibold text-primary">{{ props.value }}</span>
        </button>
      </PopoverTrigger>

      <button
        type="button"
        :aria-label="`${props.clearLabel} ${props.label}`"
        class="flex h-full items-center rounded-r-md border-l px-2 text-muted-foreground hover:bg-muted/50 hover:text-foreground"
        @click="emit('clear')"
      >
        <XIcon class="size-3" />
      </button>
    </div>

    <PopoverTrigger v-else as-child>
      <Button
        data-slot="filter-chip"
        data-state="inactive"
        variant="outline"
        size="sm"
        class="gap-1.5 border-dashed text-xs text-muted-foreground"
      >
        <PlusIcon class="size-3.5" />
        {{ props.label }}
      </Button>
    </PopoverTrigger>

    <PopoverContent align="start" :class="cn('w-48 p-2', props.contentClass)">
      <slot :close="close" />
    </PopoverContent>
  </Popover>
</template>
