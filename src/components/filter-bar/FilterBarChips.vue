<script setup lang="ts">
import type { FilterDefinition } from "./types"
import { computed, onBeforeUnmount } from "vue"
import { chipsVisibilityClasses } from "./breakpoints"
import { injectFilterBarContext } from "./context"
import { filterDisplayValue, filterEditorClasses } from "./display"
import FilterChip from "./FilterChip.vue"
import FilterEditor from "./FilterEditor.vue"
import FilterSlot from "./FilterSlot"
import { isBlankFilterValue } from "./values"

const props = withDefaults(
  defineProps<{
    clearable?: boolean
  }>(),
  {
    clearable: true,
  },
)

const { filters, values, text, activeFilterCount, apply, clearAll, collapse, chipsRendered } =
  injectFilterBarContext()

chipsRendered.value = true

onBeforeUnmount(() => {
  chipsRendered.value = false
})

const chipFilters = computed(() =>
  filters.value.filter(
    (definition) => definition.pinned || !isBlankFilterValue(values.value[definition.key]),
  ),
)

const displayValue = (definition: FilterDefinition) =>
  filterDisplayValue(definition, values.value[definition.key], text.value)
</script>

<template>
  <div data-slot="filter-bar-chips" :class="chipsVisibilityClasses[collapse]">
    <FilterChip
      v-for="definition in chipFilters"
      :key="definition.key"
      :label="definition.label"
      :value="displayValue(definition)"
      :clear-label="text.clear"
      :content-class="filterEditorClasses[definition.type]"
      @clear="apply(definition.key, undefined)"
    >
      <template #default="{ close }">
        <FilterEditor
          :definition="definition"
          :value="values[definition.key]"
          :labels="text"
          @apply="(value: unknown) => (apply(definition.key, value), close())"
        >
          <template #custom="{ value, apply: applyCustom }">
            <FilterSlot :filter-key="definition.key" :value="value" :apply="applyCustom" />
          </template>
        </FilterEditor>
      </template>
    </FilterChip>

    <button
      v-if="props.clearable && activeFilterCount > 0"
      type="button"
      class="text-xs whitespace-nowrap text-muted-foreground underline hover:text-foreground"
      @click="clearAll"
    >
      {{ text.clearAll }}
    </button>
  </div>
</template>
