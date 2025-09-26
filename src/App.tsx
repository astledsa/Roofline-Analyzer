import { useMemo, useState } from 'react'
import { RooflineChart } from './components/RooflineChart'
import { Badge } from './components/ui/badge'
import { Button } from './components/ui/button'
import { Card } from './components/ui/card'
import { Input } from './components/ui/input'
import { Label } from './components/ui/label'
import { Select } from './components/ui/select'
import { hardwareCatalog, findHardware } from './data/hardware'
import { runAnalysis, type AnalysisResult } from './lib/analysis'
import { HardwareDevice, ModelConfig, type Precision } from './lib/hardware'
import { formatDuration, formatNumber, formatScientific, parseNumericInput } from './lib/utils'

type ViewState = 'form' | 'report'

type FormState = {
  parameterCount: string
  precision: Precision
  batchSize: string
  datasetSize: string
  epochs: string
  hardwareId: string
  deviceCount: string
  utilization: string
}

const defaultHardware = hardwareCatalog[0]

const defaultFormState: FormState = {
  parameterCount: '70000000000',
  precision: defaultHardware.getSupportedPrecisions()[0] ?? 'FP16',
  batchSize: '2048',
  datasetSize: '1000000000000',
  epochs: '1',
  hardwareId: defaultHardware.id,
  deviceCount: '8',
  utilization: '0.4',
}

function App() {
  const [formState, setFormState] = useState<FormState>(defaultFormState)
  const [view, setView] = useState<ViewState>('form')
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null)
  const [selectedHardware, setSelectedHardware] = useState<HardwareDevice>(defaultHardware)
  const [modelConfig, setModelConfig] = useState<ModelConfig | null>(null)
  const [error, setError] = useState<string | null>(null)

  const supportedPrecisions = selectedHardware.getSupportedPrecisions()

  const updateForm = (patch: Partial<FormState>) => {
    setFormState((prev) => ({ ...prev, ...patch }))
  }

  const handleHardwareChange = (hardwareId: string) => {
    const hardware = findHardware(hardwareId)
    if (!hardware) return

    setSelectedHardware(hardware)
    if (!hardware.getSupportedPrecisions().includes(formState.precision)) {
      const nextPrecision = hardware.getSupportedPrecisions()[0]
      if (nextPrecision) {
        updateForm({ precision: nextPrecision })
      }
    }
    updateForm({ hardwareId })
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)

    const parameterCount = parseNumericInput(formState.parameterCount)
    const batchSize = parseNumericInput(formState.batchSize)
    const datasetSize = parseNumericInput(formState.datasetSize)
    const epochs = parseNumericInput(formState.epochs)
    const deviceCount = parseNumericInput(formState.deviceCount)
    const utilization = parseNumericInput(formState.utilization)

    if (!selectedHardware) {
      setError('Select a hardware accelerator to continue.')
      return
    }

    const validations: Array<[boolean, string]> = [
      [Number.isFinite(parameterCount) && parameterCount > 0, 'Parameter count must be a positive number.'],
      [Number.isFinite(batchSize) && batchSize > 0, 'Training batch size must be a positive number.'],
      [Number.isFinite(datasetSize) && datasetSize > 0, 'Dataset size must be a positive number.'],
      [Number.isFinite(epochs) && epochs > 0, 'Number of epochs must be a positive number.'],
      [Number.isFinite(deviceCount) && deviceCount >= 1, 'Number of devices must be at least 1.'],
    ]

    for (const [condition, message] of validations) {
      if (!condition) {
        setError(message)
        return
      }
    }

    const precision = formState.precision
    const peak = selectedHardware.getPeakPerformance(precision)
    if (!peak) {
      setError(`${selectedHardware.name} does not expose peak performance data for ${precision}.`)
      return
    }

    const config = new ModelConfig(parameterCount, precision, batchSize, datasetSize, epochs)
    const analysisResult = runAnalysis(config, selectedHardware, deviceCount, utilization)

    setModelConfig(config)
    setAnalysis(analysisResult)
    setView('report')
  }

  const recommendations = useMemo(() => {
    if (!analysis) return []

    if (analysis.bound === 'memory-bound') {
      return [
        'Experiment with gradient accumulation to effectively increase arithmetic intensity.',
        'Profile activation checkpointing or tensor parallelism to improve memory reuse.',
        'Consider lower-precision optimizers or quantization-aware training to reduce memory traffic.',
      ]
    }

    return [
      'Adopt mixed-precision kernels or FlashAttention to utilize tensor cores more efficiently.',
      'Inspect input pipelines and compiler fusions to reduce idle cycles across devices.',
      'Benchmark with kernel autotuning (e.g., XLA, Triton) for your dominant operators.',
    ]
  }, [analysis])

  const resetToForm = () => {
    setView('form')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-surface to-background text-foreground">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-12">
        <header className="flex flex-col gap-2">
          <Badge className="self-start" variant="outline">
            Roofline Analyzer
          </Badge>
          <h1 className="text-3xl font-semibold text-foreground">Performance Explorer for Large-Scale Training</h1>
          <p className="max-w-3xl text-sm text-foreground/70">
            Estimate where your workload lands on the roofline, diagnose whether you are compute or memory bound, and grab actionable guidance to improve utilization across accelerators.
          </p>
        </header>

        {view === 'form' && (
          <section className="grid grid-cols-1 gap-6 rounded-xl border border-white/15 bg-surface/70 p-8 backdrop-blur">
            <form className="grid grid-cols-1 gap-6 md:grid-cols-2" onSubmit={handleSubmit}>
              <div className="md:col-span-1">
                <Label htmlFor="hardware">Hardware Accelerator</Label>
                <Select
                  id="hardware"
                  value={formState.hardwareId}
                  onChange={(event) => handleHardwareChange(event.target.value)}
                >
                  {hardwareCatalog.map((hardware) => (
                    <option key={hardware.id} value={hardware.id}>
                      {hardware.name}
                    </option>
                  ))}
                </Select>
                <p className="mt-2 text-xs text-muted-foreground">Includes memory bandwidth and peak FLOPs from vendor datasheets.</p>
              </div>

              <div className="md:col-span-1">
                <Label htmlFor="precision">Floating-Point Precision</Label>
                <Select
                  id="precision"
                  value={formState.precision}
                  onChange={(event) => updateForm({ precision: event.target.value as Precision })}
                >
                  {(['FP32', 'FP16', 'BF16', 'INT8'] satisfies Precision[]).map((precision) => (
                    <option key={precision} value={precision} disabled={!supportedPrecisions.includes(precision)}>
                      {precision}
                      {!supportedPrecisions.includes(precision) ? ' (unsupported)' : ''}
                    </option>
                  ))}
                </Select>
                <p className="mt-2 text-xs text-muted-foreground">
                  Only supported modes for the selected accelerator will be considered during analysis.
                </p>
              </div>

              <div>
                <Label htmlFor="parameterCount">Model Parameter Count</Label>
                <Input
                  id="parameterCount"
                  inputMode="numeric"
                  value={formState.parameterCount}
                  onChange={(event) => updateForm({ parameterCount: event.target.value })}
                  placeholder="70000000000"
                />
                <p className="mt-2 text-xs text-muted-foreground">Total learnable parameters (e.g., 70000000000 for a 70B parameter model).</p>
              </div>

              <div>
                <Label htmlFor="batchSize">Training Batch Size</Label>
                <Input
                  id="batchSize"
                  inputMode="numeric"
                  value={formState.batchSize}
                  onChange={(event) => updateForm({ batchSize: event.target.value })}
                  placeholder="2048"
                />
                <p className="mt-2 text-xs text-muted-foreground">Samples processed per optimizer step (micro-batch or effective batch size).</p>
              </div>

              <div>
                <Label htmlFor="datasetSize">Dataset Size (tokens/items)</Label>
                <Input
                  id="datasetSize"
                  inputMode="numeric"
                  value={formState.datasetSize}
                  onChange={(event) => updateForm({ datasetSize: event.target.value })}
                  placeholder="1000000000000"
                />
                <p className="mt-2 text-xs text-muted-foreground">Total tokens or items you plan to train on.</p>
              </div>

              <div>
                <Label htmlFor="epochs">Number of Training Epochs</Label>
                <Input
                  id="epochs"
                  inputMode="numeric"
                  value={formState.epochs}
                  onChange={(event) => updateForm({ epochs: event.target.value })}
                  placeholder="1"
                />
              </div>

              <div>
                <Label htmlFor="deviceCount">Number of Devices</Label>
                <Input
                  id="deviceCount"
                  inputMode="numeric"
                  value={formState.deviceCount}
                  onChange={(event) => updateForm({ deviceCount: event.target.value })}
                  placeholder="8"
                />
              </div>

              <div>
                <Label htmlFor="utilization">Utilization Factor</Label>
                <Input
                  id="utilization"
                  inputMode="decimal"
                  value={formState.utilization}
                  onChange={(event) => updateForm({ utilization: event.target.value })}
                  placeholder="0.4"
                  step="0.05"
                  min="0"
                  max="1"
                />
                <p className="mt-2 text-xs text-muted-foreground">Accounts for input pipeline, communication overhead, and other inefficiencies (0-1).</p>
              </div>

              <div className="md:col-span-2 flex flex-col gap-3">
                {error && <p className="rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">{error}</p>}
                <Button type="submit" className="w-full md:w-auto">
                  Generate Analysis
                </Button>
              </div>
            </form>
          </section>
        )}

        {view === 'report' && analysis && modelConfig && (
          <section className="flex flex-col gap-8">
            <div className="flex flex-col gap-4 rounded-xl border border-white/15 bg-surface/70 p-6 shadow-lg backdrop-blur">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-semibold text-foreground">Analysis Report</h2>
                  <p className="text-sm text-foreground/70">
                    {selectedHardware.name} · {analysis.precision} · {formatNumber(parseNumericInput(formState.deviceCount), { maximumFractionDigits: 0 })} devices · Utilization {Math.round(analysis.utilization * 100)}%
                  </p>
                </div>
                <Badge className={analysis.bound === 'memory-bound' ? 'bg-amber-500/20 text-amber-200 border-white/25' : 'bg-emerald-500/20 text-emerald-100 border-white/25'}>
                  {analysis.bound === 'memory-bound' ? 'Memory-Bound' : 'Compute-Bound'}
                </Badge>
              </div>

              <div className="w-full overflow-hidden rounded-md border border-white/14">
                <div className="aspect-[16/9]">
                  <RooflineChart analysis={analysis} hardware={selectedHardware} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              <Card>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Arithmetic Intensity</p>
                <p className="mt-2 text-lg font-semibold text-foreground">{formatScientific(analysis.arithmeticIntensity)} FLOPs/byte</p>
              </Card>
              <Card>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Achieved Performance</p>
                <p className="mt-2 text-lg font-semibold text-foreground">{formatScientific(analysis.achievedPerformance)} GFLOPs/s</p>
                <p className="text-xs text-muted-foreground">Peak compute: {formatScientific(analysis.peakPerformance)} GFLOPs/s</p>
              </Card>
              <Card>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Training Time Estimate</p>
                <p className="mt-2 text-lg font-semibold text-foreground">{formatDuration(analysis.estimatedTimeSeconds)}</p>
                <p className="text-xs text-muted-foreground">Total FLOPs: {formatScientific(analysis.totalFlops)}</p>
              </Card>
              <Card>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Memory Ceiling</p>
                <p className="mt-2 text-lg font-semibold text-foreground">{formatScientific(analysis.memoryCeiling)} GFLOPs/s</p>
                <p className="text-xs text-muted-foreground">Bandwidth: {formatNumber(selectedHardware.memoryBandwidthGbps)} GB/s</p>
              </Card>
              <Card>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Per-Epoch Compute</p>
                <p className="mt-2 text-lg font-semibold text-foreground">{formatScientific(analysis.totalFlopsPerEpoch)} FLOPs</p>
                <p className="text-xs text-muted-foreground">Across {formatNumber(modelConfig.epochs)} epochs</p>
              </Card>
              <Card>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Batch Size</p>
                <p className="mt-2 text-lg font-semibold text-foreground">{formatNumber(modelConfig.trainingBatchSize)}</p>
                <p className="text-xs text-muted-foreground">User-specified effective batch</p>
              </Card>
            </div>

            <Card className="bg-surface/60">
              <h3 className="text-lg font-semibold text-foreground">Actionable Recommendations</h3>
              <p className="mt-1 text-sm text-muted-foreground">Tailored next steps based on your bottleneck classification.</p>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-foreground/80">
                {recommendations.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Card>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <Button variant="ghost" onClick={resetToForm}>
                Edit inputs
              </Button>
              <div className="text-xs text-muted-foreground">
                Sources: NVIDIA H200 Datasheet · Google TPU v5e Technical Docs · Roofline Model primer
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  )
}

export default App
