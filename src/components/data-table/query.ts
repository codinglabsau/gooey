import type { FilterDefinition, FilterValues } from "@/components/filter-bar/types"
import type { DataTableSort } from "./types"
import { isBlankFilterValue, isRangeFilter, isRangeValue } from "@/components/filter-bar/values"

export interface DataTableState {
  sort: DataTableSort | null
  filters: FilterValues
  search: string
  page: string | number | null
  cursor: string | null
}

export interface DataTableQueryOptions {
  /** Filter definitions, so range values can be split back into `{ from, to }`. */
  filters?: FilterDefinition[]
  /** Key the search term lives under inside the filter object. */
  searchKey?: string
  sortParam?: string
  filterParam?: string
  pageParam?: string
  cursorParam?: string
}

const defaults = {
  searchKey: "search",
  sortParam: "sort",
  filterParam: "filter",
  pageParam: "page",
  cursorParam: "cursor",
}

/**
 * Serialises table state into Laravel query-builder parameters:
 * `{ sort: "-price", filter: { status: "open", stock: "0,5", search: "chair" }, page: 2 }`.
 */
export function toQuery(
  state: Partial<DataTableState>,
  options: DataTableQueryOptions = {},
): Record<string, any> {
  const { searchKey, sortParam, filterParam, pageParam, cursorParam } = {
    ...defaults,
    ...options,
  }

  const filter = Object.fromEntries(
    Object.entries({ ...state.filters, [searchKey]: state.search })
      .filter(([, value]) => !isBlankFilterValue(value))
      .map(([key, value]) => [
        key,
        isRangeValue(value) ? `${value.from ?? ""},${value.to ?? ""}` : value,
      ]),
  )

  return {
    ...(state.sort
      ? { [sortParam]: `${state.sort.direction === "desc" ? "-" : ""}${state.sort.column}` }
      : {}),
    ...(Object.keys(filter).length > 0 ? { [filterParam]: filter } : {}),
    ...(state.page ? { [pageParam]: state.page } : {}),
    ...(state.cursor ? { [cursorParam]: state.cursor } : {}),
  }
}

const parseSearchParams = (searchParams: URLSearchParams): Record<string, unknown> => {
  const params: Record<string, unknown> = {}

  searchParams.forEach((value, key) => {
    const [, outer, inner] = key.match(/^([^[]+)\[([^\]]+)\]$/) ?? []

    if (outer && inner) {
      params[outer] = { ...(params[outer] as object | undefined), [inner]: value }
    } else {
      params[key] = value
    }
  })

  return params
}

/**
 * Reads Laravel query-builder parameters back into table state. The inverse of `toQuery`.
 * Accepts parsed params, `URLSearchParams` or a query string such as `location.search`.
 */
export function fromQuery(
  query: Record<string, unknown> | URLSearchParams | string,
  options: DataTableQueryOptions = {},
): DataTableState {
  const { searchKey, sortParam, filterParam, pageParam, cursorParam } = {
    ...defaults,
    ...options,
  }
  const params =
    typeof query === "string" || query instanceof URLSearchParams
      ? parseSearchParams(new URLSearchParams(query))
      : query
  const rangeKeys = (options.filters ?? []).filter(isRangeFilter).map((filter) => filter.key)

  const rawSort = params[sortParam]
  const sort =
    typeof rawSort === "string" && rawSort !== ""
      ? {
          column: rawSort.replace(/^-/, ""),
          direction: rawSort.startsWith("-") ? ("desc" as const) : ("asc" as const),
        }
      : null

  const { [searchKey]: search, ...rawFilters } = (params[filterParam] ?? {}) as FilterValues

  const filters = Object.fromEntries(
    Object.entries(rawFilters).map(([key, value]) => {
      if (!rangeKeys.includes(key) || typeof value !== "string") {
        return [key, value]
      }

      const [from, to] = value.split(",")

      return [key, { ...(from ? { from } : {}), ...(to ? { to } : {}) }]
    }),
  )

  return {
    sort,
    filters,
    search: typeof search === "string" ? search : "",
    page: (params[pageParam] as string | number | undefined) ?? null,
    cursor: typeof params[cursorParam] === "string" ? (params[cursorParam] as string) : null,
  }
}
