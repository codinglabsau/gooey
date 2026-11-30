/** One series of a SeriesChart, its values in the order of the chart's labels. */
export interface SeriesChartSeries {
  name: string
  /** any CSS colour, including `hsl(var(--primary))` */
  color: string
  values: number[]
  /** where a still-filling last value is estimated to finish; null or absent when it's complete */
  projection?: number | null
  /** a trailing average at each point, drawn when the chart's `showAverages` is on */
  average?: number[] | null
  averageLabel?: string | null
  /** a comparison (e.g. the previous period): dashed, never estimated */
  dashed?: boolean
}

export type SeriesChartVariant = "line" | "area" | "bars" | "stacked"
