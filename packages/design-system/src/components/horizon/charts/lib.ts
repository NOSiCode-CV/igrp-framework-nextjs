import { IGRP_DEFAULT_LOCALE } from "../../../i18n/strings.js"
import { igrpNumberFormat } from "../../../lib/intl.js"
import type { ChartConfig as ShadCNChartConfig } from "../../primitives/chart.js"
import {
  type IGRPChartDataItem,
  type IGRPChartLegendPosition,
  type IGRPChartSize,
  type IGRPSeriesConfig,
} from "./types.js"

export const formatChartValue = (
  value: number,
  valueFormatter?: (value: number) => string,
  locale: string = IGRP_DEFAULT_LOCALE
): string => {
  if (valueFormatter) {
    return valueFormatter(value)
  }

  // Compact only from 1000 up: ratios and percents (0.04, 12.5) keep their precision.
  const options: Intl.NumberFormatOptions =
    Math.abs(value) >= 1000 ? { notation: "compact", maximumFractionDigits: 1 } : { maximumFractionDigits: 2 }
  return igrpNumberFormat(locale, options).format(value)
}

export const getChartHeight = (
  size: IGRPChartSize,
  data: IGRPChartDataItem[] = [],
  height?: number | string
): number | string => {
  if (height != null) return height

  const baseHeight = 40
  const headerHeight = 30
  const calculatedHeight = data.length * baseHeight + headerHeight

  const minHeight = size === "sm" ? 200 : size === "md" ? 280 : size === "lg" ? 400 : size === "xl" ? 500 : 280

  return Math.max(calculatedHeight, minHeight)
}

export const getChartWidth = (width?: number | string): number | string => {
  if (width != null) return width
  return "100%"
}

export const getLegendLayout = (legendPosition: IGRPChartLegendPosition) => {
  return legendPosition === "left" || legendPosition === "right" ? "vertical" : "horizontal"
}

export const getLegendVerticalAlign = (legendPosition: IGRPChartLegendPosition) => {
  return legendPosition === "top" ? "top" : legendPosition === "bottom" ? "bottom" : "middle"
}

export const getLegendHorizontalAlign = (legendPosition: IGRPChartLegendPosition) => {
  return legendPosition === "left" ? "left" : legendPosition === "right" ? "right" : "center"
}

export const hasNegativeValues = (data: IGRPChartDataItem[], dataKeys: string[]): boolean => {
  return data.some((item) => {
    return dataKeys.some((key) => {
      const value = item[key]
      return typeof value === "number" && value < 0
    })
  })
}

export const createChartConfig = (series: IGRPSeriesConfig[]): ShadCNChartConfig => {
  const config = {} as ShadCNChartConfig

  series.forEach((item, index) => {
    config[item.dataKey] = {
      label: item.name || item.dataKey,
      // One series is a quantity, not a category: it takes --chart-single instead of the first categorical colour.
      color:
        item.color ||
        (series.length === 1 ? "var(--chart-single)" : IGRP_CHART_COLORS[index % IGRP_CHART_COLORS.length]),
    }
  })

  return config
}

/**
 * Index of the bar to draw in `--chart-peak`: the highest value of a single series with no colour or
 * render of its own, or -1. Ties go to the first.
 */
export const chartPeakIndex = (
  data: IGRPChartDataItem[],
  series: { dataKey: string; color?: string; render?: unknown }[],
  enabled = true
): number => {
  const only = series.length === 1 ? series[0] : undefined
  if (!enabled || !only || only.color || only.render || data.length === 0) return -1
  return data.reduce<number>(
    (best, row, i) => (Number(row[only.dataKey]) > Number(data[best]?.[only.dataKey]) ? i : best),
    0
  )
}

export const IGRP_CHART_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--chart-6)",
  "var(--chart-7)",
  "var(--chart-8)",
]

/**
 * Text alternative for a chart: the wrapper becomes a `figure` named by the title and
 * described by the description. Only the ids that exist are referenced.
 */
export const chartFigureA11y = (id: string, title?: string, description?: string) => {
  const titleId = `${id}-title`
  const descriptionId = `${id}-description`
  return {
    titleId,
    descriptionId,
    figure:
      title || description
        ? {
            role: "figure",
            "aria-labelledby": title ? titleId : undefined,
            "aria-describedby": description ? descriptionId : undefined,
          }
        : {},
  }
}
