<script setup lang="ts">
import { ChevronLeftIcon, ChevronRightIcon, MoreHorizontalIcon } from "lucide-vue-next"
import { buttonVariants } from "@/components/button"
import { cn } from "@/lib/utils"
import PaginatorControl from "./PaginatorControl.vue"

const props = defineProps<{
  paginator: Paginator<unknown>
  controlled?: boolean
}>()

const emit = defineEmits<{
  page: [page: number]
}>()
</script>

<template>
  <nav
    role="navigation"
    aria-label="Pagination"
    class="flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-2"
  >
    <p class="text-sm text-muted-foreground">
      Showing <span class="font-medium">{{ (paginator.from ?? 0).toLocaleString() }}</span>
      to
      <span class="font-medium">{{ (paginator.to ?? 0).toLocaleString() }}</span>
      of
      <span class="font-medium">{{ paginator.total.toLocaleString() }}</span> results
    </p>

    <div class="flex items-center gap-1">
      <PaginatorControl
        :url="paginator.prev_page_url"
        :controlled="props.controlled"
        :class="
          cn(
            buttonVariants({ variant: 'ghost', size: 'icon-sm' }),
            !paginator.prev_page_url && 'pointer-events-none opacity-50',
          )
        "
        aria-label="Previous page"
        @navigate="emit('page', paginator.current_page - 1)"
      >
        <ChevronLeftIcon class="size-4" />
      </PaginatorControl>

      <template v-for="(link, index) in paginator.links" :key="index">
        <!-- Skip the first and last entries (Laravel's built-in prev/next labels) -->
        <template v-if="index !== 0 && index !== paginator.links.length - 1">
          <span
            v-if="link.label === '...'"
            :class="
              cn(buttonVariants({ variant: 'ghost', size: 'icon-sm' }), 'pointer-events-none')
            "
          >
            <MoreHorizontalIcon class="size-4" />
          </span>

          <PaginatorControl
            v-else
            :url="link.url"
            :controlled="props.controlled"
            :class="
              cn(
                buttonVariants({ variant: link.active ? 'outline' : 'ghost', size: 'icon-sm' }),
                !link.url && 'pointer-events-none opacity-50',
              )
            "
            :aria-current="link.active ? 'page' : undefined"
            @navigate="emit('page', Number(link.label))"
          >
            {{ link.label }}
          </PaginatorControl>
        </template>
      </template>

      <PaginatorControl
        :url="paginator.next_page_url"
        :controlled="props.controlled"
        :class="
          cn(
            buttonVariants({ variant: 'ghost', size: 'icon-sm' }),
            !paginator.next_page_url && 'pointer-events-none opacity-50',
          )
        "
        aria-label="Next page"
        @navigate="emit('page', paginator.current_page + 1)"
      >
        <ChevronRightIcon class="size-4" />
      </PaginatorControl>
    </div>
  </nav>
</template>
