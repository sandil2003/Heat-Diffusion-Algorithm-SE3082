import React from 'react'

function ConceptOverview() {
  return (
    <div className="explainer-panel">
      <div className="concept-card">
        <h3>
          <span>Concept Overview</span>
          <span className="concept-tag">Dynamic Stencil</span>
        </h3>
        <p className="concept-desc">
          The <strong>2D Heat Equation</strong> describes how heat flows through a conductive surface over time.
          In this grid, the center cell begins as a continuous heat source (1000°C). Each tick, the solver:
        </p>
        <ol className="concept-desc" style={{ paddingLeft: '20px', margin: '12px 0' }}>
          <li style={{ marginBottom: '8px' }}>Reads the current temperature of a cell and its 4 adjacent neighbors.</li>
          <li style={{ marginBottom: '8px' }}>Computes the spatial heat flow delta using a discrete 5-point Laplacian stencil.</li>
          <li style={{ marginBottom: '8px' }}>Updates a separate temporary buffer array (<code>T_new</code>) to prevent data corruption.</li>
        </ol>
        <p className="concept-desc" style={{ marginTop: '15px' }}>
          <strong>How OpenMP helps:</strong> Without OpenMP, a single CPU core must compute all 256 cells sequentially. 
          With OpenMP loop division, rows are split dynamically among multiple CPU cores. For example, if you choose 4 threads, 
          different sections of the grid are processed simultaneously, cutting execution time significantly.
        </p>
      </div>
    </div>
  )
}

export default ConceptOverview
