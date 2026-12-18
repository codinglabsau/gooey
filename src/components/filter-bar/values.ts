import type { FilterDefinition, FilterRange } from "./types"

export const isRangeFilter = (definition: FilterDefinition) =>
  definition.type === "range" || definition.type === "date-range"

const isBlankString = (value: unknown) => value === undefined || value === null || value === ""

export const isRangeValue = (value: unknown): value is FilterRange =>
  value !== null && typeof value === "object" && !Array.isArray(value)

export const isBlankFilterValue = (value: unknown): boolean => {
  if (isRangeValue(value)) {
    return isBlankString(value.from) && isBlankString(value.to)
  }

  return isBlankString(value) || (Array.isArray(value) && value.length === 0)
}

export const normaliseFilterValue = (value: unknown): unknown => {
  if (!isRangeValue(value)) {
    return value
  }

  const { from, to } = value

  return {
    ...(isBlankString(from) ? {} : { from: String(from) }),
    ...(isBlankString(to) ? {} : { to: String(to) }),
  }
}
