<script setup lang="ts">
import type { ChartConfig } from "@/components/chart"
import type { SeriesChartSeries, SeriesChartVariant } from "./types"
import type { HTMLAttributes } from "vue"
import { computed, h, render, shallowRef, watch } from "vue"
import { useElementSize } from "@vueuse/core"
import {
  VisArea,
  VisAxis,
  VisGroupedBar,
  VisLine,
  VisScatter,
  VisStackedBar,
  VisXYContainer,
} from "@unovis/vue"
import {
  ChartContainer,
  ChartCrosshair,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/chart"
import { cn } from "@/lib/utils"

/**
 * A time series (or any labelled series) on shadcn-vue's chart, that knows its last value may
 * still be filling — today's sales, this month's sign-ups. That value is drawn as what has come
 * in so far, a filled point (or a solid bar), with a dotted line out to a hollow ring (or a faded
 * bar) where it's estimated to finish: filled is real, hollow or faded is estimated.
 *
 * Lines, areas, side-by-side and stacked bars, dashed comparisons and trailing averages, with a
 * tooltip, a legend that toggles series, and a `compact` sparkline mode.
 */
const props = withDefaults(
  defineProps<{
    labels: string[]
    series: SeriesChartSeries[]
    variant?: SeriesChartVariant
    /** a sparkline: no axes, tooltip or legend, scaled to its own low and high */
    compact?: boolean
    showAverages?: boolean
    /** formats values for the tooltip, and compactly for the y axis */
    format?: (value: number, compact: boolean) => string
    /** sizes the chart; set a height, e.g. `h-72` (default) or `h-8` for a sparkline */
    class?: HTMLAttributes["class"]
  }>(),
  {
    variant: "line",
    compact: false,
    showAverages: false,
    format: (value: number, compact: boolean) =>
      new Intl.NumberFormat(undefined, {
        notation: compact ? "compact" : "standard",
        maximumFractionDigits: compact ? 1 : 0,
      }).format(value),
    class: undefined,
  },
)

type Row = { i: number }

const fade = (color: string, percent: number) =>
  `color-mix(in srgb, ${color} ${percent}%, transparent)`

const rows = computed<Row[]>(() => props.labels.map((_, i) => ({ i })))
const last = computed(() => props.labels.length - 1)
const isBars = computed(() => props.variant === "bars" || props.variant === "stacked")

// each series is a key in the chart config, so its colour is a --color-* variable on the chart
const keyOf = (series: SeriesChartSeries) => `s${props.series.indexOf(series)}`
const colorOf = (series: SeriesChartSeries) => `var(--color-${keyOf(series)})`

const config = computed<ChartConfig>(() =>
  Object.fromEntries(
    props.series.flatMap((series) => {
      const key = keyOf(series)

      return [
        [key, { label: series.name, color: series.color }],
        [`${key}-so-far`, { label: `${series.name} (so far)`, color: series.color }],
        [`${key}-estimate`, { label: `${series.name} (estimate)`, color: fade(series.color, 40) }],
        [
          `${key}-average`,
          {
            label: `${series.name} (${series.averageLabel ?? "average"})`,
            color: fade(series.color, 50),
          },
        ],
      ]
    }),
  ),
)

// a stacked chart's tooltip also gives the stack's total, and the comparison total its dashed line draws
const totalsConfig = computed<ChartConfig>(() => {
  const muted = "hsl(var(--muted-foreground))"
  const comparison = props.series.find((series) => series.dashed)

  return {
    total: { label: "Total", color: muted },
    "total-so-far": { label: "Total (so far)", color: muted },
    "total-estimate": { label: "Total (estimate)", color: fade(muted, 40) },
    "previous-total": { label: "Previous total", color: comparison?.color ?? muted },
  }
})

// series toggle from the legend; a differently shaped series set starts all visible
const hidden = shallowRef<string[]>([])
watch(
  () => props.series.map((series) => series.name).join("|"),
  () => (hidden.value = []),
)

function toggle(name: string) {
  hidden.value = hidden.value.includes(name)
    ? hidden.value.filter((item) => item !== name)
    : [...hidden.value, name]
}

const visible = computed(() => props.series.filter((series) => !hidden.value.includes(series.name)))
const filling = (series: SeriesChartSeries) =>
  series.projection != null && !series.dashed && props.labels.length > 1
const anyFilling = computed(() => visible.value.some(filling))

// a stack can't sit beside another stack, so a stacked chart's comparisons are one dashed total
const solid = computed(() => visible.value.filter((series) => !series.dashed))
const comparisons = computed(() => visible.value.filter((series) => series.dashed))

// --- lines and areas ---------------------------------------------------------------------------

// Unovis hands every component the container's rows, so a series can't simply stop short of its
// still-filling point: that point is folded onto the one before, adding nothing to the line
const xSolid = (series: SeriesChartSeries) => (d: Row) =>
  filling(series) && d.i === last.value ? d.i - 1 : d.i
const ySolid = (series: SeriesChartSeries) => (d: Row) =>
  series.values[filling(series) && d.i === last.value ? d.i - 1 : d.i]
const yEstimate = (series: SeriesChartSeries) => (d: Row) => {
  if (d.i === last.value) return series.projection as number
  return d.i === last.value - 1 ? series.values[d.i] : undefined
}
const yValue = (series: SeriesChartSeries) => (d: Row) => series.values[d.i]
const yAverage = (series: SeriesChartSeries) => (d: Row) => series.average?.[d.i]
const atLast = (size: number) => (d: Row) => (d.i === last.value ? size : 0)
const x = (d: Row) => d.i

// --- bars --------------------------------------------------------------------------------------

// an estimate is a faded bar drawn first, at the height it's expected to reach, with what's in so
// far on top of it
const bars = computed(() => (props.variant === "stacked" ? solid.value : visible.value))
const barY = computed(() => bars.value.map((series) => (d: Row) => series.values[d.i] ?? 0))
const ghostY = computed(() =>
  bars.value.map(
    (series) => (d: Row) =>
      filling(series) && d.i === last.value ? (series.projection as number) : 0,
  ),
)
const barColor = (_: Row, index: number) => {
  const series = bars.value[index]
  return series ? colorOf(series) : "transparent"
}
const ghostColor = (row: Row, index: number) => fade(barColor(row, index), 30)
const comparisonColor = computed(() =>
  comparisons.value[0] ? colorOf(comparisons.value[0]) : "transparent",
)
const comparisonTotal = (d: Row) =>
  comparisons.value.reduce((total, series) => total + (series.values[d.i] ?? 0), 0)

// --- axes and tooltip --------------------------------------------------------------------------

const box = shallowRef<HTMLElement | null>(null)
const { width } = useElementSize(box)
const xTicks = computed(() =>
  Math.max(2, Math.min(props.labels.length, Math.floor(width.value / 80))),
)

// full charts read from zero; a sparkline spans its own low to high (estimates included) so the
// shape of the trend shows, with headroom so its points aren't clipped (an area fills down to
// zero, so a sparkline's simply runs off the bottom)
const sparkRange = computed<[number, number]>(() => {
  const all = visible.value.flatMap((series) => [
    ...series.values,
    ...(filling(series) ? [series.projection as number] : []),
  ])
  const min = Math.min(...all)
  const max = Math.max(...all)
  const pad = (max - min || 1) * 0.08

  return [min - pad, max + pad]
})
const yDomain = computed<[number, number | undefined]>(() =>
  props.compact ? sparkRange.value : [0, undefined],
)

const tooltips = new Map<number, string>()
watch(
  () => [props.series, props.labels, hidden.value, props.showAverages, props.format],
  () => tooltips.clear(),
)

// shadcn-vue's tooltip content, with each value already formatted
function tooltip(d: Row) {
  if (!tooltips.has(d.i)) {
    const payload: Record<string, string> = {}

    for (const series of visible.value) {
      const key = keyOf(series)
      const partial = filling(series) && d.i === last.value

      payload[partial ? `${key}-so-far` : key] = props.format(series.values[d.i] ?? 0, false)

      if (partial) {
        payload[`${key}-estimate`] = props.format(series.projection as number, false)
      }

      const average = series.average?.[d.i]

      if (props.showAverages && average != null) {
        payload[`${key}-average`] = props.format(average, false)
      }
    }

    if (props.variant === "stacked" && solid.value.length) {
      const partial = d.i === last.value && solid.value.some(filling)
      const total = solid.value.reduce((sum, series) => sum + (series.values[d.i] ?? 0), 0)

      payload[partial ? "total-so-far" : "total"] = props.format(total, false)

      if (partial) {
        payload["total-estimate"] = props.format(
          solid.value.reduce(
            (sum, series) =>
              sum + (filling(series) ? (series.projection as number) : (series.values[d.i] ?? 0)),
            0,
          ),
          false,
        )
      }

      if (comparisons.value.length) {
        payload["previous-total"] = props.format(comparisonTotal(d), false)
      }
    }

    const el = document.createElement("div")
    render(
      h(ChartTooltipContent, {
        payload,
        config: { ...config.value, ...totalsConfig.value },
        x: d.i,
        // shadcn-vue's content butts a long label against its value
        class: "[&_.justify-between]:gap-4",
        labelFormatter: (index: number | Date) => props.labels[Number(index)] ?? "",
      }),
      el,
    )
    tooltips.set(d.i, el.innerHTML)
    // only the markup is kept, so the rendered tooltip is torn down as soon as it's read
    render(null, el)
  }

  return tooltips.get(d.i) as string
}

// one series is named by whatever titles the chart, so it only needs a key when there's an estimate
const showLegend = computed(() => !props.compact && (props.series.length > 1 || anyFilling.value))
const legendSeries = computed(() => (props.series.length > 1 ? props.series : []))
</script>

<template>
  <div ref="box" class="w-full">
    <ChartContainer
      :config="config"
      cursor
      :class="cn('aspect-auto', compact ? 'h-8' : 'h-72', props.class)"
    >
      <VisXYContainer
        :data="rows"
        :y-domain="yDomain"
        :margin="
          compact
            ? { top: 4, bottom: 4, left: 4, right: 5 }
            : { left: 8, right: 16, top: 8, bottom: 4 }
        "
        :duration="compact ? 0 : undefined"
      >
        <template v-if="isBars">
          <template v-if="variant === 'stacked'">
            <VisStackedBar
              v-if="bars.some(filling)"
              :x="x"
              :y="ghostY"
              :color="ghostColor"
              :rounded-corners="2"
              :bar-padding="0.2"
              :bar-max-width="48"
            />

            <VisStackedBar
              :x="x"
              :y="barY"
              :color="barColor"
              :rounded-corners="2"
              :bar-padding="0.2"
              :bar-max-width="48"
            />

            <VisLine
              v-if="comparisons.length"
              :x="x"
              :y="comparisonTotal"
              :color="comparisonColor"
              :line-dash-array="[4, 4]"
            />
          </template>

          <template v-else>
            <!-- a lone category or two shouldn't stretch into a slab -->
            <VisGroupedBar
              v-if="bars.some(filling)"
              :x="x"
              :y="ghostY"
              :color="ghostColor"
              :rounded-corners="2"
              :bar-padding="0.15"
              :group-max-width="96"
            />

            <VisGroupedBar
              :x="x"
              :y="barY"
              :color="barColor"
              :rounded-corners="2"
              :bar-padding="0.15"
              :group-max-width="96"
            />
          </template>
        </template>

        <template v-for="item in isBars ? [] : visible" :key="item.name">
          <VisArea
            v-if="(variant === 'area' || compact) && !item.dashed"
            :x="xSolid(item)"
            :y="ySolid(item)"
            :color="colorOf(item)"
            :opacity="compact ? 0.12 : 0.15"
          />

          <VisLine
            :x="item.dashed ? x : xSolid(item)"
            :y="item.dashed ? yValue(item) : ySolid(item)"
            :color="colorOf(item)"
            :line-width="compact ? 1.5 : 2"
            :line-dash-array="item.dashed ? [4, 4] : undefined"
          />
        </template>

        <template
          v-for="item in isBars ? [] : visible.filter(filling)"
          :key="`${item.name}-estimate`"
        >
          <VisLine
            :x="x"
            :y="yEstimate(item)"
            :color="fade(colorOf(item), 70)"
            :line-width="1.5"
            :line-dash-array="[2, 4]"
          />

          <VisScatter
            :x="x"
            :y="yValue(item)"
            :size="atLast(compact ? 4 : 7)"
            :color="colorOf(item)"
          />

          <VisScatter
            :x="x"
            :y="yEstimate(item)"
            :size="atLast(compact ? 5.5 : 9)"
            color="hsl(var(--background))"
            :stroke-color="colorOf(item)"
            :stroke-width="compact ? 1.25 : 1.5"
          />
        </template>

        <template v-if="showAverages && variant !== 'stacked'">
          <VisLine
            v-for="item in solid.filter((series) => series.average)"
            :key="`${item.name}-average`"
            :x="x"
            :y="yAverage(item)"
            :color="fade(colorOf(item), 50)"
            :line-width="1.5"
          />
        </template>

        <template v-if="!compact">
          <VisAxis
            type="x"
            :tick-format="(index: number) => labels[index] ?? ''"
            :num-ticks="xTicks"
            :grid-line="false"
            :tick-line="false"
            :domain-line="false"
          />

          <VisAxis
            type="y"
            :tick-format="(value: number) => format(value, true)"
            :num-ticks="4"
            :tick-line="false"
            :domain-line="false"
          />

          <!-- its own x: the series fold their still-filling point onto the one before -->
          <ChartCrosshair :x="x" :template="tooltip" :color="() => 'transparent'" />

          <ChartTooltip :horizontal-shift="20" :vertical-shift="20" />
        </template>
      </VisXYContainer>
    </ChartContainer>

    <!-- shadcn-vue's ChartLegendContent can't toggle series or show line styles, so the legend is
         drawn here in its likeness -->
    <div
      v-if="showLegend"
      class="flex flex-wrap items-center gap-x-4 gap-y-1 pt-3 text-xs text-muted-foreground"
      data-slot="series-chart-legend"
    >
      <component
        :is="series.length > 1 ? 'button' : 'span'"
        v-for="item in legendSeries"
        :key="item.name"
        :type="series.length > 1 ? 'button' : undefined"
        class="flex items-center gap-1.5 rounded-sm transition-opacity focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        :class="hidden.includes(item.name) && 'line-through opacity-40'"
        :aria-pressed="series.length > 1 ? !hidden.includes(item.name) : undefined"
        @click="series.length > 1 && toggle(item.name)"
      >
        <span
          v-if="isBars && !(variant === 'stacked' && item.dashed)"
          class="size-2 shrink-0 rounded-sm"
          :style="{ background: item.color }"
        />

        <span
          v-else
          class="h-0 w-4 shrink-0 border-t-2"
          :class="item.dashed && 'border-dashed'"
          :style="{ borderColor: item.color }"
        />
        {{ item.name }}
      </component>

      <span v-if="anyFilling" class="flex items-center gap-1.5" data-slot="series-chart-estimate">
        <span v-if="isBars" class="size-2 rounded-sm bg-current opacity-30" />

        <template v-else>
          <span class="h-0 w-3 border-t-2 border-dotted border-current opacity-70" />

          <span class="-ml-1 size-2 rounded-full border-[1.5px] border-current" />
        </template>
        Estimate
      </span>
    </div>
  </div>
</template>
