# Roofline Analyzer

Static UI for exploring roofline performance characteristics of large-model training runs. Provide model, dataset, and accelerator inputs to diagnose whether the workload is compute or memory bound and get optimisation tips.

## Getting Started

- Install dependencies with `npm install`
- Run the development server via `npm run dev`
- Build for production with `npm run build`

## Key Capabilities

- Guided input form covering model parameters, dataset scale, precision, and hardware selection
- Per-device metadata store with pre-loaded specs for NVIDIA H200 and Google TPU v5e
- SVG roofline chart highlighting memory and compute ceilings plus the workload operating point
- Derived metrics: arithmetic intensity, total FLOPs, training time estimate, and performance bound classification
- Context-aware optimisation recommendations based on the detected bottleneck

## To-Do

- [x] Implement dual-page flow with form and analysis report
- [x] Visualise compute and memory ceilings on a log-scale roofline chart
- [ ] Persist scenarios for sharing via URL parameters or saved presets
- [ ] Broaden hardware catalog with additional accelerator families
- [ ] Add unit tests for calculation helpers and edge cases
