<script setup lang="ts">
import type { HTMLAttributes } from "vue"
import { LoaderCircleIcon, SearchIcon, XIcon } from "lucide-vue-next"
import { Input } from "@/components/input"
import { cn } from "@/lib/utils"

const props = defineProps<{
  class?: HTMLAttributes["class"]
  placeholder?: string
  loading?: boolean
  clearLabel?: string
}>()

const emit = defineEmits<{
  submit: []
}>()

const model = defineModel<string>({ default: "" })
</script>

<template>
  <div data-slot="filter-search" :class="cn('relative w-full sm:max-w-sm', props.class)">
    <Input
      v-model="model"
      type="text"
      class="bg-background px-10"
      :placeholder="props.placeholder"
      @keyup.enter="emit('submit')"
    />

    <span class="absolute inset-y-0 start-0 flex items-center justify-center px-2">
      <SearchIcon class="size-5 text-muted-foreground" />
    </span>

    <span v-if="props.loading" class="absolute inset-y-0 right-4 flex items-center justify-end">
      <LoaderCircleIcon class="size-5 animate-spin text-foreground" />
    </span>

    <button
      v-else-if="model"
      type="button"
      :aria-label="props.clearLabel ?? 'Clear search'"
      class="absolute inset-y-0 right-4 flex items-center justify-end"
      @click="model = ''"
    >
      <XIcon class="size-4 text-muted-foreground" />
    </button>
  </div>
</template>
