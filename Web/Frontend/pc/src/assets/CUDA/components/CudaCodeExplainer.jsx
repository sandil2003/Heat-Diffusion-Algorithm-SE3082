import React, { useState } from 'react'

function CudaCodeExplainer() {
  const [selectedCodeLine, setSelectedCodeLine] = useState(13) // Default to kernel launch

  const codeLines = [
    {
      lineNum: 1,
      code: "__global__ void heat_kernel(double* T, double* T_new, int n, double alpha) {",
      title: "CUDA Kernel Declaration",
      scope: "GPU Kernel",
      desc: "The '__global__' specifier tells the compiler that this function runs on the GPU (device) and is callable from the CPU (host)."
    },
    {
      lineNum: 2,
      code: "    int i = blockIdx.y * blockDim.y + threadIdx.y;",
      title: "Global Row Index",
      scope: "Thread Indexing",
      desc: "Calculates the global row index for the active thread. Maps the block's Y position and the thread's local Y position into grid-wide coordinates."
    },
    {
      lineNum: 3,
      code: "    int j = blockIdx.x * blockDim.x + threadIdx.x;",
      title: "Global Column Index",
      scope: "Thread Indexing",
      desc: "Calculates the global column index for the active thread, multiplying the block's X index by the block dimensions and adding the thread's local X index."
    },
    {
      lineNum: 4,
      code: "    if (i > 0 && i < n - 1 && j > 0 && j < n - 1) {",
      title: "Boundary Conditions Check",
      scope: "Stencil Safety",
      desc: "Ensures computation is only applied to internal grid cells, shielding boundary cells to avoid out-of-bounds memory accesses."
    },
    {
      lineNum: 5,
      code: "        T_new[i * n + j] = T[i * n + j] + alpha * (",
      title: "Stencil Computation Start",
      scope: "Finite Difference",
      desc: "Applies the discretized heat diffusion stencil using 1D index mapping (row * width + col) to access the flat 2D arrays on the GPU."
    },
    {
      lineNum: 6,
      code: "            T[(i + 1) * n + j] + T[(i - 1) * n + j] + T[i * n + (j + 1)] + T[i * n + (j - 1)] - 4.0 * T[i * n + j]",
      title: "5-Point Laplacian Calculation",
      scope: "Mathematics",
      desc: "Sums up the temperatures of adjacent orthogonal neighbors (South, North, East, West) and subtracts four times the center cell's temperature."
    },
    {
      lineNum: 7,
      code: "        );",
      title: "Kernel Ending",
      scope: "Syntax",
      desc: "Concludes the stencil computation block."
    },
    {
      lineNum: 8,
      code: "    double* d_T, * d_T_new;",
      title: "Device Pointers",
      scope: "GPU Memory Setup",
      desc: "Declares double-precision pointers that will store addresses of grid arrays allocated in GPU memory (VRAM)."
    },
    {
      lineNum: 9,
      code: "    cudaMalloc((void**)&d_T, size);",
      title: "Device Memory Allocation (T)",
      scope: "CUDA API",
      desc: "Allocates global memory on the GPU device for the active temperature grid."
    },
    {
      lineNum: 10,
      code: "    cudaMalloc((void**)&d_T_new, size);",
      title: "Device Memory Allocation (T_new)",
      scope: "CUDA API",
      desc: "Allocates global memory on the GPU device for the updated temperature grid (double buffering)."
    },
    {
      lineNum: 11,
      code: "    cudaMemcpy(d_T, h_T, size, cudaMemcpyHostToDevice);",
      title: "Host to Device Memory Copy",
      scope: "CUDA API",
      desc: "Copies the initial temperature values from the CPU's host memory (h_T) to the GPU's device memory (d_T)."
    },
    {
      lineNum: 12,
      code: "    dim3 block(BLOCK_SIZE, BLOCK_SIZE);",
      title: "Thread Block Dimensioning",
      scope: "Execution Configuration",
      desc: "Defines the dimensions of each thread block. For instance, BLOCK_SIZE = 32 creates blocks of 32x32 (1024) threads."
    },
    {
      lineNum: 13,
      code: "    dim3 grid(N / BLOCK_SIZE, N / BLOCK_SIZE);",
      title: "Grid Dimensioning",
      scope: "Execution Configuration",
      desc: "Defines the layout of thread blocks in the grid. If N = 1024 and BLOCK_SIZE = 32, the grid is composed of 32x32 blocks."
    },
    {
      lineNum: 14,
      code: "    heat_kernel<<<grid, block>>>(d_T, d_T_new, N, ALPHA);",
      title: "CUDA Kernel Launch",
      scope: "GPU Execution",
      desc: "Launches the 'heat_kernel' asynchronously on the GPU using the specified grid and block dimensions."
    },
    {
      lineNum: 15,
      code: "    cudaDeviceSynchronize();",
      title: "CPU-GPU Synchronization",
      scope: "Synchronization",
      desc: "Forces the CPU host to wait until all threads in the launched kernel have finished executing their computations."
    },
    {
      lineNum: 16,
      code: "    double* tmp = d_T; d_T = d_T_new; d_T_new = tmp;",
      title: "Pointer Swap",
      scope: "Double-Buffering",
      desc: "Swaps the device memory pointers d_T and d_T_new, making the computed grid the active grid for the next iteration without copying values."
    },
    {
      lineNum: 17,
      code: "    cudaFree(d_T);",
      title: "Device Memory Release",
      scope: "Cleanup",
      desc: "Releases the allocated memory on the GPU device back to the system to prevent memory leaks."
    }
  ]

  return (
    <div className="code-walkthrough-section">
      <h2>Interactive CUDA Code Explainer</h2>
      <p style={{ color: 'var(--text-secondary)', margin: '0 0 20px 0' }}>
        Click on any line of the CUDA C implementation to understand how memory allocation, copy directives, and kernel execution configs operate.
      </p>

      <div className="code-layout">
        {/* Code Viewer */}
        <div className="code-viewer">
          {codeLines.map((item) => (
            <span 
              key={item.lineNum}
              className={`code-line ${selectedCodeLine === item.lineNum ? 'active' : ''}`}
              onClick={() => setSelectedCodeLine(item.lineNum)}
            >
              {item.code}
            </span>
          ))}
        </div>

        {/* Explanation Output */}
        <div className="explanation-detail-card">
          <span className="meta-pill" style={{ backgroundColor: 'rgba(16, 185, 129, 0.08)', color: 'var(--color-cuda, #10b981)' }}>
            {codeLines[selectedCodeLine - 1].scope}
          </span>
          <h4>
            {codeLines[selectedCodeLine - 1].title}
          </h4>
          <p className="concept-desc" style={{ fontSize: '0.9rem' }}>
            {codeLines[selectedCodeLine - 1].desc}
          </p>
        </div>
      </div>
    </div>
  )
}

export default CudaCodeExplainer
