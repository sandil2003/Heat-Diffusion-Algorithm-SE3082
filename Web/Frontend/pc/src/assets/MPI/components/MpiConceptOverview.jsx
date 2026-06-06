import React from 'react'

function MpiConceptOverview() {
  return (
    <div className="explainer-panel">
      <div className="concept-card">
        <h3>
          <span>MPI Concept Overview</span>
          <span className="concept-tag">Message Passing</span>
        </h3>
        <p className="concept-desc">
          Unlike OpenMP which targets multi-core systems sharing a single memory pool, the <strong>Message Passing Interface (MPI)</strong> is designed for distributed memory architectures (clusters of servers).
        </p>
        <p className="concept-desc" style={{ marginTop: '10px' }}>
          <strong>Key Principles:</strong>
        </p>
        <ul className="concept-desc" style={{ paddingLeft: '20px', margin: '8px 0' }}>
          <li style={{ marginBottom: '8px' }}><strong>Shared Nothing:</strong> Each process runs in its own private memory space. They cannot read or write to other processes' arrays directly.</li>
          <li style={{ marginBottom: '8px' }}><strong>Domain Decomposition:</strong> The global grid is partitioned. For example, in a 16x16 grid with 4 processes, each process manages a chunk of 4 rows.</li>
          <li style={{ marginBottom: '8px' }}><strong>Ghost Rows & Halo Exchange:</strong> To compute the stencil at process boundaries, processes must share border values. Each process allocates two extra rows (ghost/halo rows) to cache boundary temperatures from top and bottom neighbors.</li>
        </ul>
        <p className="concept-desc" style={{ marginTop: '10px' }}>
          Every iteration, processes call <code>MPI_Sendrecv</code> to swap edge values. This creates a synchronization and network communication point. If communication overhead is too high relative to grid size, scaling degrades.
        </p>
      </div>
    </div>
  )
}

export default MpiConceptOverview
