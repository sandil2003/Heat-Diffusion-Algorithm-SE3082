import React from 'react'
import './MpiPage.css'
import MpiHeatDiffusionVisualizer from '../components/MpiHeatDiffusionVisualizer'
import MpiConceptOverview from '../components/MpiConceptOverview'
import MpiCodeExplainer from '../components/MpiCodeExplainer'
import MpiPerformanceGraph from '../components/MpiPerformanceGraph'

function MpiPage({ setView }) {
  return (
    <div className="mpi-page">
      <div className="back-nav">
        <button className="back-button" onClick={() => setView('home')}>
          ← Back to home
        </button>
      </div>

      <header className="page-header">
        <h1>MPI 2D Heat Diffusion Solver</h1>
        <p>
          Learn how Message Passing Interface parallelizes grid operations over distributed memory, using MPI_Sendrecv halo exchanges to synchronise boundary cell temperatures.
        </p>
      </header>

      {/* Grid: Visual Simulator & Concept Panel */}
      <div className="grid-two-col">
        <MpiHeatDiffusionVisualizer />
        <MpiConceptOverview />
      </div>

      {/* Interactive Code Explainer */}
      <MpiCodeExplainer />

      {/* Performance Graph Section */}
      <MpiPerformanceGraph />
    </div>
  )
}

export default MpiPage
