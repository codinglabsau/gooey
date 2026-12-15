<script setup lang="ts">
/* eslint-disable no-useless-escape */
import { Badge } from "@/components/badge"
import { CodeBlock, ComponentHeading } from "@app/components"

const code = `<script setup lang="ts">
import { Badge } from '@codinglabsau/gooey'
<\/script>

<template>
  <div class="flex gap-2">
    <Badge>Badge</Badge>
    <Badge variant="secondary">Secondary</Badge>
    <Badge variant="destructive">Destructive</Badge>
    <Badge variant="outline">Outline</Badge>
    <Badge variant="success">Success</Badge>
    <Badge variant="warning">Warning</Badge>
  </div>

  <div class="flex gap-2">
    <Badge variant="success-soft">Success soft</Badge>
    <Badge variant="destructive-soft">Destructive soft</Badge>
    <Badge variant="warning-soft">Warning soft</Badge>
  </div>
</template>`
</script>

<template>
  <div>
    <ComponentHeading>Variants</ComponentHeading>

    <div class="mt-4 flex gap-2">
      <Badge data-cy="badge"> Badge </Badge>

      <Badge data-cy="badge-secondary" variant="secondary"> Secondary Badge </Badge>

      <Badge data-cy="badge-destructive" variant="destructive"> Destructive Badge </Badge>

      <Badge data-cy="badge-outline" variant="outline"> Outline Badge </Badge>

      <Badge data-cy="badge-success" variant="success"> Success Badge </Badge>

      <Badge data-cy="badge-warning" variant="warning"> Warning Badge </Badge>
    </div>

    <ComponentHeading class="mt-8">Soft variants</ComponentHeading>

    <p class="mt-2 text-sm text-muted-foreground">
      A tinted background with darker text, for status labels that sit inside dense tables and
      shouldn't compete with the content around them.
    </p>

    <div class="mt-4 flex gap-2">
      <Badge data-cy="badge-success-soft" variant="success-soft"> Success Soft Badge </Badge>

      <Badge data-cy="badge-destructive-soft" variant="destructive-soft">
        Destructive Soft Badge
      </Badge>

      <Badge data-cy="badge-warning-soft" variant="warning-soft"> Warning Soft Badge </Badge>
    </div>

    <CodeBlock class="mt-4" lang="vue" :code="code" />
  </div>
</template>
