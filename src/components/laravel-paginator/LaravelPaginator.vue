<script setup lang="ts">
import LengthAwarePaginator from "./LengthAwarePaginator.vue"
import CursorPaginator from "./CursorPaginator.vue"
import { computed } from "vue"

const props = defineProps<{
  paginator: Paginator<unknown> | SimplePaginator<unknown> | CursorPaginatorResponse<unknown>
  page?: string | number | null
  cursor?: string | null
}>()

const emit = defineEmits<{
  "update:page": [page: number]
  "update:cursor": [cursor: string]
}>()

const lengthAware = computed(() => ("last_page" in props.paginator ? props.paginator : null))

const withoutTotal = computed(() => ("last_page" in props.paginator ? null : props.paginator))

const controlled = computed(() => props.page !== undefined || props.cursor !== undefined)
</script>

<template>
  <LengthAwarePaginator
    v-if="lengthAware"
    :paginator="lengthAware"
    :controlled="controlled"
    @page="emit('update:page', $event)"
  />

  <CursorPaginator
    v-else-if="withoutTotal"
    :paginator="withoutTotal"
    :controlled="controlled"
    @page="emit('update:page', $event)"
    @cursor="emit('update:cursor', $event)"
  />
</template>
