<script setup lang="ts">
import type { HTMLAttributes, Ref } from "vue"
import { computed, useModel } from "vue"
import { NumberField, NumberFieldContent, NumberFieldInput } from "@/components/number-field"
import { toNumberOrUndefined } from "@/lib/number"

const props = withDefaults(
  defineProps<{
    min?: number
    max?: number
    step?: number
    integer?: boolean
    disabled?: boolean
    locale?: string
    formatOptions?: Intl.NumberFormatOptions
    placeholder?: string
    class?: HTMLAttributes["class"]
    modelValue?: number | string | null
  }>(),
  {
    step: 1,
  },
)

defineEmits<{
  "update:modelValue": [value: number | null]
}>()

// Cleared is `null`, not reka-ui's `undefined`: JSON.stringify drops `undefined`, so a form could never clear the field.
const model: Ref<number | string | null | undefined> = useModel(props, "modelValue")

const numericModel = computed<number | undefined>({
  get: () => toNumberOrUndefined(model.value),
  set: (value) => {
    model.value = value ?? null
  },
})

const resolvedFormatOptions = computed<Intl.NumberFormatOptions | undefined>(() => {
  if (props.integer) {
    return { ...(props.formatOptions ?? {}), maximumFractionDigits: 0 }
  }
  return props.formatOptions
})
</script>

<template>
  <NumberField
    v-model="numericModel"
    :min="min"
    :max="max"
    :step="step"
    :disabled="disabled"
    :locale="locale"
    :format-options="resolvedFormatOptions"
    :class="$props.class"
  >
    <NumberFieldContent>
      <NumberFieldInput :placeholder="placeholder" class="px-3 text-start" />
    </NumberFieldContent>
  </NumberField>
</template>
