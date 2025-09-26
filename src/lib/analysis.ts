import { HardwareDevice, ModelConfig } from './hardware'
import type { Precision } from './hardware'

export type PerformanceBound = 'compute-bound' | 'memory-bound'

export interface AnalysisResult {
  arithmeticIntensity: number
  totalFlops: number
  totalFlopsPerEpoch: number
  estimatedTimeSeconds: number
  bound: PerformanceBound
  peakPerformance: number
  memoryCeiling: number
  achievedPerformance: number
  utilization: number
  precision: Precision
}

const DEFAULT_UTILIZATION = 0.4

export function runAnalysis(
  model: ModelConfig,
  hardware: HardwareDevice,
  deviceCount: number,
  utilizationInput?: number,
): AnalysisResult {
  const utilization = clamp(utilizationInput ?? DEFAULT_UTILIZATION, 0.05, 1)
  const bytesPerParam = model.bytesPerParameter()

  // Normalise parameter count to billions before applying the simplified AI formula to keep values interpretable.
  const normalisedParams = model.parameterCount / 1e9
  const arithmeticIntensity = (2 * normalisedParams) / bytesPerParam

  const totalFlopsPerEpoch = 6 * model.parameterCount * model.datasetSize
  const totalFlops = totalFlopsPerEpoch * model.epochs

  const peakPerformance = hardware.getPeakPerformance(model.floatingPointPrecision) ?? 0
  const memoryCeiling = hardware.memoryBandwidthGbps * arithmeticIntensity

  const achievedPerformance = Math.min(peakPerformance, memoryCeiling) * utilization
  const bound: PerformanceBound = peakPerformance <= memoryCeiling ? 'compute-bound' : 'memory-bound'

  const peakFlopsPerSecond = peakPerformance * 1e9 * deviceCount * utilization
  const estimatedTimeSeconds = peakFlopsPerSecond > 0 ? totalFlops / peakFlopsPerSecond : Number.POSITIVE_INFINITY

  return {
    arithmeticIntensity,
    totalFlops,
    totalFlopsPerEpoch,
    estimatedTimeSeconds,
    bound,
    peakPerformance,
    memoryCeiling,
    achievedPerformance,
    utilization,
    precision: model.floatingPointPrecision,
  }
}

function clamp(value: number, min: number, max: number): number {
  if (Number.isNaN(value)) return min
  return Math.min(Math.max(value, min), max)
}
