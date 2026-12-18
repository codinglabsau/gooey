<script setup lang="ts">
/* eslint-disable no-useless-escape */
import type { ComponentProp } from "@app/types/globals"
import type {
  DataTableBlur,
  DataTableBulkAction,
  DataTableRowAction,
  DataTableRowKey,
  DataTableState,
} from "@/components/data-table"
import type { FilterDefinition, FilterRange } from "@/components/filter-bar"
import { computed, ref, watch } from "vue"
import { ArchiveIcon, DownloadIcon, PencilIcon, Trash2Icon } from "lucide-vue-next"
import {
  DataTable,
  DataTableBulkActions,
  DataTableCell,
  DataTableColumnToggle,
  DataTableHead,
  DataTableHeader,
  DataTableRowActions,
  DataTableSelectCell,
  DataTableSelectHead,
  DataTableSortableHead,
  fromQuery,
  toQuery,
  useDataTableColumns,
  useDataTableSelection,
  useDataTableState,
} from "@/components/data-table"
import { FilterBar } from "@/components/filter-bar"
import { LaravelPaginator } from "@/components/laravel-paginator"
import { Button } from "@/components/button"
import { TableBody, TableRow } from "@/components/table"
import { CodeBlock, ComponentHeading, ComponentProps } from "@app/components"

interface Product {
  id: number
  name: string
  sku: string
  category: string
  price: number
  stock: number
  status: "active" | "draft"
}

const categories = ["Desks", "Chairs", "Lighting", "Storage"]

const catalogue: Product[] = Array.from({ length: 24 }, (_, index) => ({
  id: index + 1,
  name: `${["Oak", "Walnut", "Ash", "Maple"][index % 4]} ${["desk", "chair", "lamp", "shelf"][index % 4]} ${index + 1}`,
  sku: `SKU-${String(1000 + index)}`,
  category: categories[index % 4],
  price: 40 + ((index * 37) % 400),
  stock: (index * 7) % 13,
  status: index % 5 === 0 ? "draft" : "active",
}))

const filterDefinitions: FilterDefinition[] = [
  {
    key: "status",
    label: "Status",
    type: "select",
    options: [
      { value: "active", label: "Active" },
      { value: "draft", label: "Draft" },
    ],
  },
  {
    key: "category",
    label: "Category",
    type: "select",
    options: categories.map((category) => ({ value: category, label: category })),
  },
  { key: "stock", label: "Stock", title: "Stock Range", type: "range", min: 0, step: 1 },
]

type PaginationMode = "pages" | "cursor"

const perPage = 10

const paginate = (
  products: Product[],
  query: string,
  mode: PaginationMode,
): Paginator<Product> | CursorPaginatorResponse<Product> => {
  const { page, cursor } = fromQuery(query)

  if (mode === "cursor") {
    const offset = cursor ? Number(atob(cursor)) : 0
    const next = offset + perPage < products.length ? btoa(String(offset + perPage)) : null
    const prev = offset > 0 ? btoa(String(Math.max(offset - perPage, 0))) : null

    return {
      data: products.slice(offset, offset + perPage),
      path: "/products",
      per_page: perPage,
      next_cursor: next,
      prev_cursor: prev,
      next_page_url: next && `/products?cursor=${next}`,
      prev_page_url: prev && `/products?cursor=${prev}`,
    }
  }

  const lastPage = Math.max(Math.ceil(products.length / perPage), 1)
  const current = Math.min(Number(page ?? 1), lastPage)
  const start = (current - 1) * perPage
  const pageUrl = (number: number) => `/products?page=${number}`
  const prevUrl = current > 1 ? pageUrl(current - 1) : null
  const nextUrl = current < lastPage ? pageUrl(current + 1) : null

  return {
    data: products.slice(start, start + perPage),
    current_page: current,
    first_page_url: pageUrl(1),
    from: products.length ? start + 1 : null,
    last_page: lastPage,
    last_page_url: pageUrl(lastPage),
    next_page_url: nextUrl,
    path: "/products",
    per_page: perPage,
    prev_page_url: prevUrl,
    to: products.length ? Math.min(start + perPage, products.length) : null,
    total: products.length,
    links: [
      { url: prevUrl, label: "&laquo; Previous", active: false },
      ...Array.from({ length: lastPage }, (_, index) => ({
        url: pageUrl(index + 1),
        label: String(index + 1),
        active: index + 1 === current,
      })),
      { url: nextUrl, label: "Next &raquo;", active: false },
    ],
  }
}

const fakeServer = (query: string): Product[] => {
  const { sort, filters, search } = fromQuery(query, { filters: filterDefinitions })
  const stock = filters.stock as FilterRange | undefined

  return catalogue
    .filter((product) => !filters.status || product.status === filters.status)
    .filter((product) => !filters.category || product.category === filters.category)
    .filter((product) => !stock?.from || product.stock >= Number(stock.from))
    .filter((product) => !stock?.to || product.stock <= Number(stock.to))
    .filter((product) => !search || product.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (!sort) {
        return 0
      }

      const column = sort.column as keyof Product
      const order = a[column] > b[column] ? 1 : a[column] < b[column] ? -1 : 0

      return sort.direction === "desc" ? -order : order
    })
}

const url = ref("")
const paginationMode = ref<PaginationMode>("pages")
const response = ref(paginate(fakeServer(""), "", paginationMode.value))
const rows = computed(() => response.value.data)
const loading = ref(false)

const { sort, filters, search, page, cursor } = useDataTableState({
  state: () => fromQuery(url.value, { filters: filterDefinitions }),
  onChange: (state: DataTableState) => {
    const query = new URLSearchParams()

    Object.entries(toQuery(state)).forEach(([key, value]) => {
      if (typeof value === "object") {
        Object.entries(value).forEach(([nested, nestedValue]) =>
          query.set(`${key}[${nested}]`, String(nestedValue)),
        )
      } else {
        query.set(key, String(value))
      }
    })

    loading.value = true

    setTimeout(() => {
      url.value = query.toString()
      response.value = paginate(fakeServer(url.value), url.value, paginationMode.value)
      loading.value = false
    }, 300)
  },
})

watch(paginationMode, () => {
  page.value = null
})

const lastRequest = computed(() => decodeURIComponent(url.value) || "(none)")

const actionLog = ref("")

const actionsFor = (product: Product): DataTableRowAction[] => [
  { label: "Edit", icon: PencilIcon, onSelect: () => (actionLog.value = `Edit ${product.name}`) },
  ...(product.status === "draft"
    ? [
        {
          label: "Delete",
          icon: Trash2Icon,
          onSelect: () => (actionLog.value = `Delete ${product.name}`),
        },
      ]
    : []),
]

const basicCode = `<script setup lang="ts">
import {
  DataTable, DataTableCell, DataTableHead, DataTableHeader,
  DataTableRowActions, DataTableSortableHead, TableBody, TableRow,
} from '@codinglabsau/gooey'

const sort = ref(null)
<\/script>

<template>
  <DataTable class="max-h-[480px]">
    <DataTableHeader>
      <TableRow>
        <DataTableHead pin="left" pin-from="lg" class="min-w-[220px]">Product</DataTableHead>
        <DataTableHead>Category</DataTableHead>
        <DataTableSortableHead v-model:sort="sort" column="price">Price</DataTableSortableHead>
        <DataTableSortableHead v-model:sort="sort" column="stock">Stock</DataTableSortableHead>
        <DataTableHead pin="right" />
      </TableRow>
    </DataTableHeader>

    <TableBody>
      <TableRow v-for="product in products" :key="product.id">
        <DataTableCell pin="left" pin-from="lg">{{ product.name }}</DataTableCell>
        <DataTableCell>{{ product.category }}</DataTableCell>
        <DataTableCell>{{ product.price }}</DataTableCell>
        <DataTableCell>{{ product.stock }}</DataTableCell>
        <DataTableCell pin="right">
          <DataTableRowActions :actions="[{ label: 'Edit', icon: PencilIcon, onSelect: edit }]" />
        </DataTableCell>
      </TableRow>
    </TableBody>

    <template #empty>
      <p v-if="products.length === 0" class="p-12 text-center">No products found.</p>
    </template>
  </DataTable>
</template>`

const fetchCode = `import { fromQuery, toQuery, useDataTableState } from '@codinglabsau/gooey'
import qs from 'qs'

const rows = ref([])

const { sort, filters, search } = useDataTableState({
  // Re-read whenever the URL changes, e.g. on back/forward.
  state: () => fromQuery(location.search, { filters: filterDefinitions }),
  onChange: async (state) => {
    const query = qs.stringify(toQuery(state))

    history.pushState(null, '', \`?\${query}\`)
    rows.value = await (await fetch(\`/api/products?\${query}\`)).json()
  },
})`

const inertiaCode = `import { router, usePage } from '@inertiajs/vue3'
import { fromQuery, toQuery, useDataTableState } from '@codinglabsau/gooey'

export function useInertiaDataTable(url, { only, ...queryOptions } = {}) {
  const page = usePage()

  // page.url is reactive, so state re-syncs after every visit, back and forward included.
  const applied = () => fromQuery(new URL(page.url, location.origin).search, queryOptions)

  return useDataTableState({
    state: applied,
    onChange: (state) =>
      router.visit(url, {
        data: toQuery(state, queryOptions),
        only,
        preserveScroll: true,
        preserveState: true,
      }),
  })
}`

const selection = useDataTableSelection({ rows, key: (product) => product.id })

const logBulk = (label: string) => (keys: DataTableRowKey[]) => {
  actionLog.value = `${label} ${keys.join(",")}`
}

const bulkActions: DataTableBulkAction[] = [
  { label: "Mark as active", onSelect: logBulk("Mark as active") },
  { label: "Archive", icon: ArchiveIcon, onSelect: logBulk("Archive") },
  { label: "Export CSV", icon: DownloadIcon, onSelect: logBulk("Export CSV") },
  { label: "Delete", icon: Trash2Icon, destructive: true, onSelect: logBulk("Delete") },
]

const selectionCode = `const selection = useDataTableSelection({ rows, key: (product) => product.id })

const bulkActions: DataTableBulkAction[] = [
  { label: 'Mark as shipped', onSelect: (ids) => router.post('/orders/ship', { ids }) },
  { label: 'Delete', icon: Trash2Icon, destructive: true, onSelect: (ids) => confirmDelete(ids) },
]

<DataTableHeader>
  <TableRow>
    <DataTableSelectHead :selection="selection" />
    <DataTableHead pin="left" pin-from="lg">Product</DataTableHead>
  </TableRow>
</DataTableHeader>

<TableRow
  v-for="product in rows"
  :key="product.id"
  :data-state="selection.isSelected(product.id) ? 'selected' : undefined"
>
  <DataTableSelectCell :selection="selection" :row-key="product.id" />
  <DataTableCell pin="left" pin-from="lg">{{ product.name }}</DataTableCell>
</TableRow>

<DataTableBulkActions :selection="selection" :actions="bulkActions" :max-buttons="2" />`

const selectionProps: ComponentProp[] = [
  {
    name: "actions",
    type: "DataTableBulkAction[]",
    description:
      "label, optional icon, destructive: true for actions like delete, and onSelect, which receives the selected row keys.",
  },
  {
    name: "maxButtons",
    type: "number",
    default: "3",
    description:
      "How many actions get their own button. The rest go in the … menu, and 0 puts them all there. Below sm every action is in the menu.",
  },
  {
    name: "selectedLabel",
    type: "(count: number) => string",
    default: "count => `${count} selected`",
    description:
      "Text for the count, for translation. selectAllLabel, moreLabel and clearLabel cover the rest.",
  },
]

const columns = useDataTableColumns(
  [
    { key: "product", label: "Product", hideable: false },
    { key: "category", label: "Category" },
    { key: "price", label: "Price" },
    { key: "stock", label: "Stock" },
    { key: "status", label: "Status" },
    { key: "sku", label: "SKU", hidden: true },
  ],
  { storageKey: "gooey-data-table-demo-columns" },
)

const columnsCode = `const columns = useDataTableColumns(
  [
    { key: 'product', label: 'Product', hideable: false },
    { key: 'category', label: 'Category' },
    { key: 'sku', label: 'SKU', hidden: true },
  ],
  { storageKey: 'products-columns' },
)

<FilterBar v-model="filters" :filters="definitions">
  <template #actions>
    <DataTableColumnToggle :columns="columns" />
  </template>
</FilterBar>

<DataTableHead v-if="columns.isVisible('category')">Category</DataTableHead>
<DataTableCell v-if="columns.isVisible('category')">{{ product.category }}</DataTableCell>`

const columnsProps: ComponentProp[] = [
  {
    name: "definitions",
    type: "DataTableColumn[]",
    description:
      "One entry per column: key and label, hidden: true to start it hidden, and hideable: false for columns the user can't hide, such as pinned ones.",
  },
  {
    name: "options.storageKey",
    type: "string",
    default: null,
    description: "Save the user's choices to localStorage under this key.",
  },
  {
    name: "options.visibility",
    type: "Ref<DataTableColumnVisibility>",
    default: null,
    description:
      "Hold the user's choices in your own ref instead, for example to save them on the server. Only departures from each column's default are stored.",
  },
]

const blur = ref<DataTableBlur>("sm")
const blurLevels: DataTableBlur[] = ["none", "sm", "md", "lg"]
const paginationModes: PaginationMode[] = ["pages", "cursor"]

const paginationCode = `const { sort, filters, search, page, cursor } = useDataTableState({ state, onChange })

<LaravelPaginator :paginator="products" v-model:page="page" v-model:cursor="cursor" />`

const tableProps: ComponentProp[] = [
  {
    name: "blur",
    type: ["'none'", "'sm'", "'md'", "'lg'"],
    default: "'sm'",
    description:
      "How strongly the sticky header and pinned columns blur the rows scrolling beneath them. 'none' makes them opaque.",
  },
  {
    name: "tableClass",
    type: "string",
    default: null,
    description: "Classes for the inner table element. Use class for the bordered container.",
  },
]

const cellProps: ComponentProp[] = [
  {
    name: "pin",
    type: ["'left'", "'right'"],
    default: null,
    description:
      "Pins the cell to one edge of the scroller, with a translucent blurred background and an edge shadow. Use the same value on the header and body cells of a column.",
  },
  {
    name: "pinFrom",
    type: ["'sm'", "'md'", "'lg'", "'xl'", "'2xl'"],
    default: null,
    description: "Only pin from this breakpoint up. Below it the column scrolls with the rest.",
  },
]

const stateProps: ComponentProp[] = [
  {
    name: "state",
    type: "() => Partial<DataTableState>",
    description:
      "The applied state, usually read from the URL. Re-read whenever it changes without calling onChange, so back and forward navigation keep the controls in sync.",
  },
  {
    name: "onChange",
    type: "(state: DataTableState) => void",
    description:
      "Called once per user change, with changes made in the same tick batched. Make the request here. Filter and search changes reset the page and cursor; sort changes keep the page but drop the cursor.",
  },
]
</script>

<template>
  <div>
    <ComponentHeading>Basic Usage</ComponentHeading>

    <p class="mt-2 text-sm text-muted-foreground">
      <code>DataTable</code> is a dense, scrollable table for server-driven indexes. It owns a
      single scroll container, so the header stays put while rows scroll, columns can be pinned to
      either edge, and fades show when there is more to scroll sideways. Rows are plain
      <code>TableRow</code> elements, so cells can hold anything.
    </p>

    <div class="mt-4 space-y-3">
      <FilterBar
        v-model="filters"
        v-model:search="search"
        :filters="filterDefinitions"
        :loading="loading"
        search-placeholder="Search products..."
        data-cy="filter-bar"
        @clear="sort = null"
      >
        <template #actions>
          <DataTableColumnToggle :columns="columns" />
        </template>
      </FilterBar>

      <div class="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        Blur
        <Button
          v-for="level in blurLevels"
          :key="level"
          size="sm"
          :variant="blur === level ? 'default' : 'outline'"
          :data-cy="`blur-${level}`"
          @click="blur = level"
        >
          {{ level }}
        </Button>

        <span class="ml-4">Pagination</span>

        <Button
          v-for="mode in paginationModes"
          :key="mode"
          size="sm"
          :variant="paginationMode === mode ? 'default' : 'outline'"
          :data-cy="`pagination-${mode}`"
          @click="paginationMode = mode"
        >
          {{ mode }}
        </Button>
      </div>

      <DataTable class="max-h-[420px]" :blur="blur" data-cy="data-table">
        <DataTableHeader>
          <TableRow>
            <DataTableSelectHead :selection="selection" />

            <DataTableHead pin="left" pin-from="lg" class="min-w-[220px]">Product</DataTableHead>

            <DataTableHead v-if="columns.isVisible('category')" class="min-w-[160px]">
              Category
            </DataTableHead>

            <DataTableSortableHead
              v-if="columns.isVisible('price')"
              v-model:sort="sort"
              column="price"
              class="min-w-[140px]"
              data-cy="sort-price"
            >
              Price
            </DataTableSortableHead>

            <DataTableSortableHead
              v-if="columns.isVisible('stock')"
              v-model:sort="sort"
              column="stock"
              class="min-w-[140px]"
              data-cy="sort-stock"
            >
              Stock
            </DataTableSortableHead>

            <DataTableHead v-if="columns.isVisible('status')" class="min-w-[160px]">
              Status
            </DataTableHead>

            <DataTableHead v-if="columns.isVisible('sku')" class="min-w-[200px]" data-cy="head-sku">
              SKU
            </DataTableHead>

            <DataTableHead pin="right" />
          </TableRow>
        </DataTableHeader>

        <TableBody>
          <TableRow
            v-for="product in rows"
            :key="product.id"
            :data-state="selection.isSelected(product.id) ? 'selected' : undefined"
            data-cy="row"
          >
            <DataTableSelectCell :selection="selection" :row-key="product.id" />

            <DataTableCell pin="left" pin-from="lg" class="font-medium">
              {{ product.name }}
            </DataTableCell>

            <DataTableCell v-if="columns.isVisible('category')">{{
              product.category
            }}</DataTableCell>

            <DataTableCell v-if="columns.isVisible('price')" data-cy="price"
              >${{ product.price }}</DataTableCell
            >

            <DataTableCell v-if="columns.isVisible('stock')">{{ product.stock }}</DataTableCell>

            <DataTableCell v-if="columns.isVisible('status')" class="capitalize">{{
              product.status
            }}</DataTableCell>

            <DataTableCell v-if="columns.isVisible('sku')" class="text-muted-foreground">{{
              product.sku
            }}</DataTableCell>

            <DataTableCell pin="right">
              <DataTableRowActions :actions="actionsFor(product)" />
            </DataTableCell>
          </TableRow>
        </TableBody>

        <template #empty>
          <p
            v-if="rows.length === 0"
            class="p-12 text-center text-sm text-muted-foreground"
            data-cy="empty"
          >
            No products found.
          </p>
        </template>
      </DataTable>

      <LaravelPaginator
        v-model:page="page"
        v-model:cursor="cursor"
        :paginator="response"
        data-cy="paginator"
      />

      <DataTableBulkActions :selection="selection" :actions="bulkActions" :max-buttons="2" />

      <div class="space-y-1 text-sm text-muted-foreground">
        <p>
          Last request: <code data-cy="last-request">{{ lastRequest }}</code>
        </p>

        <p v-if="actionLog">
          Last action: <code data-cy="action-log">{{ actionLog }}</code>
        </p>
      </div>
    </div>

    <CodeBlock class="mt-4" lang="vue" :code="basicCode" />

    <ComponentHeading class="mt-8">Connecting to a server</ComponentHeading>

    <p class="mt-2 text-sm text-muted-foreground">
      The table components hold no state and make no requests. <code>useDataTableState</code> keeps
      sort, filters, search and page together and calls onChange when the user changes one. The
      toQuery and fromQuery helpers convert that state to and from Laravel query-builder parameters
      (<code>sort=-price&amp;filter[stock]=0,5</code>). How the request is made is up to you, so
      gooey has no dependency on a router.
    </p>

    <p class="mt-4 text-sm font-medium">fetch</p>

    <CodeBlock class="mt-2" lang="ts" :code="fetchCode" />

    <p class="mt-4 text-sm font-medium">Inertia</p>

    <CodeBlock class="mt-2" lang="ts" :code="inertiaCode" />

    <ComponentHeading class="mt-8">Pagination</ComponentHeading>

    <p class="mt-2 text-sm text-muted-foreground">
      LaravelPaginator reads the response Laravel sends back. A paginate() response gets numbered
      pages and a results count. A simplePaginate() or cursorPaginate() response has no total, so it
      gets Previous and Next only. Bind v-model:page and v-model:cursor to the values from
      useDataTableState and the buttons update the table state, so onChange makes the request.
      Without them it renders plain links, which suits an Inertia page whose paginator was built
      with withQueryString().
    </p>

    <CodeBlock class="mt-2" lang="vue" :code="paginationCode" />

    <ComponentHeading class="mt-8">Selection and bulk actions</ComponentHeading>

    <p class="mt-2 text-sm text-muted-foreground">
      useDataTableSelection tracks the selected rows on the current page. The select column pins to
      the left, and other left-pinned columns sit beside it. While rows are selected, a toolbar
      floats above the bottom of the screen, so the page layout never shifts.
    </p>

    <CodeBlock class="mt-2" lang="vue" :code="selectionCode" />

    <ComponentProps :props="selectionProps" :meta="$route.meta" />

    <ComponentHeading class="mt-8">Column visibility</ComponentHeading>

    <p class="mt-2 text-sm text-muted-foreground">
      useDataTableColumns tracks which columns the user has shown or hidden, and
      <code>DataTableColumnToggle</code> lets them change it, with a reset back to the defaults.
    </p>

    <CodeBlock class="mt-2" lang="vue" :code="columnsCode" />

    <ComponentProps :props="columnsProps" :meta="$route.meta" />

    <ComponentHeading class="mt-8">DataTable</ComponentHeading>

    <ComponentProps :props="tableProps" :meta="$route.meta" />

    <ComponentHeading class="mt-8">DataTableHead / DataTableCell</ComponentHeading>

    <ComponentProps :props="cellProps" :meta="$route.meta" />

    <ComponentHeading class="mt-8">useDataTableState</ComponentHeading>

    <ComponentProps :props="stateProps" :meta="$route.meta" />
  </div>
</template>
