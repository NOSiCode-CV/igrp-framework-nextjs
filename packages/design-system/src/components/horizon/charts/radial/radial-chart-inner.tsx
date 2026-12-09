"use client"

import React, { useId } from "react"
import {
  RadialBarChart,
  RadialBar,
  PolarGrid,
  PolarRadiusAxis,
  Label,
  LabelList,
  Legend,
  Cell,
  type LegendType,
} from "recharts"

import { cn } from "../../cn.js"
import { ChartContainer, ChartTooltip } from "../../../primitives/chart.js"
import { ChartCustomLegend } from "../custom-legend.js"
import {
  createChartConfig,
  formatChartValue,
  getChartHeight,
  getChartWidth,
  getLegendHorizontalAlign,
  getLegendLayout,
  getLegendVerticalAlign,
  chartFigureA11y,
} from "../lib.js"
import { igrpFormatMessage, useIGRPi18n, useIGRPLocale } from "../../../../i18n/index.js"
import { type IGRPChartProps, type RadialBarConfig } from "../types.js"

/**
 * Props for the IGRPRadialBarChart component.
 * @see IGRPRadialBarChart
 */
export interface IGRPRadialBarChartProps extends Omit<IGRPChartProps, "categoryKey"> {
  /** Unused by polar charts; kept optional for call sites that already pass it. */
  categoryKey?: string
  /** Radial bar series configurations. */
  bars: RadialBarConfig[]
  /** Key in data for bar labels. */
  nameKey: string
  /** Start angle (degrees). */
  startAngle?: number
  /** End angle (degrees). */
  endAngle?: number
  /** Inner radius. */
  innerRadius?: number | string
  /** Outer radius. */
  outerRadius?: number | string
  /** Bar thickness. */
  barSize?: number
  /** Show polar grid. */
  showGrid?: boolean
  /** Grid type. */
  gridType?: "polygon" | "circle"
  /** Show bar background. */
  showBackground?: boolean
  /** Show radius axis. */
  showRadiusAxis?: boolean
  /** Center text config (e.g. total value). */
  centerText?: {
    show: boolean
    value?: string | number
    label?: string
    formatter?: (value: number) => string
  }
}

function RadialChartHeader({
  title,
  description,
  a11y,
}: {
  title?: string
  description?: string
  a11y: ReturnType<typeof chartFigureA11y>
}) {
  if (!title && !description) return null
  return (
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
  )
}

function CenterLabelContent({
  formattedTotal,
  label,
  viewBox,
}: {
  formattedTotal: string
  label?: string
  viewBox?: Record<string, unknown>
}) {
  if (!viewBox || !("cx" in viewBox) || !("cy" in viewBox)) return null
  const cx = viewBox.cx as number
  const cy = viewBox.cy as number
  return (
    <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle">
      <tspan x={cx} y={cy} className={cn("fill-foreground text-3xl font-bold")}>
        {formattedTotal}
      </tspan>
      {label && (
        <tspan x={cx} y={cy + 24} className={cn("fill-muted-foreground")}>
          {label}
        </tspan>
      )}
    </text>
  )
}

function RadialChartTooltipContent({
  payload,
  nameKey,
  formatValue,
}: {
  payload: ReadonlyArray<RadialTooltipEntry>
  nameKey: string
  formatValue: (v: number) => string
}) {
  const item = payload[0]?.payload
  if (!item) return null
  const name = String(item[nameKey] ?? "")
  return (
    <div className={cn("rounded-lg border bg-background p-2 shadow-(--shadow-raised)")}>
      <div className={cn("flex flex-col gap-1")}>
        <div className={cn("text-sm font-medium")}>{name}</div>
        {payload.map((entry, index) => (
          <div key={String(entry.dataKey ?? index)} className={cn("flex items-center gap-2")}>
            {/* The first bar is coloured per row (_fill); the others carry their own series colour. */}
            <div
              className={cn("size-3 rounded-full")}
              style={{
                backgroundColor: index === 0 ? (item._fill as string | undefined) : (entry.color ?? entry.fill),
              }}
            />
            {payload.length > 1 && (
              <span className={cn("text-sm text-muted-foreground")}>{String(entry.name ?? "")}</span>
            )}
            <span className={cn("text-sm")}>{formatValue(Number(entry.value))}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

type RadialTooltipEntry = {
  payload?: Record<string, unknown>
  value?: unknown
  name?: unknown
  dataKey?: unknown
  color?: string
  fill?: string
}

function RadialChartFooter({ description }: { description?: string }) {
  if (!description) return null
  return (
    <div className={cn("flex-col items-start gap-2 pt-4 text-sm")}>
      <div className={cn("leading-none text-muted-foreground")}>{description}</div>
    </div>
  )
}

/**
 * Radial bar chart with optional center text and polar grid.
 * Loaded dynamically for code splitting (recharts is heavy).
 */
function IGRPRadialBarChartInner({
  data,
  bars,
  nameKey,
  title,
  description,
  legendPosition = "none",
  showTooltip = true,
  size = "md",
  height,
  width,
  className,
  valueFormatter,
  gridColor = "var(--border)",
  backgroundColor,
  footer,
  startAngle = 0,
  endAngle = 360,
  innerRadius = "30%",
  outerRadius = "100%",
  barSize,
  showGrid = false,
  gridType = "circle",
  showBackground = false,
  showRadiusAxis = false,
  centerText = { show: false },
}: IGRPRadialBarChartProps) {
  const chartHeight = getChartHeight(size, [], height)
  const chartWidth = getChartWidth(width)
  const locale = useIGRPLocale()
  const i18n = useIGRPi18n()
  const formatValue = React.useCallback(
    (value: number) => formatChartValue(value, valueFormatter, locale),
    [valueFormatter, locale]
  )
  const chartConfig = createChartConfig(bars)

  const calculateTotal = () => {
    if (!centerText.show || data.length === 0 || bars.length === 0) return 0

    if (centerText.value !== undefined) {
      return Number(centerText.value)
    }

    return data.reduce((sum, row) => sum + bars.reduce((rowSum, bar) => rowSum + Number(row[bar.dataKey] ?? 0), 0), 0)
  }

  const totalValue = calculateTotal()
  const formattedTotal = centerText.formatter ? centerText.formatter(totalValue) : formatValue(totalValue)

  // recharts 3: LabelList `formatter` receives the resolved label value (selected by the
  // LabelList `dataKey`), not the row payload. For "name" the dataKey is `nameKey`, so the
  // value is already the name; for "value"/"percent" the value is the metric.
  const formatLabelValue = (value: unknown, dataKey: string, type: "value" | "name" | "percent" = "value") => {
    switch (type) {
      case "name":
        return value == null ? "" : String(value)
      case "percent": {
        const total = data.reduce((sum, item) => sum + Number(item[dataKey] || 0), 0)
        if (total === 0) return "0%"
        return `${((Number(value || 0) / total) * 100).toFixed(0)}%`
      }
      case "value":
      default:
        return formatValue(Number(value || 0))
    }
  }

  const legendPayload = React.useMemo(() => {
    if (legendPosition === "none" || !bars.length || !data.length) return []

    if (bars.length === 1 && data.length > 1) {
      return data.map((entry, index) => ({
        value: entry[nameKey] || igrpFormatMessage(i18n.charts.itemFallback, { index: index + 1 }),
        type: "square" as LegendType,
        color: bars[0]?.color || `var(--chart-${(index % 8) + 1})`,
        payload: { ...entry, strokeDasharray: "" },
      }))
    }

    return bars.map((bar, index) => ({
      value: bar.name || bar.dataKey,
      type: "square" as LegendType,
      color: bar.color || `var(--chart-${(index % 8) + 1})`,
      payload: { dataKey: bar.dataKey, strokeDasharray: "" },
    }))
  }, [bars, data, nameKey, legendPosition, i18n])

  const enhancedData = React.useMemo(() => {
    return data.map((item, index) => ({
      ...item,
      _fill: bars[0]?.color || `var(--chart-${(index % 8) + 1})`,
    }))
  }, [data, bars])

  const tooltipContent = React.useCallback(
    (props: { active?: boolean; payload?: ReadonlyArray<RadialTooltipEntry> }) => {
      if (!props.active || !props.payload || !props.payload.length) return null
      return <RadialChartTooltipContent payload={props.payload} nameKey={nameKey} formatValue={formatValue} />
    },
    [nameKey, formatValue]
  )

  const centerLabelContent = React.useCallback(
    (props: { viewBox?: Record<string, unknown> }) =>
      props?.viewBox ? (
        <CenterLabelContent formattedTotal={formattedTotal} label={centerText.label} viewBox={props.viewBox} />
      ) : null,
    [formattedTotal, centerText.label]
  )

  const a11y = chartFigureA11y(useId(), title, description)

  return (
    <div
      className={cn("w-full overflow-hidden", className)}
      style={backgroundColor ? { backgroundColor } : undefined}
      {...a11y.figure}
    >
      <RadialChartHeader title={title} description={description} a11y={a11y} />

      <div className={cn("overflow-hidden")}>
        <div style={{ height: chartHeight, width: chartWidth }} className={cn("w-full overflow-hidden")}>
          <IGRPChartDataTable data={data} rowKey={nameKey} series={bars} />
          <ChartContainer className={cn("h-full w-full")} config={chartConfig}>
            <RadialBarChart
              accessibilityLayer
              data={enhancedData}
              startAngle={startAngle}
              endAngle={endAngle}
              innerRadius={innerRadius}
              outerRadius={outerRadius}
              barSize={barSize}
              margin={{
                top: 20,
                right: 20,
                bottom: 20,
                left: 20,
              }}
            >
              {showTooltip && <ChartTooltip cursor={false} content={tooltipContent} />}

              {showGrid && <PolarGrid gridType={gridType} stroke={gridColor} />}

              {showRadiusAxis && (
                <PolarRadiusAxis tick tickFormatter={formatValue} stroke={gridColor}>
                  {centerText.show && <Label content={centerLabelContent} />}
                </PolarRadiusAxis>
              )}

              {!showRadiusAxis && centerText.show && (
                <PolarRadiusAxis tick={false} tickLine={false} axisLine={false}>
                  <Label content={centerLabelContent} />
                </PolarRadiusAxis>
              )}

              {bars[0] && (
                <RadialBar
                  dataKey={bars[0].dataKey}
                  background={showBackground}
                  cornerRadius={bars[0].cornerRadius}
                  stackId={bars[0].stackId}
                  className={cn("stroke-transparent stroke-2")}
                  name={bars[0].name || bars[0].dataKey}
                >
                  {data.map((item, index) => {
                    const cellKey =
                      (item as Record<string, unknown>).id ??
                      (item as Record<string, unknown>)[nameKey] ??
                      `cell-${index}`
                    return <Cell key={String(cellKey)} fill={bars[0]?.color || `var(--chart-${(index % 8) + 1})`} />
                  })}

                  {bars[0].showLabels && (
                    <LabelList
                      dataKey={bars[0].labelType === "name" ? nameKey : bars[0].dataKey}
                      position={bars[0].labelPosition || "insideStart"}
                      className={cn("fill-background capitalize mix-blend-luminosity")}
                      fontSize={11}
                      style={bars[0].labelStyle}
                      formatter={(value: unknown) => formatLabelValue(value, bars[0]!.dataKey, bars[0]?.labelType)}
                    />
                  )}
                </RadialBar>
              )}

              {bars.slice(1).map((bar, secondaryIndex) => (
                <RadialBar
                  key={bar.dataKey}
                  dataKey={bar.dataKey}
                  name={bar.name || bar.dataKey}
                  fill={bar.color || `var(--chart-${((secondaryIndex + 1) % 8) + 1})`}
                  background={showBackground}
                  cornerRadius={bar.cornerRadius}
                  stackId={bar.stackId}
                  className={cn("stroke-transparent stroke-2")}
                >
                  {bar.showLabels && (
                    <LabelList
                      dataKey={bar.labelType === "name" ? nameKey : bar.dataKey}
                      position={bar.labelPosition || "insideStart"}
                      className={cn("fill-background capitalize mix-blend-luminosity")}
                      fontSize={11}
                      style={bar.labelStyle}
                      formatter={(value: unknown) => formatLabelValue(value, bar.dataKey, bar.labelType)}
                    />
                  )}
                </RadialBar>
              ))}

              {legendPosition !== "none" && (
                <Legend
                  verticalAlign={getLegendVerticalAlign(legendPosition)}
                  align={getLegendHorizontalAlign(legendPosition)}
                  layout={getLegendLayout(legendPosition)}
                  wrapperStyle={{ paddingTop: 10 }}
                  content={() => <ChartCustomLegend payload={legendPayload} />}
                />
              )}
            </RadialBarChart>
          </ChartContainer>
        </div>
      </div>

      <RadialChartFooter description={footer?.description} />
    </div>
  )
}

export default IGRPRadialBarChartInner
import { IGRPChartDataTable } from "../data-table-sr.js"
