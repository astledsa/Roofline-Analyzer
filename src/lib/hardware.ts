export type Precision = 'FP32' | 'FP16' | 'BF16' | 'INT8'

const BYTES_PER_PARAM: Record<Precision, number> = {
  FP32: 4,
  FP16: 2,
  BF16: 2,
  INT8: 1,
}

export class HardwareDevice {
  constructor(
    public readonly id: string,
    public readonly name: string,
    private readonly peakGflops: Partial<Record<Precision, number>>,
    public readonly memoryBandwidthGbps: number,
    public readonly vendor: string,
    public readonly notes?: string,
  ) {}

  getSupportedPrecisions(): Precision[] {
    return (Object.keys(this.peakGflops) as Precision[]).filter(
      (precision) => typeof this.peakGflops[precision] === 'number',
    )
  }

  getPeakPerformance(precision: Precision): number | null {
    const performance = this.peakGflops[precision]
    return typeof performance === 'number' ? performance : null
  }

  getBytesPerParameter(precision: Precision): number {
    return BYTES_PER_PARAM[precision]
  }
}

export class ModelConfig {
  constructor(
    public readonly parameterCount: number,
    public readonly floatingPointPrecision: Precision,
    public readonly trainingBatchSize: number,
    public readonly datasetSize: number,
    public readonly epochs: number,
  ) {}

  bytesPerParameter(): number {
    return BYTES_PER_PARAM[this.floatingPointPrecision]
  }
}
