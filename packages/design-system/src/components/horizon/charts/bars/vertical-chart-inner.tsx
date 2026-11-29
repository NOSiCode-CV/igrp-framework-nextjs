"use client"

import { useId } from "react"

import { Bar, BarChart, CartesianGrid, Cell, Legend, XAxis, YAxis, ReferenceLine } from "recharts"

import { cn } from "../../cn.js"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  chartColorVar,
} from "../../../primitives/chart.js"
import {
  formatChartValue,
  getChartHeight,
  getChartWidth,
  getLegendLayout,
  getLegendVerticalAlign,
  getLegendHorizontalAlign,
  hasNegativeValues,
  createChartConfig,
  chartFigureA11y,
  chartPeakIndex,
} from "../lib.js"
import { useIGRPLocale } from "../../../../i18n/index.js"
import { IGRPChartDataTable } from "../data-table-sr.js"
import type { IGRPBarConfig, IGRPChartProps } from "../types.js"

function defaultLabelFormatter(value: unknown): string {
  return typeof value === "string" ? value.slice(0, 3) : String(value)
}

/**
 * Props for the IGRPVerticalBarChart component.
 * @see IGRPVerticalBarChart
 */
export interface IGRPVerticalBarChartProps extends IGRPChartProps {
  /** Bar series configurations. */
  bars: IGRPBarConfig[]
  /** Bar corner radius. */
  barRadius?: number | [number, number, number, number]
  /** Gap between bars in same category. */
  barGap?: number
  /** Gap between categories. */
  barCategoryGap?: string | number
  /**
   * With one series and no colour of its own, the highest bar is drawn in `--chart-peak`. Default `true`.
   * The value is still in the tooltip; the colour only points it out.
   */
  highlightPeak?: boolean
}

/**
 * Vertical bar chart with optional stacking and grid.
 * Loaded dynamically for code splitting (recharts is heavy).
 */
function IGRPVerticalBarChartInner({
  data,
  bars,
  categoryKey,
  title,
  description,
  showGrid = false,
  legendPosition = "none",
  customLegend,
  showTooltip = true,
  hideAxis = false,
  hideXAxis = false,
  hideYAxis = false,
  showReferenceZero = false,
  valueDomain,
  size = "md",
  height,
  width,
  stacked = false,
  className,
  valueFormatter,
  labelFormatter = defaultLabelFormatter,
  // Canvas «Identidades v3»: square at the baseline, 4px at the top, 14px between bars.
  barRadius = [4, 4, 0, 0],
  barGap = 8,
  barCategoryGap = 14,
  gridColor = "var(--border)",
  backgroundColor,
  referenceLineColor = "var(--border)",
  axisColor = "var(--muted-foreground)",
  tooltipIndicator = "line",
  footer,
  highlightPeak = true,
}: IGRPVerticalBarChartProps) {
  const chartHeight = getChartHeight(size, [], height)
  const chartWidth = getChartWidth(width)
  const locale = useIGRPLocale()
  const formatValue = (value: number) => formatChartValue(value, valueFormatter, locale)
  const hasNegativeDataValues = hasNegativeValues(
    data,
    bars.map((b) => b.dataKey)
  )
  const chartConfig = createChartConfig(bars)
  const peakIndex = chartPeakIndex(data, bars, highlightPeak)

  const a11y = chartFigureA11y(useId(), title, description)

  return (
    <div
      className={cn("w-full overflow-hidden", className)}
      style={backgroundColor ? { backgroundColor } : undefined}
      {...a11y.figure}
    >
      {(title || description) && (
        <div className={cn("pb-3")}>
          {title && (
            <div id={a11y.titleId} className={cn("text-xl font-semibold")}>
              {title}
            </div>
          )}
          {description && (
            <div id={a11y.descriptionId} className={cn("text-sm text-muted-foreground")}>
              {description}
            </div>
          )}
        </div>
      )}

      <div className={cn("overflow-hidden")}>
        <div style={{ height: chartHeight, width: chartWidth }} className={cn("w-full overflow-hidden")}>
          <IGRPChartDataTable data={data} rowKey={categoryKey} series={bars} />
          <ChartContainer className={cn("h-full w-full")} config={chartConfig}>
            <BarChart
              accessibilityLayer
              data={data}
              layout="horizontal"
              margin={{ top: 10, right: 10, left: 10, bottom: 10 }}
              barCategoryGap={barCategoryGap}
              barGap={barGap}
            >
              {showGrid && (
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={true} vertical={false} />
              )}

              <XAxis
                dataKey={categoryKey}
                type="category"
                tickLine={false}
                tickMargin={10}
                axisLine={{ stroke: "var(--border)" }}
                tickFormatter={labelFormatter}
                interval={0}
                hide={hideAxis || hideXAxis}
                stroke={axisColor}
              />

              <YAxis
                type="number"
                domain={valueDomain || (hasNegativeDataValues ? ["auto", "auto"] : [0, "auto"])}
                tickFormatter={formatValue}
                hide={hideAxis || hideYAxis}
                stroke={axisColor}
                tickLine={false}
                axisLine={false}
              />

              {showReferenceZero && hasNegativeDataValues && <ReferenceLine y={0} stroke={referenceLineColor} />}

              {showTooltip && (
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent indicator={tooltipIndicator} valueFormatter={valueFormatter} />}
                />
              )}

              {legendPosition !== "none" && customLegend && (
                <Legend
                  verticalAlign={getLegendVerticalAlign(legendPosition)}
                  align={getLegendHorizontalAlign(legendPosition)}
                  layout={getLegendLayout(legendPosition)}
                  content={customLegend}
                />
              )}

              {legendPosition !== "none" && !customLegend && (
                <ChartLegend
                  verticalAlign={getLegendVerticalAlign(legendPosition)}
                  align={getLegendHorizontalAlign(legendPosition)}
                  layout={getLegendLayout(legendPosition)}
                  content={<ChartLegendContent className={cn("text-xs")} />}
                />
              )}

              {bars.map((bar) =>
                bar.render ? (
                  bar.render({
                    key: bar.dataKey,
                    dataKey: bar.dataKey,
                    name: bar.name || bar.dataKey,
                    stackId: stacked ? (bar.stackId ?? "stack1") : undefined,
                    fill: `var(${chartColorVar(bar.dataKey)})`,
                    radius: bar.radius ?? barRadius,
                  })
                ) : (
                  <Bar
                    key={bar.dataKey}
                    dataKey={bar.dataKey}
                    name={bar.name || bar.dataKey}
                    stackId={stacked ? (bar.stackId ?? "stack1") : undefined}
                    fill={`var(${chartColorVar(bar.dataKey)})`}
                    radius={bar.radius ?? barRadius}
                  >
                    {peakIndex >= 0 &&
                      data.map((row, i) => (
                        <Cell
                          key={String(row[categoryKey] ?? i)}
                          fill={i === peakIndex ? "var(--chart-peak)" : `var(${chartColorVar(bar.dataKey)})`}
                        />
                      ))}
                  </Bar>
                )
              )}
            </BarChart>
          </ChartContainer>
        </div>
      </div>

      {footer && (
        <div className={cn("flex-col items-start gap-2 pt-4 text-sm")}>
          {footer.description && <div className={cn("leading-none text-muted-foreground")}>{footer.description}</div>}
        </div>
      )}
    </div>
  )
}

export default IGRPVerticalBarChartInner
