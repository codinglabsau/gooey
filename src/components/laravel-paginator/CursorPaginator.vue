<script setup lang="ts">
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-vue-next"
import { buttonVariants } from "@/components/button"
import { cn } from "@/lib/utils"
import PaginatorControl from "./PaginatorControl.vue"

const props = defineProps<{
  paginator: SimplePaginator<unknown> | CursorPaginatorResponse<unknown>
  controlled?: boolean
}>()

const emit = defineEmits<{
  page: [page: number]
  cursor: [cursor: string]
}>()

const go = (direction: "prev" | "next") => {
  if ("next_cursor" in props.paginator) {
    emit(
      "cursor",
      (direction === "prev" ? props.paginator.prev_cursor : props.paginator.next_cursor)!,
    )
  } else {
    emit("page", props.paginator.current_page + (direction === "prev" ? -1 : 1))
  }
}
</script>

<template>
  <nav role="navigation" aria-label="Pagination" class="flex w-full items-center justify-between">
    <PaginatorControl
      :url="paginator.prev_page_url"
      :controlled="props.controlled"
      :class="
        cn(
          buttonVariants({ variant: 'outline', size: 'sm' }),
          !paginator.prev_page_url && 'pointer-events-none opacity-50',
        )
      "
      @navigate="go('prev')"
    >
      <ChevronLeftIcon class="size-4" />
      Previous
    </PaginatorControl>

    <PaginatorControl
      :url="paginator.next_page_url"
      :controlled="props.controlled"
      :class="
        cn(
          buttonVariants({ variant: 'outline', size: 'sm' }),
          !paginator.next_page_url && 'pointer-events-none opacity-50',
        )
      "
      @navigate="go('next')"
    >
      Next
      <ChevronRightIcon class="size-4" />
    </PaginatorControl>
  </nav>
</template>
