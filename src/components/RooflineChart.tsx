import { useMemo } from 'react'
import type { AnalysisResult } from '../lib/analysis'
import type { HardwareDevice } from '../lib/hardware'
import { formatNumber } from '../lib/utils'

interface RooflineChartProps {
  analysis: AnalysisResult
  hardware: HardwareDevice
}

const CHART_WIDTH = 640
const CHART_HEIGHT = 360
const PADDING = 54

export function RooflineChart({ analysis, hardware }: RooflineChartProps) {
  const { xScale, yScale, ticks, bounds, intersection } = useMemo(() => {
    const peak = hardware.getPeakPerformance(analysis.precision) ?? Math.max(analysis.achievedPerformance, 1)

    const minAI = Math.max(analysis.arithmeticIntensity / 60, 0.0005)
    const maxAI = Math.max(analysis.arithmeticIntensity * 40, minAI * 250)

    const minPerf = Math.max(analysis.achievedPerformance / 30, 1)
    const maxPerf = Math.max(peak, analysis.memoryCeiling) * 1.4

    const aiRange = [Math.log10(minAI), Math.log10(maxAI)] as const
    const perfRange = [Math.log10(minPerf), Math.log10(maxPerf)] as const

    // Log-scale projection for both axes keeps the chart legible across model sizes.
    const projectX = (value: number) => {
      const safeValue = Math.max(value, minAI)
      const ratio = (Math.log10(safeValue) - aiRange[0]) / (aiRange[1] - aiRange[0])
      return PADDING + ratio * (CHART_WIDTH - PADDING * 2)
    }

    const projectY = (value: number) => {
      const safeValue = Math.max(value, minPerf)
      const ratio = (Math.log10(safeValue) - perfRange[0]) / (perfRange[1] - perfRange[0])
      return CHART_HEIGHT - PADDING - ratio * (CHART_HEIGHT - PADDING * 2)
    }

    const makeTicks = (startExp: number, endExp: number) => {
      const ticks: number[] = []
      for (let power = Math.ceil(startExp); power <= Math.floor(endExp); power++) {
        ticks.push(Math.pow(10, power))
      }
      return ticks
    }

    const intersectionAI = peak > 0 && hardware.memoryBandwidthGbps > 0 ? peak / hardware.memoryBandwidthGbps : null

    return {
      xScale: projectX,
      yScale: projectY,
      bounds: {
        minAI,
        maxAI,
        minPerf,
        maxPerf,
        peak,
      },
      intersection: intersectionAI,
      ticks: {
        x: makeTicks(aiRange[0], aiRange[1]),
        y: makeTicks(perfRange[0], perfRange[1]),
      },
    }
  }, [analysis, hardware])

  const memoryLine = useMemo(() => {
    const xStart = bounds.minAI
    const xEnd = bounds.maxAI
    const yStart = hardware.memoryBandwidthGbps * xStart
    const yEnd = hardware.memoryBandwidthGbps * xEnd

    return {
      x1: xScale(xStart),
      y1: yScale(yStart),
      x2: xScale(xEnd),
      y2: yScale(yEnd),
    }
  }, [bounds.minAI, bounds.maxAI, hardware, xScale, yScale])

  const computeLine = useMemo(() => {
    return {
      x1: xScale(bounds.minAI),
      x2: xScale(bounds.maxAI),
      y: yScale(bounds.peak),
    }
  }, [bounds.maxAI, bounds.minAI, bounds.peak, xScale, yScale])

  const aiPoint = xScale(analysis.arithmeticIntensity)
  const perfPoint = yScale(analysis.achievedPerformance)

  const intersectionPoint =
    intersection && intersection > 0
      ? {
          x: xScale(intersection),
          y: yScale(bounds.peak),
        }
      : null

  return (
    <svg
      width="100%"
      height="100%"
      viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
      role="img"
      aria-label="Roofline model chart"
      className="rounded-md border border-white/16 bg-gradient-to-br from-surface/45 via-surface/25 to-surface/55"
    >
      <defs>
        <linearGradient id="rooflineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="rgba(37, 99, 235, 0.4)" />
          <stop offset="100%" stopColor="rgba(96, 165, 250, 0.2)" />
        </linearGradient>
        <linearGradient id="regionGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(59, 130, 246, 0.18)" />
          <stop offset="100%" stopColor="rgba(59, 130, 246, 0.05)" />
        </linearGradient>
      </defs>

      {intersectionPoint && (
        <polygon
          points={`${xScale(bounds.minAI)},${yScale(hardware.memoryBandwidthGbps * bounds.minAI)} ${intersectionPoint.x},${intersectionPoint.y} ${xScale(bounds.maxAI)},${yScale(bounds.peak)} ${xScale(bounds.maxAI)},${yScale(bounds.minPerf)} ${xScale(bounds.minAI)},${yScale(bounds.minPerf)}`}
          fill="url(#regionGradient)"
        />
      )}

      {/* Axes */}
      <line
        x1={PADDING}
        y1={CHART_HEIGHT - PADDING}
        x2={CHART_WIDTH - PADDING}
        y2={CHART_HEIGHT - PADDING}
        stroke="rgba(248, 250, 252, 0.2)"
        strokeWidth={1.2}
      />
      <line
        x1={PADDING}
        y1={CHART_HEIGHT - PADDING}
        x2={PADDING}
        y2={PADDING}
        stroke="rgba(248, 250, 252, 0.2)"
        strokeWidth={1.2}
      />

      {/* Gridlines and ticks */}
      {ticks.x.map((tick) => {
        const x = xScale(tick)
        return (
          <g key={`x-${tick}`}>
            <line x1={x} y1={CHART_HEIGHT - PADDING} x2={x} y2={PADDING} stroke="rgba(248, 250, 252, 0.08)" />
            <text x={x} y={CHART_HEIGHT - PADDING + 20} textAnchor="middle" fontSize={11} fill="rgba(203, 213, 225, 0.9)">
              {formatNumber(tick, { maximumFractionDigits: 1 })}
            </text>
          </g>
        )
      })}

      {ticks.y.map((tick) => {
        const y = yScale(tick)
        return (
          <g key={`y-${tick}`}>
            <line x1={PADDING} y1={y} x2={CHART_WIDTH - PADDING} y2={y} stroke="rgba(248, 250, 252, 0.08)" />
            <text x={PADDING - 16} y={y + 4} textAnchor="end" fontSize={11} fill="rgba(203, 213, 225, 0.9)">
              {formatNumber(tick, { maximumFractionDigits: 1 })}
            </text>
          </g>
        )
      })}

      {/* Crosshair guides for the workload point */}
      <line
        x1={aiPoint}
        y1={perfPoint}
        x2={aiPoint}
        y2={CHART_HEIGHT - PADDING}
        stroke="rgba(148, 163, 184, 0.3)"
        strokeDasharray="4 4"
      />
      <line
        x1={PADDING}
        y1={perfPoint}
        x2={aiPoint}
        y2={perfPoint}
        stroke="rgba(148, 163, 184, 0.3)"
        strokeDasharray="4 4"
      />

      {/* Memory bandwidth ceiling */}
      <line
        x1={memoryLine.x1}
        y1={memoryLine.y1}
        x2={memoryLine.x2}
        y2={memoryLine.y2}
        stroke="url(#rooflineGradient)"
        strokeWidth={3}
      />
      <text
        x={memoryLine.x1 + 10}
        y={memoryLine.y1 - 12}
        textAnchor="start"
        fontSize={12}
        fill="rgba(96, 165, 250, 0.9)"
      >
        Memory Bandwidth
      </text>

      {/* Compute ceiling */}
      <line
        x1={computeLine.x1}
        y1={computeLine.y}
        x2={computeLine.x2}
        y2={computeLine.y}
        stroke="rgba(14, 165, 233, 0.6)"
        strokeWidth={3}
        strokeDasharray="6 4"
      />
      <text
        x={computeLine.x1 + 12}
        y={computeLine.y - 14}
        textAnchor="start"
        fontSize={12}
        fill="rgba(14, 165, 233, 0.9)"
      >
        Peak Compute
      </text>

      {intersectionPoint && (
        <g>
          <line
            x1={intersectionPoint.x}
            y1={CHART_HEIGHT - PADDING}
            x2={intersectionPoint.x}
            y2={intersectionPoint.y}
            stroke="rgba(148, 163, 184, 0.24)"
            strokeDasharray="3 6"
          />
          <circle cx={intersectionPoint.x} cy={intersectionPoint.y} r={4} fill="rgba(125, 211, 252, 0.2)" stroke="rgba(125, 211, 252, 0.6)" />
          <text x={intersectionPoint.x + 8} y={intersectionPoint.y + 14} fontSize={11} fill="rgba(148, 163, 184, 0.85)">
            Balance Point
          </text>
        </g>
      )}

      {/* Model operating point */}
      <circle cx={aiPoint} cy={perfPoint} r={6} fill="rgba(248, 250, 252, 0.95)" stroke="rgba(37, 99, 235, 0.9)" strokeWidth={2} />
      <text x={aiPoint + 12} y={perfPoint - 12} fontSize={12} fill="rgba(248, 250, 252, 0.9)">
        Model
      </text>

      {/* Axis labels */}
      <text
        x={CHART_WIDTH / 2}
        y={CHART_HEIGHT - 12}
        textAnchor="middle"
        fontSize={12}
        fill="rgba(203, 213, 225, 0.9)"
      >
        Arithmetic Intensity (FLOPs / byte)
      </text>
      <text
        x={16}
        y={PADDING - 12}
        textAnchor="start"
        fontSize={12}
        fill="rgba(203, 213, 225, 0.9)"
      >
        Performance (GFLOPs / s)
      </text>
    </svg>
  )
}
