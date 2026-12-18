import type { ButtonHTMLAttributes } from "vue"

declare global {
  type ButtonType = ButtonHTMLAttributes["type"]

  interface PaginatorLink {
    url: string | null | undefined
    label: string | number
    active: boolean
  }

  interface PaginatorMeta {
    current_page: number
    first_page_url: string
    from: number | null
    last_page: number
    last_page_url: string
    next_page_url: ?string
    path: string
    per_page: number
    prev_page_url: ?string
    to: number | null
    total: number
    links: PaginatorLink[]
  }

  interface Paginator<T> extends PaginatorMeta {
    data: T[]
  }

  interface SimplePaginatorMeta {
    current_page: number
    first_page_url: string
    from: number | null
    next_page_url: string | null
    path: string
    per_page: number
    prev_page_url: string | null
    to: number | null
  }

  interface SimplePaginator<T> extends SimplePaginatorMeta {
    data: T[]
  }

  interface CursorPaginatorMeta {
    path: string
    per_page: number
    next_cursor: string | null
    prev_cursor: string | null
    next_page_url: string | null
    prev_page_url: string | null
  }

  interface CursorPaginatorResponse<T> extends CursorPaginatorMeta {
    data: T[]
  }
}
