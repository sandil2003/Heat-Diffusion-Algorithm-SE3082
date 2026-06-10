import React from 'react'
import './CudaPage.css'
import CudaHeatDiffusionVisualizer from '../components/CudaHeatDiffusionVisualizer'
import CudaConceptOverview from '../components/CudaConceptOverview'
import CudaGridBlockWarpVisualizer from '../components/CudaGridBlockWarpVisualizer'
import CudaCodeExplainer from '../components/CudaCodeExplainer'
import CudaPerformanceGraph from '../components/CudaPerformanceGraph'

function CudaPage({ setView }) {
  return (
    <div className="cuda-page">
      <div className="back-nav">
        <button className="back-button" onClick={() => setView('home')}>
          ← Back to home
        </button>
      </div>

      <header className="page-header">
        <h1>CUDA 2D Heat Diffusion Solver</h1>
        <p>
          Explore how CUDA leverages GPU computing threads organized in 2D blocks to solve the 2D heat equation, scaling calculations across thousands of cores.
        </p>
      </header>

      {/* Grid: Visual Simulator & Concept Panel */}
      <div className="grid-two-col">
        <CudaHeatDiffusionVisualizer />
        <CudaConceptOverview />
      </div>

      {/* Interactive Grid, Block, Warp Visualizer */}
      <CudaGridBlockWarpVisualizer />

      {/* Interactive Code Explainer */}
      <CudaCodeExplainer />

      {/* Performance Graph Section */}
      <CudaPerformanceGraph />
    </div>
  )
}

export default CudaPage
