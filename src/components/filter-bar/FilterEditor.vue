<script setup lang="ts">
import type { FilterBarLabels, FilterDefinition, FilterRange } from "./types"
import { ref } from "vue"
import { Button } from "@/components/button"
import { Input } from "@/components/input"
import { Label } from "@/components/label"
import { cn } from "@/lib/utils"
import { isBlankFilterValue } from "./values"

const props = defineProps<{
  definition: FilterDefinition
  value: unknown
  labels: FilterBarLabels
}>()

const emit = defineEmits<{
  apply: [value: unknown]
}>()

const rangeDraft = ref<FilterRange>({ ...((props.value as FilterRange | undefined) ?? {}) })
</script>

<template>
  <div v-if="props.definition.type === 'select'" class="space-y-1">
    <button
      type="button"
      :class="
        cn(
          'w-full rounded px-2 py-1.5 text-left text-sm hover:bg-muted',
          isBlankFilterValue(props.value) && 'bg-muted font-medium',
        )
      "
      @click="emit('apply', undefined)"
    >
      {{ props.labels.all }}
    </button>

    <button
      v-for="option in props.definition.options"
      :key="option.value"
      type="button"
      :class="
        cn(
          'w-full rounded px-2 py-1.5 text-left text-sm hover:bg-muted',
          String(props.value) === option.value && 'bg-muted font-medium',
        )
      "
      @click="emit('apply', option.value)"
    >
      {{ option.label }}
    </button>
  </div>

  <slot
    v-else-if="props.definition.type === 'custom'"
    name="custom"
    :value="props.value"
    :apply="(value: unknown) => emit('apply', value)"
  />

  <div v-else class="space-y-3">
    <template v-if="props.definition.type === 'date-range'">
      <div>
        <Label class="mb-1 text-xs font-medium text-muted-foreground">
          {{ props.labels.from }}
        </Label>

        <Input v-model="rangeDraft.from" type="date" class="block" />
      </div>

      <div>
        <Label class="mb-1 text-xs font-medium text-muted-foreground">
          {{ props.labels.to }}
        </Label>

        <Input v-model="rangeDraft.to" type="date" class="block" />
      </div>
    </template>

    <template v-else>
      <Label class="text-xs font-medium text-muted-foreground">
        {{ props.definition.title ?? props.definition.label }}
      </Label>

      <div class="flex items-center gap-2">
        <Input
          v-model="rangeDraft.from"
          type="number"
          :min="props.definition.min"
          :step="props.definition.step"
          :placeholder="props.labels.min"
          class="w-20"
        />

        <span class="text-muted-foreground">&ndash;</span>

        <Input
          v-model="rangeDraft.to"
          type="number"
          :min="props.definition.min"
          :step="props.definition.step"
          :placeholder="props.labels.max"
          class="w-20"
        />
      </div>
    </template>

    <Button size="sm" class="w-full" @click="emit('apply', rangeDraft)">
      {{ props.labels.apply }}
    </Button>
  </div>
</template>
