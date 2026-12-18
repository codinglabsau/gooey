import type { Ref } from "vue"
import type { DataTableBlur } from "./types"
import { createContext } from "@/lib/createContext"

export interface DataTableContext {
  blur: Ref<DataTableBlur>
  selectable: Ref<boolean>
}

export const [injectDataTableContext, provideDataTableContext] =
  createContext<DataTableContext>("DataTable")
