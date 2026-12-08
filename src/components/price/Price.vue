<script setup lang="ts">
import type { HTMLAttributes, Ref } from "vue"
import { computed, useModel } from "vue"
import { NumberField, NumberFieldContent, NumberFieldInput } from "@/components/number-field"
import { toNumberOrUndefined } from "@/lib/number"

/**
 * v-model is a `number` representing the amount in **dollars** (e.g. `19.99`), or `null` once the
 * input is cleared.
 * Consumers do not need to convert to/from cents.
 */
const props = withDefaults(
  defineProps<{
    currency?: string
    currencyDisplay?: Intl.NumberFormatOptions["currencyDisplay"]
    locale?: string
    min?: number
    max?: number
    step?: number
    disabled?: boolean
    placeholder?: string
    class?: HTMLAttributes["class"]
    modelValue?: number | string | null
  }>(),
  {
    currency: "AUD",
    currencyDisplay: "symbol",
    locale: "en-AU",
    min: 0,
    step: 0.01,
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

const formatOptions = computed<Intl.NumberFormatOptions>(() => ({
  style: "currency",
  currency: props.currency,
  currencyDisplay: props.currencyDisplay,
}))
</script>

<template>
  <NumberField
    v-model="numericModel"
    :min="min"
    :max="max"
    :step="step"
    :disabled="disabled"
    :locale="locale"
    :format-options="formatOptions"
    :class="$props.class"
  >
    <NumberFieldContent>
      <NumberFieldInput :placeholder="placeholder" class="px-3 text-start" />
    </NumberFieldContent>
  </NumberField>
</template>
