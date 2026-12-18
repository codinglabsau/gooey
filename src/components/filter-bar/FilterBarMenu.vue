<script setup lang="ts">
import type { HTMLAttributes } from "vue"
import type { FilterDefinition } from "./types"
import { computed, nextTick, ref, watch } from "vue"
import { ChevronLeftIcon, FilterIcon } from "lucide-vue-next"
import { Badge } from "@/components/badge"
import { Button } from "@/components/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/popover"
import { cn } from "@/lib/utils"
import { hiddenFromClasses } from "./breakpoints"
import { injectFilterBarContext } from "./context"
import { filterDisplayValue, filterEditorClasses } from "./display"
import FilterEditor from "./FilterEditor.vue"
import FilterSlot from "./FilterSlot"

const props = withDefaults(
  defineProps<{
    class?: HTMLAttributes["class"]
    align?: "start" | "center" | "end"
  }>(),
  {
    class: undefined,
    align: "start",
  },
)

const { filters, values, text, activeFilterCount, apply, clearAll, collapse, chipsRendered } =
  injectFilterBarContext()

const collapsedOnly = computed(() =>
  chipsRendered.value ? hiddenFromClasses[collapse.value] : undefined,
)

const itemClass = (definition: FilterDefinition) =>
  definition.pinned ? collapsedOnly.value : undefined

const triggerClass = computed(() =>
  filters.value.every((definition) => definition.pinned) ? collapsedOnly.value : undefined,
)

const displayValue = (definition: FilterDefinition) =>
  filterDisplayValue(definition, values.value[definition.key], text.value)

const open = ref(false)
const editingKey = ref<string | null>(null)
const editing = computed(() =>
  filters.value.find((definition) => definition.key === editingKey.value),
)
const backButton = ref<HTMLButtonElement | null>(null)

const edit = async (key: string) => {
  editingKey.value = key
  await nextTick()
  backButton.value!.focus()
}

watch(open, (isOpen) => {
  if (!isOpen) {
    editingKey.value = null
  }
})

const applyEditing = (value: unknown) => {
  apply(editing.value!.key, value)
  open.value = false
}

const clear = () => {
  clearAll()
  open.value = false
}
</script>

<template>
  <Popover v-model:open="open">
    <PopoverTrigger as-child>
      <Button
        variant="outline"
        size="sm"
        data-slot="filter-menu-trigger"
        :class="cn('h-8 gap-1.5 text-xs', triggerClass, props.class)"
      >
        <FilterIcon class="size-3.5" />
        {{ text.filters }}

        <Badge
          v-if="activeFilterCount > 0"
          data-slot="filter-menu-count"
          :class="cn('size-5 justify-center p-0 text-xs', collapsedOnly)"
        >
          {{ activeFilterCount }}
        </Badge>
      </Button>
    </PopoverTrigger>

    <PopoverContent
      :align="props.align"
      data-slot="filter-menu"
      :class="editing ? filterEditorClasses[editing.type] : 'w-60 p-1'"
    >
      <template v-if="editing">
        <button
          ref="backButton"
          type="button"
          class="mb-2 flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
          @click="editingKey = null"
        >
          <ChevronLeftIcon class="size-3.5" />
          {{ editing.label }}
        </button>

        <FilterEditor
          :definition="editing"
          :value="values[editing.key]"
          :labels="text"
          @apply="applyEditing"
        >
          <template #custom="{ value, apply: applyCustom }">
            <FilterSlot :filter-key="editing.key" :value="value" :apply="applyCustom" />
          </template>
        </FilterEditor>
      </template>

      <template v-else>
        <button
          v-for="definition in filters"
          :key="definition.key"
          type="button"
          :class="
            cn(
              'flex w-full items-center justify-between gap-3 rounded px-2 py-1.5 text-left text-sm hover:bg-muted',
              itemClass(definition),
            )
          "
          @click="edit(definition.key)"
        >
          <span class="shrink-0">{{ definition.label }}</span>

          <span v-if="displayValue(definition)" class="truncate text-xs text-primary">
            {{ displayValue(definition) }}
          </span>
        </button>

        <div v-if="activeFilterCount > 0" :class="cn('mt-1 border-t pt-1', collapsedOnly)">
          <button
            type="button"
            class="w-full rounded px-2 py-1.5 text-left text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
            @click="clear"
          >
            {{ text.clearAll }}
          </button>
        </div>
      </template>
    </PopoverContent>
  </Popover>
</template>
