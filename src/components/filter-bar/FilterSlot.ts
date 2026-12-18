import type { PropType } from "vue"
import { defineComponent } from "vue"
import { injectFilterBarContext } from "./context"

export default defineComponent({
  name: "FilterSlot",
  props: {
    filterKey: { type: String, required: true },
    value: { type: null as unknown as PropType<unknown>, required: false },
    apply: { type: Function as PropType<(value: unknown) => void>, required: true },
  },
  setup(props) {
    const { slots } = injectFilterBarContext()

    return () => slots[`filter-${props.filterKey}`]?.({ value: props.value, apply: props.apply })
  },
})
