<script setup lang="ts">
import GooeyLink from "@/components/gooey-link/GooeyLink.vue"

const props = defineProps<{
  url?: string | null
  controlled?: boolean
}>()

const emit = defineEmits<{
  navigate: []
}>()
</script>

<template>
  <span v-if="!props.url" aria-disabled="true">
    <slot />
  </span>

  <button v-else-if="props.controlled" type="button" @click="emit('navigate')">
    <slot />
  </button>

  <GooeyLink v-else :href="props.url">
    <slot />
  </GooeyLink>
</template>
