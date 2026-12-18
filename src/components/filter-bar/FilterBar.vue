<script setup lang="ts">
import type { HTMLAttributes } from "vue"
import type { FilterBarBreakpoint, FilterBarLabels, FilterDefinition, FilterValues } from "./types"
import { computed, ref, toRef, useSlots, watch } from "vue"
import { cn } from "@/lib/utils"
import { searchGroupClasses } from "./breakpoints"
import { provideFilterBarContext } from "./context"
import FilterBarChips from "./FilterBarChips.vue"
import FilterBarMenu from "./FilterBarMenu.vue"
import FilterBarSearch from "./FilterBarSearch.vue"
import { isBlankFilterValue, normaliseFilterValue } from "./values"

const props = withDefaults(
  defineProps<{
    class?: HTMLAttributes["class"]
    filters: FilterDefinition[]
    searchable?: boolean
    searchPlaceholder?: string
    loading?: boolean
    labels?: Partial<FilterBarLabels>
    collapseBelow?: FilterBarBreakpoint | "never"
  }>(),
  {
    class: undefined,
    searchable: true,
    searchPlaceholder: "Search...",
    loading: false,
    labels: () => ({}),
    collapseBelow: "lg",
  },
)

const emit = defineEmits<{
  clear: []
}>()

const values = defineModel<FilterValues>({ default: () => ({}) })
const search = defineModel<string>("search", { default: "" })

const text = computed<FilterBarLabels>(() => ({
  filters: "Filters",
  apply: "Apply",
  clearAll: "Clear all",
  clear: "Clear",
  all: "All",
  from: "From",
  to: "To",
  min: "Min",
  max: "Max",
  since: "from",
  until: "until",
  search: "Search",
  ...props.labels,
}))

const filterKeys = computed(() => props.filters.map((definition) => definition.key))

const activeFilterCount = computed(
  () => filterKeys.value.filter((key) => !isBlankFilterValue(values.value[key])).length,
)

const apply = (key: string, value: unknown) => {
  const next = { ...values.value }

  if (isBlankFilterValue(value)) {
    delete next[key]
  } else {
    next[key] = normaliseFilterValue(value)
  }

  values.value = next
}

const clearAll = () => {
  values.value = Object.fromEntries(
    Object.entries(values.value).filter(([key]) => !filterKeys.value.includes(key)),
  )
  emit("clear")
}

const searchDraft = ref(search.value)

watch(search, (value) => {
  searchDraft.value = value
})

watch(searchDraft, (value) => {
  if (!value && search.value) {
    search.value = ""
  }
})

const submitSearch = () => {
  search.value = searchDraft.value
}

const collapse = toRef(props, "collapseBelow")

provideFilterBarContext({
  filters: toRef(props, "filters"),
  values,
  text,
  activeFilterCount,
  apply,
  clearAll,
  searchDraft,
  submitSearch,
  loading: toRef(props, "loading"),
  searchPlaceholder: toRef(props, "searchPlaceholder"),
  collapse,
  chipsRendered: ref(false),
  slots: useSlots(),
})
</script>

<template>
  <div data-slot="filter-bar" :class="props.class">
    <slot>
      <div class="flex flex-wrap items-center gap-2">
        <FilterBarMenu />

        <FilterBarChips />

        <div
          v-if="props.searchable || $slots.actions"
          :class="cn('flex flex-1 items-center justify-end gap-2', searchGroupClasses[collapse])"
        >
          <FilterBarSearch v-if="props.searchable" />

          <slot name="actions" />
        </div>
      </div>
    </slot>
  </div>
</template>
