<script setup lang="ts">
/* eslint-disable no-useless-escape */
import { ref } from "vue"
import { NativeSelect, NativeSelectOptGroup, NativeSelectOption } from "@/components/native-select"
import { CodeBlock, ComponentHeading } from "@app/components"

const fruit = ref("apple")

const code = `<script setup lang="ts">
import { ref } from 'vue'
import { NativeSelect, NativeSelectOptGroup, NativeSelectOption } from '@codinglabsau/gooey'

const fruit = ref('apple')
<\/script>

<template>
  <NativeSelect v-model="fruit">
    <NativeSelectOptGroup label="Fruit">
      <NativeSelectOption value="apple">Apple</NativeSelectOption>
      <NativeSelectOption value="banana">Banana</NativeSelectOption>
    </NativeSelectOptGroup>
    <NativeSelectOption value="none">None</NativeSelectOption>
  </NativeSelect>
</template>`
</script>

<template>
  <div>
    <ComponentHeading>Basic Usage</ComponentHeading>

    <p class="mt-2 text-sm text-muted-foreground">
      A styled native <code>&lt;select&gt;</code>
      : the browser's own picker, which suits mobile and long lists better than a custom popover.
    </p>

    <div class="mt-4 space-y-2" data-cy="basic">
      <NativeSelect v-model="fruit">
        <NativeSelectOptGroup label="Fruit">
          <NativeSelectOption value="apple">Apple</NativeSelectOption>

          <NativeSelectOption value="banana">Banana</NativeSelectOption>

          <NativeSelectOption value="cherry">Cherry</NativeSelectOption>
        </NativeSelectOptGroup>

        <NativeSelectOption value="none">None</NativeSelectOption>
      </NativeSelect>

      <p class="text-sm text-muted-foreground">v-model: {{ fruit }}</p>
    </div>

    <CodeBlock class="mt-4" lang="vue" :code="code" />
  </div>
</template>
