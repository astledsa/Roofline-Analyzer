## 1. Project Overview

The **Roofline Analyzer** is a static web application designed to provide performance analysis for training large models on specific hardware. The primary output is a **Roofline model chart**, which helps users understand whether their training process is limited by the hardware's computational power (**compute-bound**) or its memory bandwidth (**memory-bound**). The tool will also provide an estimated training time and suggest potential optimizations.

## 2. Core Features & User Workflow

The application will consist of two main pages: an **Input Form** and a **Generated Report**.

### 2.1. Input & Configuration Page

This page will feature a clean, user-friendly form to collect the necessary parameters.

**A. Model Details:**
* **Model Parameter Count:** The total number of parameters in the model (e.g., 70 billion for Llama 2 70B).
* **Floating-Point Precision:** A dropdown menu to select the precision used for training.
    * Options: `FP32` (32-bit), `FP16` (16-bit), `BF16` (16-bit), `INT8` (8-bit).
* **Training Batch Size:** The number of samples processed in one forward/backward pass.
* **Dataset Size:** Total number of tokens or items in the training dataset.
* **Number of Training Epochs:** How many times the entire dataset will be processed.

**B. Hardware Configuration:**
* **Hardware Accelerator:** A dropdown to select the target device.
    * Options: `NVIDIA H200`, `Google TPU v5e`.
* **Number of Devices:** An integer input for the quantity of GPUs/TPUs to be used.

**C. Action:**
* A "Generate Analysis" button that, upon clicking, processes the inputs and navigates the user to the report page.

### 2.2. Analysis Report Page

This page will display the results of the analysis in a clear and organized layout.

**A. Roofline Chart:**
* A visually detailed and interactive Roofline chart.
* **Y-axis:** Performance, measured in GFLOPs/s (GigaFLOPs per second).
* **X-axis:** Arithmetic Intensity, measured in FLOPs/byte.
* The chart must plot two key lines representing the hardware's limitations:
    1.  **Memory Bandwidth Ceiling (Slope):** The diagonal line representing the memory-bound region.
    2.  **Peak Performance Ceiling (Horizontal):** The flat line representing the compute-bound region.
* The chart must clearly plot the **model's operational point** on this graph, showing its calculated Arithmetic Intensity and Achieved Performance.

**B. Key Metrics & Diagnosis:**
* **Performance Bound:** A clear statement indicating whether the model's training is **Compute-Bound** or **Memory-Bound**.
* **Arithmetic Intensity:** The calculated value (in FLOPs/byte).
* **Estimated Training Time:** A time estimate (e.g., in hours or days) based on the provided inputs.
* **Total FLOPs Required:** The total floating-point operations needed for the entire training run.

**C. Actionable Recommendations:**
* A list of 2-3 specific optimization suggestions based on the analysis.
    * **If Memory-Bound:** Suggest techniques like gradient accumulation, model parallelism (e.g., Tensor Parallelism), or using a lower-precision optimizer.
    * **If Compute-Bound:** Suggest using mixed-precision training (if not already selected) or exploring more optimized kernels (e.g., FlashAttention).

---

## 3. Technical & Implementation Details

### 3.1. Tech Stack
* **Framework:** Vite + React (TypeScript)
* **Styling:** Tailwind CSS
* **UI Components:** **shadcn/ui**
* **Charting Library:** A robust library like **Chart.js**, **D3.js**, or **Recharts**.

### 3.2. Core Logic & Data Modeling
* **Hardware Abstraction:** Create a `HardwareDevice` class or interface. This structure should be flexible enough to accommodate future devices. It must store key specifications:
    * `peakFlops` (for different precisions like FP16, FP32).
    * `memoryBandwidth` (in GB/s).
* **Model Abstraction:** Create a `ModelConfig` class or interface to hold user-provided model details.
* **Calculations:**
    * **Arithmetic Intensity (AI):** A crucial calculation. For a standard Transformer forward/backward pass, AI can be approximated. A simplified approach is `AI ≈ (2 * Parameters) / (Bytes per Parameter)`. You'll need to account for activations and gradients for a more accurate model, but this is a good starting point for V1.0.
    * **Training Time Estimation:**
        * First, estimate the total FLOPs for the entire training job. A common rule of thumb is `Total FLOPs ≈ 6 * Parameters * Dataset Size`. *(Note: This is a simplification; a more precise formula is `(2 * Parameters * Dataset Size * Epochs)` for forward pass + `(4 * Parameters * Dataset Size * Epochs)` for backward pass).*
        * Then, `Estimated Time = Total FLOPs / (Device Peak FLOPs * Number of Devices * Utilization Factor)`, where `Utilization Factor` is a constant between 0.3-0.5 to account for real-world overhead.

### 3.3. Pre-recorded Data
* The application must contain a pre-populated data store (e.g., a JSON file or TS object) with the specifications for the supported hardware.
* **NVIDIA H200:** Use the official datasheet to get Peak FLOPS (for FP16/BF16 and FP8) and HBM3e Memory Bandwidth (4.8 TB/s).
* **Google TPU v5e:** Use the official documentation to get Peak Performance (for BF16 and INT8) and HBM Memory Bandwidth (1.23 TB/s per chip).

---

## 4. UI/UX Style Guide

* **Component Library:** Use `shadcn/ui` components for all UI elements (forms, buttons, cards, etc.).
* **Color Palette:** The primary brand color should be a shade of blue, used as the accent color for interactive elements.
* **Component Styling:** All components should have sharp corners. Set the global border-radius in `tailwind.config.js` to a low value (e.g., `0.25rem` or less). Avoid `rounded-full`.
* **Layout:** The form page should be centered and clean. The report page should be well-structured, with the chart as the hero element, followed by cards for key metrics and recommendations.

---

## 5. Key Resources

* **NVIDIA H200 Specs:** [H200 Datasheet](https://nvdam.widen.net/s/nb5zzzsjdf/hpc-datasheet-sc23-h200-datasheet-3002446)
* **Google TPU v5e Specs:** [TPU v5e Documentation](https://cloud.google.com/tpu/docs/v5e)
* **Roofline Model Paper (Canonical):** [Roofline: An Insightful Visual Performance Model](https://people.eecs.berkeley.edu/~kubitron/cs252/handouts/papers/RooflineVyNoYellow.pdf)
* **Roofline Model Blog (Practical):** [Understanding the Roofline Model](https://hackernoon.com/understanding-the-roofline-model)
**Tech Stack**

- Vite
- React-TS
- Tailwind

**Workflow**

- The landing page has a form, which allows the user to mention model details. The model details include:
    - Parameter count
    - Floating point precision
    - Architecture (optional, not in V1.0)
- The user will also get to choose which GPU device they want to use, and how many.
- The options are Nvidia's latest GPU and Google's latest TPU.
- Upon clicking analysis, a report must be generated.
- The report page must have a roofline chart, and general details below it. Details like:
    - Whether it is compute or communication bound
    - How long will it take to train such a model (estimate)
    - Possible optimizations

**Implementation details**

- Create classes to contain important meta data about GPU/TPUs and models, such that different models and devices can be expressed, depending on user preferences.
- The classes mentioned above must be general to model and GPU/TPU architectures as well, while also allowing for future architectures to be expressed.
- Make two different pages, the landing/form page and the report page.
- The chart must be as detailed as possible, hence ask the user to provide as much information as possible.
- The details or GPU specifications must be pre-recorded through the sources provided below.
- Write the code with flexibility in mind, but only express the implementation of two devices mentioned above.

**Style Guide**

- Use shadcn components wherever possible.
- Use form for the first page, and some good charting tool for the second.
- Make sure each shadcn has a bluish tint, and sharp corners (no rounded-full).

**Sources**

- Nvidia H200 specifications (https://nvdam.widen.net/s/nb5zzzsjdf/hpc-datasheet-sc23-h200-datasheet-3002446)
- Google TPUv6e specifications (https://cloud.google.com/tpu/docs/v6e)
- Roofline analysis paper (https://people.eecs.berkeley.edu/~kubitron/cs252/handouts/papers/RooflineVyNoYellow.pdf)
- Roofline analysis blog (https://hackernoon.com/understanding-the-roofline-model)
