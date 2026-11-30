<script setup lang="ts">
/* eslint-disable no-useless-escape */
import type { ChartConfig } from "@/components/chart"
import { VisArea, VisAxis, VisLine, VisXYContainer } from "@unovis/vue"
import {
  ChartContainer,
  ChartCrosshair,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  componentToString,
} from "@/components/chart"
import { CodeBlock, ComponentHeading } from "@app/components"

type Row = { month: number; desktop: number; mobile: number }

const data: Row[] = [
  { month: 1, desktop: 186, mobile: 80 },
  { month: 2, desktop: 305, mobile: 200 },
  { month: 3, desktop: 237, mobile: 120 },
  { month: 4, desktop: 73, mobile: 190 },
  { month: 5, desktop: 209, mobile: 130 },
  { month: 6, desktop: 214, mobile: 140 },
]

const months = ["January", "February", "March", "April", "May", "June"]

const config = {
  desktop: { label: "Desktop", color: "hsl(var(--primary))" },
  mobile: { label: "Mobile", color: "hsl(var(--muted-foreground))" },
} satisfies ChartConfig

const code = `<script setup lang="ts">
import type { ChartConfig } from '@codinglabsau/gooey'
import { VisArea, VisAxis, VisLine, VisXYContainer } from '@unovis/vue'
import {
  ChartContainer,
  ChartCrosshair,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  componentToString,
} from '@codinglabsau/gooey'

const config = {
  desktop: { label: 'Desktop', color: 'hsl(var(--primary))' },
  mobile: { label: 'Mobile', color: 'hsl(var(--muted-foreground))' },
} satisfies ChartConfig
<\/script>

<template>
  <ChartContainer :config="config" class="h-64 aspect-auto" cursor>
    <VisXYContainer :data="data">
      <VisArea :x="d => d.month" :y="[d => d.mobile, d => d.desktop]"
               :color="['var(--color-mobile)', 'var(--color-desktop)']" :opacity="0.3" />
      <VisLine :x="d => d.month" :y="[d => d.mobile, d => d.mobile + d.desktop]"
               :color="['var(--color-mobile)', 'var(--color-desktop)']" />
      <VisAxis type="x" :tick-format="i => months[i - 1]" />
      <ChartTooltip />
      <ChartCrosshair :template="componentToString(config, ChartTooltipContent)" />
    </VisXYContainer>
    <ChartLegendContent />
  </ChartContainer>
</template>`
</script>

<template>
  <div>
    <ComponentHeading>Basic Usage</ComponentHeading>

    <p class="mt-2 text-sm text-muted-foreground">
      shadcn-vue's chart: a <code>ChartContainer</code>

      themes <a href="https://unovis.dev" class="underline">Unovis</a>

      components from a <code>ChartConfig</code>
      , with matching tooltip and legend content. For series with a still-filling last value, see
      <RouterLink to="/components/series-chart" class="underline">Series Chart</RouterLink>.
    </p>

    <div class="mt-4 max-w-2xl" data-cy="area">
      <ChartContainer :config="config" class="aspect-auto h-64" cursor>
        <VisXYContainer :data="data" :margin="{ left: 8, right: 8 }">
          <VisArea
            :x="(d: Row) => d.month"
            :y="[(d: Row) => d.mobile, (d: Row) => d.desktop]"
            :color="['var(--color-mobile)', 'var(--color-desktop)']"
            :opacity="0.3"
          />

          <VisLine
            :x="(d: Row) => d.month"
            :y="[(d: Row) => d.mobile, (d: Row) => d.mobile + d.desktop]"
            :color="['var(--color-mobile)', 'var(--color-desktop)']"
            :line-width="1.5"
          />

          <VisAxis
            type="x"
            :tick-format="(month: number) => months[month - 1]?.slice(0, 3) ?? ''"
            :num-ticks="6"
            :grid-line="false"
            :tick-line="false"
            :domain-line="false"
          />

          <VisAxis type="y" :num-ticks="3" :tick-line="false" :domain-line="false" />

          <ChartTooltip />

          <ChartCrosshair
            :template="
              componentToString(config, ChartTooltipContent, {
                labelFormatter: (month: number | Date) => months[Number(month) - 1],
              })
            "
            :color="['var(--color-mobile)', 'var(--color-desktop)']"
          />
        </VisXYContainer>

        <ChartLegendContent />
      </ChartContainer>
    </div>

    <CodeBlock class="mt-4" lang="vue" :code="code" />
  </div>
</template>
