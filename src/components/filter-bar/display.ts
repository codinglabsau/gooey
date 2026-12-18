import type { FilterBarLabels, FilterDefinition, FilterRange } from "./types"
import { isBlankFilterValue } from "./values"

const formatDate = (value: string): string => {
  const date = new Date(`${value}T00:00:00`)
  const options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" }

  if (date.getFullYear() !== new Date().getFullYear()) {
    options.year = "numeric"
  }

  return date.toLocaleDateString(undefined, options)
}

export const filterDisplayValue = (
  definition: FilterDefinition,
  value: unknown,
  labels: FilterBarLabels,
): string | null => {
  if (isBlankFilterValue(value)) {
    return null
  }

  if (definition.type === "select") {
    return (
      definition.options.find((option) => option.value === String(value))?.label ?? String(value)
    )
  }

  if (definition.type === "custom") {
    return definition.display?.(value) ?? String(value)
  }

  const { from, to } = value as FilterRange
  const format = definition.type === "date-range" ? formatDate : (part: string) => part

  if (from && to) {
    return `${format(from)} – ${format(to)}`
  }

  if (definition.type === "date-range") {
    return from ? `${labels.since} ${format(from)}` : `${labels.until} ${format(to!)}`
  }

  return from ? `≥ ${from}` : `≤ ${to}`
}

export const filterEditorClasses: Record<FilterDefinition["type"], string> = {
  select: "w-48 p-2",
  custom: "w-72 p-3",
  "date-range": "w-64 p-3",
  range: "w-56 p-3",
}
