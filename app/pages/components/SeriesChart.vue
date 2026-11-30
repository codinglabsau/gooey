<script setup lang="ts">
/* eslint-disable no-useless-escape */
import type { SeriesChartSeries } from "@/components/series-chart"
import { ref } from "vue"
import { SeriesChart } from "@/components/series-chart"
import { Switch } from "@/components/switch"
import { CodeBlock, ComponentHeading } from "@app/components"

// a steady month of sales with a weekend lift, the last day still filling
const days = Array.from({ length: 30 }, (_, i) => i)
const labels = days.map((i) => `${i + 1} Nov`)
const wave = (i: number, base: number, swing: number) =>
  Math.round(base + Math.sin(i / 2.2) * swing + (i % 7 >= 5 ? swing : 0) + i * (base / 120))

const sales = days.map((i) => wave(i, 14000, 3000))
sales[29] = 6200

const money = (value: number, compact: boolean) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: compact ? "compact" : "standard",
    maximumFractionDigits: compact ? 1 : 0,
  }).format(value)

const line: SeriesChartSeries[] = [
  { name: "Sales", color: "hsl(var(--primary))", values: sales, projection: 18400 },
  {
    name: "Previous period",
    color: "hsl(var(--muted-foreground))",
    values: days.map((i) => wave(i, 12000, 2500)),
    dashed: true,
  },
]

const week = labels.slice(-7)
const bars: SeriesChartSeries[] = [
  {
    name: "Gross",
    color: "hsl(221 83% 53%)",
    values: sales.slice(-7),
    projection: 18400,
  },
  {
    name: "Net",
    color: "hsl(0 72% 51%)",
    values: sales.slice(-7).map((value) => Math.round(value * 0.92)),
    projection: 16900,
  },
]

const stacked: SeriesChartSeries[] = [
  {
    name: "Auctions",
    color: "hsl(221 83% 53%)",
    values: sales.slice(-7).map((value) => Math.round(value * 0.7)),
    projection: 12900,
  },
  {
    name: "Buy now",
    color: "hsl(142 71% 45%)",
    values: sales.slice(-7).map((value) => Math.round(value * 0.3)),
    projection: 5500,
  },
]

const average = ref(false)
const withAverage: SeriesChartSeries[] = [
  {
    ...line[0],
    average: days.map((i) =>
      Math.round(
        sales.slice(Math.max(0, i - 6), i + 1).reduce((a, b) => a + b, 0) / Math.min(i + 1, 7),
      ),
    ),
    averageLabel: "7-day average",
  },
]

const sparkline: SeriesChartSeries[] = [
  { name: "Sales", color: "hsl(var(--primary))", values: sales.slice(-7), projection: 18400 },
]

const complete: SeriesChartSeries[] = [
  { name: "Sign-ups", color: "hsl(var(--primary))", values: days.map((i) => wave(i, 120, 30)) },
]

const code = `<script setup lang="ts">
import { SeriesChart, type SeriesChartSeries } from '@codinglabsau/gooey'

const series: SeriesChartSeries[] = [
  // today is still filling: 6,200 so far, estimated to finish at 18,400
  { name: 'Sales', color: 'hsl(var(--primary))', values: [/* … */ 6200], projection: 18400 },
  { name: 'Previous period', color: 'hsl(var(--muted-foreground))', values: [/* … */], dashed: true },
]
<\/script>

<template>
  <SeriesChart :labels="labels" :series="series" variant="area" :format="money" />

  <!-- side by side or stacked bars; the estimate is a faded bar -->
  <SeriesChart :labels="labels" :series="series" variant="bars" />

  <!-- a sparkline -->
  <SeriesChart compact :labels="labels" :series="series" />
</template>`
</script>

<template>
  <div>
    <ComponentHeading>Basic Usage</ComponentHeading>

    <p class="mt-2 text-sm text-muted-foreground">
      <code>SeriesChart</code>

      draws labelled series on shadcn-vue's
      <RouterLink to="/components/chart" class="underline">chart</RouterLink>
      , and knows the last value may still be filling — today's sales, this month's sign-ups. Give a
      series a <code>projection</code>

      and its last value is drawn as what's in so far (filled), with a dotted line to a hollow ring
      where it's estimated to finish. Filled is real; hollow or faded is estimated.
    </p>

    <div class="mt-4 max-w-3xl" data-cy="line">
      <SeriesChart :labels="labels" :series="line" variant="area" :format="money" />
    </div>

    <CodeBlock class="mt-4" lang="vue" :code="code" />

    <ComponentHeading class="mt-8">Bars</ComponentHeading>

    <p class="mt-2 text-sm text-muted-foreground">
      Side by side with <code>variant="bars"</code>

      ; the estimate is a faded bar to the height it's expected to reach.
    </p>

    <div class="mt-4 max-w-3xl" data-cy="bars">
      <SeriesChart :labels="week" :series="bars" variant="bars" :format="money" />
    </div>

    <ComponentHeading class="mt-8">Stacked</ComponentHeading>

    <div class="mt-4 max-w-3xl" data-cy="stacked">
      <SeriesChart :labels="week" :series="stacked" variant="stacked" :format="money" />
    </div>

    <ComponentHeading class="mt-8">Trailing Average</ComponentHeading>

    <label class="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
      <Switch v-model="average" data-cy="average-toggle" />
      Show the 7-day average
    </label>

    <div class="mt-4 max-w-3xl" data-cy="average">
      <SeriesChart
        :labels="labels"
        :series="withAverage"
        :format="money"
        :show-averages="average"
      />
    </div>

    <ComponentHeading class="mt-8">Sparkline</ComponentHeading>

    <p class="mt-2 text-sm text-muted-foreground">
      <code>compact</code>

      drops the axes, tooltip and legend and scales to the series' own low and high.
    </p>

    <div class="mt-4 w-40" data-cy="sparkline">
      <SeriesChart compact :labels="week" :series="sparkline" />
    </div>

    <ComponentHeading class="mt-8">Complete Series</ComponentHeading>

    <p class="mt-2 text-sm text-muted-foreground">
      Without a <code>projection</code>

      , the series is drawn as it is — and a single series needs no legend.
    </p>

    <div class="mt-4 max-w-3xl" data-cy="complete">
      <SeriesChart :labels="labels" :series="complete" />
    </div>
  </div>
</template>
