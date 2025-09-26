import { HardwareDevice } from '../lib/hardware'

export const hardwareCatalog = [
  new HardwareDevice(
    'nvidia-h200',
    'NVIDIA H200',
    {
      FP32: 989_000,
      FP16: 1_979_000,
      BF16: 1_979_000,
      INT8: 3_958_000,
    },
    4_800,
    'NVIDIA',
    'HBM3e memory at 4.8 TB/s; Tensor Core throughput from SC23 datasheet.',
  ),
  new HardwareDevice(
    'google-tpu-v5e',
    'Google TPU v5e',
    {
      FP16: 420_000,
      BF16: 420_000,
      INT8: 840_000,
    },
    1_230,
    'Google',
    'Per-chip performance figures with HBM bandwidth of 1.23 TB/s.',
  ),
]

export function findHardware(id: string | undefined) {
  return hardwareCatalog.find((device) => device.id === id)
}
