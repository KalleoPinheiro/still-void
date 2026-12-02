import * as React from "react"
import { cn } from "../../lib/utils"

/**
 * SVG chart primitives — visual geometry only, reading the system's own
 * tokens for grid/axis color and taking series color as a prop (the three
 * series tokens, `var(--sv-accent-ink)` / `var(--sv-info-ink)` /
 * `var(--sv-warning-ink)`, are the system's contract; which series maps to
 * which token is the consumer's call, same as it is today).
 *
 * Deliberately NOT a charting engine: every geometry prop here (`points`,
 * `positions`, `ticks`, `bars`) is already in pixel space. Mapping a domain
 * value (a clinical score, a percentage) to that space is application logic,
 * not a design-system concern — see design.md's Assumptions table.
 */

export interface ChartContainerProps {
  width: number
  height: number
  /** The chart's accessible name. Omit only when an adjacent visible caption already names it. */
  "aria-label"?: string
  className?: string
  children?: React.ReactNode
}

const ChartContainer = React.forwardRef<SVGSVGElement, ChartContainerProps>(
  ({ width, height, className, children, ...props }, ref) => (
    <svg
      ref={ref}
      role="img"
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      className={cn("sv-chart", className)}
      {...props}
    >
      {children}
    </svg>
  ),
)
ChartContainer.displayName = "ChartContainer"

export interface ChartGridProps {
  orientation: "horizontal" | "vertical"
  /** Position, along the axis perpendicular to the line's own direction, of each grid line. */
  positions: number[]
  /** Line length — the far edge each horizontal line reaches on x, or each vertical line reaches on y. */
  width: number
  className?: string
}

const ChartGrid = ({ orientation, positions, width, className }: ChartGridProps) => (
  <>
    {positions.map((position) =>
      orientation === "horizontal" ? (
        <line
          key={position}
          x1={0}
          y1={position}
          x2={width}
          y2={position}
          className={cn("sv-chart__grid-line", className)}
        />
      ) : (
        <line
          key={position}
          x1={position}
          y1={0}
          x2={position}
          y2={width}
          className={cn("sv-chart__grid-line", className)}
        />
      ),
    )}
  </>
)
ChartGrid.displayName = "ChartGrid"

export interface ChartTick {
  position: number
  label: string
}

export interface ChartAxisProps {
  orientation: "bottom" | "left"
  ticks: ChartTick[]
  /** Baseline length — how far along its own axis the line runs. */
  length: number
  className?: string
}

const ChartAxis = ({ orientation, ticks, length, className }: ChartAxisProps) => (
  <>
    {orientation === "bottom" ? (
      <line x1={0} y1={0} x2={length} y2={0} className={cn("sv-chart__axis", className)} />
    ) : (
      <line x1={0} y1={0} x2={0} y2={length} className={cn("sv-chart__axis", className)} />
    )}
    {ticks.map((tick) =>
      orientation === "bottom" ? (
        <text
          key={tick.position}
          x={tick.position}
          y={16}
          textAnchor="middle"
          className="sv-chart__axis-label"
        >
          {tick.label}
        </text>
      ) : (
        <text
          key={tick.position}
          x={-8}
          y={tick.position}
          textAnchor="end"
          dominantBaseline="middle"
          className="sv-chart__axis-label"
        >
          {tick.label}
        </text>
      ),
    )}
  </>
)
ChartAxis.displayName = "ChartAxis"

export interface ChartPoint {
  x: number
  y: number
}

export interface ChartLineProps {
  points: ChartPoint[]
  /** A `var(--sv-*-ink)` series token, or any valid CSS color. */
  color: string
  className?: string
  /** Line width in px. Defaults to 2. */
  strokeWidth?: number
  /**
   * Dash pattern, so a series can be told apart without relying on color
   * (WCAG 1.4.1): `"dashed"` (6 4), `"dotted"` (1 4), or any SVG
   * `stroke-dasharray` value. Solid when omitted.
   */
  dash?: "dashed" | "dotted" | (string & {})
  /** Draw a point marker on every point. `true` uses a 3px radius; pass a number for another radius. */
  markers?: boolean | number
  /** Series name: rendered as an SVG `<title>` on the series group, for pointer hover and assistive tech. */
  label?: string
}

const DASH_PRESETS: Record<string, string> = { dashed: "6 4", dotted: "1 4" }

const ChartLine = ({
  points,
  color,
  className,
  strokeWidth = 2,
  dash,
  markers = false,
  label,
}: ChartLineProps) => {
  const line = (
    <polyline
      points={points.map(({ x, y }) => `${x},${y}`).join(" ")}
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeDasharray={dash === undefined ? undefined : (DASH_PRESETS[dash] ?? dash)}
      className={cn("sv-chart__line", className)}
    />
  )
  // Without markers or a label the output is the bare <polyline> it always
  // was — consumers styling `polyline.sv-chart__line` see no new wrapper.
  if (markers === false && label === undefined) return line
  const radius = typeof markers === "number" ? markers : 3
  return (
    <g className="sv-chart__series">
      {label !== undefined ? <title>{label}</title> : null}
      {line}
      {markers !== false
        ? points.map(({ x, y }) => (
            <circle key={`${x},${y}`} cx={x} cy={y} r={radius} fill={color} className="sv-chart__marker" />
          ))
        : null}
    </g>
  )
}
ChartLine.displayName = "ChartLine"

export interface ChartBarDatum {
  x: number
  y: number
  width: number
  height: number
}

export interface ChartBarProps {
  bars: ChartBarDatum[]
  /** A `var(--sv-*-ink)` series token, or any valid CSS color. */
  color: string
  className?: string
}

const ChartBar = ({ bars, color, className }: ChartBarProps) => (
  <>
    {bars.map((bar) => (
      <rect
        key={`${bar.x},${bar.y}`}
        x={bar.x}
        y={bar.y}
        width={bar.width}
        height={bar.height}
        fill={color}
        className={cn("sv-chart__bar", className)}
      />
    ))}
  </>
)
ChartBar.displayName = "ChartBar"

export interface ChartLegendItem {
  label: React.ReactNode
  /** Same color passed to the series' `ChartLine`/`ChartBar`. */
  color: string
  /** Swatch shape: a line (default) or a filled block for bar series. */
  kind?: "line" | "bar"
  /** Draw the line swatch dashed, matching a `ChartLine dash`. */
  dashed?: boolean
}

export interface ChartLegendProps extends Omit<React.HTMLAttributes<HTMLUListElement>, "children"> {
  items: ChartLegendItem[]
}

/**
 * Series legend, rendered as an HTML list beside the `<svg>` (not inside it):
 * it wraps, uses the body font and reads as a list to assistive tech. The
 * swatch is decorative; the label carries the meaning.
 */
const ChartLegend = ({ items, className, ...props }: ChartLegendProps) => (
  <ul className={cn("sv-chart-legend", className)} {...props}>
    {items.map((item, index) => (
      <li key={index} className="sv-chart-legend__item">
        <span
          aria-hidden="true"
          className={cn(
            "sv-chart-legend__swatch",
            item.kind === "bar" && "sv-chart-legend__swatch--bar",
            item.dashed && "sv-chart-legend__swatch--dashed",
          )}
          style={{ "--sv-series-color": item.color } as React.CSSProperties}
        />
        {item.label}
      </li>
    ))}
  </ul>
)
ChartLegend.displayName = "ChartLegend"

export { ChartContainer, ChartGrid, ChartAxis, ChartLine, ChartBar, ChartLegend }
