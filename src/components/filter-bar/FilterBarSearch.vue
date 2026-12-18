<script setup lang="ts">
import type { HTMLAttributes } from "vue"
import { Button } from "@/components/button"
import { cn } from "@/lib/utils"
import { injectFilterBarContext } from "./context"
import FilterSearch from "./FilterSearch.vue"

const props = withDefaults(
  defineProps<{
    class?: HTMLAttributes["class"]
    placeholder?: string
    button?: boolean
  }>(),
  {
    class: undefined,
    placeholder: undefined,
    button: true,
  },
)

const { searchDraft, submitSearch, loading, searchPlaceholder, text } = injectFilterBarContext()
</script>

<template>
  <div data-slot="filter-bar-search" :class="cn('flex flex-1 items-center gap-2', props.class)">
    <FilterSearch
      v-model="searchDraft"
      :loading="loading"
      :placeholder="props.placeholder ?? searchPlaceholder"
      :clear-label="text.clear"
      class="min-w-0 flex-1 sm:min-w-[220px]"
      @submit="submitSearch"
    />

    <Button v-if="props.button" size="sm" class="hidden sm:inline-flex" @click="submitSearch">
      {{ text.search }}
    </Button>
  </div>
</template>
