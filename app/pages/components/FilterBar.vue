<script setup lang="ts">
/* eslint-disable no-useless-escape */
import type { ComponentEvent, ComponentProp } from "@app/types/globals"
import type { FilterDefinition, FilterValues } from "@/components/filter-bar"
import { ref } from "vue"
import { FilterBar, FilterBarMenu, FilterBarSearch, FilterChip } from "@/components/filter-bar"
import { Input } from "@/components/input"
import { Button } from "@/components/button"
import { CodeBlock, ComponentEvents, ComponentHeading, ComponentProps } from "@app/components"

const filters = ref<FilterValues>({})
const search = ref("")
const cleared = ref(0)

const definitions: FilterDefinition[] = [
  {
    key: "status",
    label: "Status",
    type: "select",
    pinned: true,
    options: [
      { value: "open", label: "Open" },
      { value: "closed", label: "Closed" },
    ],
  },
  { key: "created", label: "Created", type: "date-range" },
  { key: "price", label: "Price", title: "Price Range", type: "range", min: 0, step: 0.01 },
  { key: "tag", label: "Tag", type: "custom", display: (value) => `#${value}` },
]

const tagDraft = ref("")

const layoutFilters = ref<FilterValues>({})
const layoutSearch = ref("")

const chipValue = ref<string | null>(null)

const code = `<script setup lang="ts">
import { ref } from 'vue'
import { FilterBar, type FilterDefinition, type FilterValues } from '@codinglabsau/gooey'

const filters = ref<FilterValues>({})
const search = ref('')

const definitions: FilterDefinition[] = [
  { key: 'status', label: 'Status', type: 'select', pinned: true, options: [{ value: 'open', label: 'Open' }] },
  { key: 'created', label: 'Created', type: 'date-range' },
  { key: 'price', label: 'Price', title: 'Price Range', type: 'range', min: 0, step: 0.01 },
  { key: 'tag', label: 'Tag', type: 'custom', display: (value) => \`#\${value}\` },
]
<\/script>

<template>
  <FilterBar v-model="filters" v-model:search="search" :filters="definitions">
    <!-- Custom filters get a slot, rendered wherever the filter is edited -->
    <template #filter-tag="{ value, apply }">
      <MyTagPicker :model-value="value" @update:model-value="apply" />
    </template>
  </FilterBar>
</template>`

const layoutCode = `<FilterBar v-model="filters" v-model:search="search" :filters="definitions">
  <div class="space-y-2">
    <FilterBarSearch :button="false" />

    <div class="flex items-center gap-2">
      <FilterBarMenu />
      <DataTableColumnToggle :columns="columns" class="ml-auto" />
    </div>
  </div>
</FilterBar>`

const partProps: ComponentProp[] = [
  {
    name: "FilterBarMenu",
    type: "{ align?, class? }",
    description:
      "The Filters button and its menu. It lists every filter, with chips taking over the pinned ones when a FilterBarChips is rendered and the screen is wide enough. Its badge counts applied filters wherever chips aren't showing them.",
  },
  {
    name: "FilterBarChips",
    type: "{ clearable? }",
    description:
      "A chip for each pinned or applied filter, then Clear all. Renders with display: contents, so the chips flow in whatever flex row you put it in. Hidden below collapseBelow.",
  },
  {
    name: "FilterBarSearch",
    type: "{ placeholder?, button?, class? }",
    description:
      "The search input and its Search button (button: false to rely on Enter). The placeholder defaults to the FilterBar's searchPlaceholder.",
  },
]

const chipCode = `<FilterChip label="Owner" :value="owner" @clear="owner = null">
  <template #default="{ close }">
    <button @click="(owner = 'Me', close())">Me</button>
  </template>
</FilterChip>`

const componentProps: ComponentProp[] = [
  {
    name: "filters",
    type: "FilterDefinition[]",
    description:
      "One entry per filter: select (options), range (min/max numbers), date-range (from/to dates) or custom (a filter-{key} slot). Filters live in the Filters menu and show as chips once they have a value; set pinned: true to always show one as a chip.",
  },
  {
    name: "modelValue",
    type: "FilterValues",
    default: "{}",
    description:
      "Applied values keyed by filter key. Ranges are { from, to } objects. Keys that are not in filters are kept untouched.",
  },
  {
    name: "search",
    type: "string",
    default: "''",
    description: "Applied search term (v-model:search). Updated on Enter or the Search button.",
  },
  {
    name: "searchable",
    type: "boolean",
    default: true,
    description: "Show the search input in the default layout.",
  },
  {
    name: "collapseBelow",
    type: "'sm' | 'md' | 'lg' | 'xl' | 'never'",
    default: "'lg'",
    description:
      "Below this breakpoint the chips hide and every filter lives in the Filters menu. 'never' keeps chips at every width.",
  },
  { name: "searchPlaceholder", type: "string", default: "'Search...'", description: "" },
  { name: "loading", type: "boolean", default: false, description: "Spinner in the search input." },
  {
    name: "labels",
    type: "Partial<FilterBarLabels>",
    default: "{}",
    description: "Overrides for the built-in English strings, for translation.",
  },
]

const componentEvents: ComponentEvent[] = [
  {
    name: "clear",
    description:
      "Emitted after Clear all has emptied the filters, for resetting related state such as sorting.",
  },
]
</script>

<template>
  <div>
    <ComponentHeading>Basic Usage</ComponentHeading>

    <p class="mt-2 text-sm text-muted-foreground">
      <code>FilterBar</code> renders a Filters menu, chips for applied and pinned filters, and a
      search box. On small screens the chips hide and every filter moves into the Filters menu,
      which shows a count of applied filters. It only emits values; pair it with
      <code>useDataTableState</code> to send them to a server.
    </p>

    <p class="mt-2 text-sm text-muted-foreground">
      Put extra toolbar controls, such as the DataTable column toggle, in the
      <code>actions</code> slot.
    </p>

    <div class="mt-4 space-y-2">
      <FilterBar
        v-model="filters"
        v-model:search="search"
        :filters="definitions"
        data-cy="filter-bar"
        @clear="cleared++"
      >
        <template #filter-tag="{ value, apply }">
          <div class="flex gap-2">
            <Input
              :model-value="value ? String(value) : tagDraft"
              placeholder="Tag"
              data-cy="tag-input"
              @update:model-value="tagDraft = String($event)"
            />

            <Button size="sm" data-cy="tag-apply" @click="apply(tagDraft)">Use</Button>
          </div>
        </template>
      </FilterBar>

      <p class="text-sm text-muted-foreground">
        v-model: <code data-cy="filters-value">{{ JSON.stringify(filters) }}</code>
      </p>

      <p class="text-sm text-muted-foreground">
        v-model:search: <code data-cy="search-value">{{ JSON.stringify(search) }}</code>
      </p>

      <p class="text-sm text-muted-foreground">
        clear emitted: <code data-cy="cleared">{{ cleared }}</code>
      </p>
    </div>

    <CodeBlock class="mt-4" lang="vue" :code="code" />

    <ComponentHeading class="mt-8">Custom layout</ComponentHeading>

    <p class="mt-2 text-sm text-muted-foreground">
      Put your own markup in the default slot to place the parts yourself. FilterBar keeps the
      state, and <code>FilterBarMenu</code>

      , <code>FilterBarChips</code>
 and
      <code>FilterBarSearch</code> can go anywhere inside it. Leave out the chips and every filter
      stays in the menu at all widths.
    </p>

    <div class="mt-4 space-y-2">
      <FilterBar
        v-model="layoutFilters"
        v-model:search="layoutSearch"
        :filters="definitions"
        data-cy="custom-filter-bar"
      >
        <div class="space-y-2">
          <FilterBarSearch :button="false" />

          <div class="flex items-center gap-2">
            <FilterBarMenu />

            <Button variant="outline" size="sm" class="ml-auto">View</Button>
          </div>
        </div>
      </FilterBar>

      <p class="text-sm text-muted-foreground">
        v-model: <code data-cy="custom-filters-value">{{ JSON.stringify(layoutFilters) }}</code>
      </p>
    </div>

    <CodeBlock class="mt-4" lang="vue" :code="layoutCode" />

    <ComponentProps :props="partProps" :meta="$route.meta" />

    <ComponentHeading class="mt-8">FilterChip</ComponentHeading>

    <p class="mt-2 text-sm text-muted-foreground">
      The chip on its own, for a one-off filter outside a <code>FilterBar</code>. It shows a dashed
      add button until it has a value, then the value with a clear button.
    </p>

    <div class="mt-4" data-cy="chip">
      <FilterChip label="Owner" :value="chipValue" @clear="chipValue = null">
        <template #default="{ close }">
          <button
            type="button"
            class="w-full rounded px-2 py-1.5 text-left text-sm hover:bg-muted"
            data-cy="chip-option"
            @click="((chipValue = 'Me'), close())"
          >
            Me
          </button>
        </template>
      </FilterChip>
    </div>

    <CodeBlock class="mt-4" lang="vue" :code="chipCode" />

    <ComponentProps :props="componentProps" :meta="$route.meta" />

    <ComponentEvents :events="componentEvents" />
  </div>
</template>
