import React from 'react'

function CudaConceptOverview() {
  return (
    <div className="explainer-panel">
      <div className="concept-card">
        <h3>
          <span>CUDA Concept Overview</span>
          <span className="concept-tag">GPU Acceleration</span>
        </h3>
        <p className="concept-desc">
          Unlike OpenMP (CPU threads sharing memory) or MPI (distributed CPU network communication), <strong>CUDA (Compute Unified Device Architecture)</strong> offloads computing tasks to NVIDIA GPUs containing thousands of small, efficient execution cores.
        </p>
        <p className="concept-desc" style={{ marginTop: '10px' }}>
          <strong>Key Principles:</strong>
        </p>
        <ul className="concept-desc" style={{ paddingLeft: '20px', margin: '8px 0' }}>
          <li style={{ marginBottom: '8px' }}><strong>Grids, Blocks, and Threads:</strong> Thread execution is organized hierarchically. A <em>Grid</em> represents the whole domain, subdivided into 2D/3D <em>Thread Blocks</em>, which contain individual <em>Threads</em> executing the kernel in parallel.</li>
          <li style={{ marginBottom: '8px' }}><strong>Device Memory Management:</strong> Before running computations, data must be copied from Host RAM (CPU) to Device Global Memory (GPU VRAM) using <code>cudaMemcpy</code>.</li>
          <li style={{ marginBottom: '8px' }}><strong>Double-Buffering (Pointer Swap):</strong> Similar to serial and CPU implementations, we compute results into a secondary array <code>d_T_new</code> and perform a fast pointer swap to avoid read-write race conditions.</li>
        </ul>
        <p className="concept-desc" style={{ marginTop: '10px' }}>
          By allocating block sizes like $8\times 8$, $16\times 16$, or $32\times 32$ threads, we match the physical GPU architecture (Warp size of 32 threads) to maximize hardware occupancy and cache efficiency.
        </p>
      </div>
    </div>
  )
}

export default CudaConceptOverview
