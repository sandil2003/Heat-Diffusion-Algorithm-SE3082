import React from 'react'
import './OpenmpPage.css'
import HeatDiffusionVisualizer from '../components/HeatDiffusionVisualizer'
import ConceptOverview from '../components/ConceptOverview'
import CodeExplainer from '../components/CodeExplainer'
import PerformanceGraph from '../components/PerformanceGraph'

function OpenmpPage({ setView }) {
  return (
    <div className="openmp-page">
      <div className="back-nav">
        <button className="back-button" onClick={() => setView('home')}>
          ← Back to home
        </button>
      </div>

      <header className="page-header">
        <h1>OpenMP 2D Heat Diffusion Solver</h1>
        <p>
          Learn how OpenMP uses multi-core parallelization to solve mathematical physics models, splitting row iterations across multiple execution threads.
        </p>
      </header>

      {/* Grid: Visual Simulator & Concept Panel */}
      <div className="grid-two-col">
        <HeatDiffusionVisualizer />
        <ConceptOverview />
      </div>

      {/* Interactive Code Explainer */}
      <CodeExplainer />

      {/* Performance Graph Section */}
      <PerformanceGraph />
    </div>
  )
}

export default OpenmpPage
