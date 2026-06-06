import React, { useState } from 'react'

function MpiPerformanceGraph() {
  const speedupData = [
    { processes: 1, time: 3.7794, speedup: 1.30, rating: "Sequential Baseline", comment: "Single node baseline. A speedup of 1.30x relative to non-MPI serial code shows compiler optimization flags or local CPU caching benefits." },
    { processes: 2, time: 2.0038, speedup: 2.29, rating: "Excellent Scaling", comment: "Highly efficient speedup (2.29x / 114.5% efficiency). Partitioning the grid across two ranks halves computing workloads with negligible halo overhead." },
    { processes: 4, time: 1.6557, speedup: 2.77, rating: "Good Parallel Gains", comment: "Execution time drops to 1.65 seconds (2.77x speedup). The computational load reduction still outweighs the MPI halo synchronization latency." },
    { processes: 8, time: 1.3642, speedup: 3.36, rating: "Optimal Performance", comment: "Peak MPI performance achieved at 1.36 seconds (3.36x speedup). This represents the sweet spot before communication latency starts to dominate." },
    { processes: 16, time: 4.9279, speedup: 0.93, rating: "Communication Collapse", comment: "Performance crash below baseline (0.93x speedup). The communication-to-computation ratio flips. Grid slices are too small (only 64 rows per rank), causing ranks to spend more time waiting for MPI_Sendrecv network messages than computing temperatures!" }
  ]

  const [activeMetric, setActiveMetric] = useState('speedup') // 'speedup' or 'time'
  const [selectedPointIndex, setSelectedPointIndex] = useState(3) // Default to 8 processes (Peak)
  const [hoveredPointIndex, setHoveredPointIndex] = useState(null)
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 })

  const selectedPoint = speedupData[selectedPointIndex]
  const efficiency = ((selectedPoint.speedup / selectedPoint.processes) * 100).toFixed(1)

  return (
    <div className="performance-section">
      <h2>Interactive Scaling & Speedup Graph</h2>
      <p style={{ color: 'var(--text-secondary)', margin: '0 0 20px 0' }}>
        Explore actual measured results for the MPI 2D Heat Diffusion Solver. Select different data points to analyze communication bottlenecks.
      </p>

      <div className="perf-metric-toggle-group">
        <button 
          className={`perf-metric-btn ${activeMetric === 'speedup' ? 'active' : ''}`}
          onClick={() => setActiveMetric('speedup')}
        >
          Speedup Factor (x)
        </button>
        <button 
          className={`perf-metric-btn ${activeMetric === 'time' ? 'active' : ''}`}
          onClick={() => setActiveMetric('time')}
        >
          Execution Time (seconds)
        </button>
      </div>

      <div className="perf-layout">
        {/* SVG Line Graph (Top Row, Full Width) */}
        <div className="svg-chart-wrapper">
          <svg viewBox="0 0 700 220" className="svg-chart">
            {/* Grid Lines */}
            {[0, 1, 2, 3, 4].map((gridVal) => {
              const maxVal = activeMetric === 'speedup' ? 4.5 : 6.0
              const yVal = (gridVal / 4) * maxVal
              const yPos = 220 - 40 - (yVal / maxVal) * 160
              return (
                <g key={gridVal}>
                  <line 
                    x1="60" 
                    y1={yPos} 
                    x2="670" 
                    y2={yPos} 
                    className="svg-grid-line"
                  />
                  <text 
                    x="50" 
                    y={yPos + 4} 
                    textAnchor="end" 
                    className="svg-axis-text"
                  >
                    {activeMetric === 'speedup' ? `${yVal.toFixed(1)}x` : `${yVal.toFixed(1)}s`}
                  </text>
                </g>
              )
            })}

            {/* X Axis labels */}
            {speedupData.map((d, idx) => {
              const xPos = 60 + idx * 152.5
              return (
                <g key={idx}>
                  <line 
                    x1={xPos} 
                    y1="180" 
                    x2={xPos} 
                    y2="185" 
                    stroke="#d1d5db" 
                    strokeWidth="1.5"
                  />
                  <text 
                    x={xPos} 
                    y="198" 
                    textAnchor="middle" 
                    className="svg-axis-text"
                  >
                    {d.processes}P
                  </text>
                </g>
              )
            })}

            {/* Axes Lines */}
            <line x1="60" y1="20" x2="60" y2="180" className="svg-axis-line" />
            <line x1="60" y1="180" x2="670" y2="180" className="svg-axis-line" />

            {/* Axis Titles */}
            <text 
              x="365" 
              y="215" 
              textAnchor="middle" 
              className="svg-axis-text" 
              style={{ fontWeight: 600 }}
            >
              MPI Process Count Configuration (Ranks)
            </text>

            {/* Data Line Path */}
            <path 
              d={speedupData.map((d, idx) => {
                const x = 60 + idx * 152.5
                const maxVal = activeMetric === 'speedup' ? 4.5 : 6.0
                const yVal = activeMetric === 'speedup' ? d.speedup : d.time
                const y = 220 - 40 - (yVal / maxVal) * 160
                return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`
              }).join(' ')}
              className="svg-data-line"
            />

            {/* Interactive Nodes */}
            {speedupData.map((d, idx) => {
              const x = 60 + idx * 152.5
              const maxVal = activeMetric === 'speedup' ? 4.5 : 6.0
              const yVal = activeMetric === 'speedup' ? d.speedup : d.time
              const y = 220 - 40 - (yVal / maxVal) * 160
              
              return (
                <circle 
                  key={idx}
                  cx={x}
                  cy={y}
                  r={idx === selectedPointIndex || idx === hoveredPointIndex ? 6 : 4}
                  className={`svg-node-point ${idx === selectedPointIndex ? 'active' : ''}`}
                  onMouseEnter={(e) => {
                    setHoveredPointIndex(idx)
                    const rect = e.target.getBoundingClientRect()
                    const containerRect = e.target.ownerSVGElement.parentNode.getBoundingClientRect()
                    setTooltipPos({
                      x: rect.left - containerRect.left + rect.width / 2,
                      y: rect.top - containerRect.top
                    })
                  }}
                  onMouseLeave={() => setHoveredPointIndex(null)}
                  onClick={() => setSelectedPointIndex(idx)}
                />
              )
            })}
          </svg>

          {/* Hover Tooltip Overlay */}
          {hoveredPointIndex !== null && (
            <div 
              className="chart-tooltip"
              style={{ left: `${tooltipPos.x}px`, top: `${tooltipPos.y}px` }}
            >
              <div className="chart-tooltip-header">{speedupData[hoveredPointIndex].processes} Rank{speedupData[hoveredPointIndex].processes > 1 ? 's' : ''}</div>
              <div>Time: {speedupData[hoveredPointIndex].time.toFixed(4)}s</div>
              <div>Speedup: {speedupData[hoveredPointIndex].speedup.toFixed(2)}x</div>
            </div>
          )}
        </div>

        {/* Controls & Metrics */}
        <div className="perf-controls">
          <div className="stats-grid">
            <div className="stat-box">
              <div className="stat-value">{selectedPoint.time.toFixed(4)}s</div>
              <div className="stat-label">Execution Time</div>
            </div>
            <div className="stat-box">
              <div className="stat-value" style={{ color: 'var(--color-yellow)' }}>
                {selectedPoint.speedup.toFixed(2)}x
              </div>
              <div className="stat-label">Parallel Speedup</div>
            </div>
            <div className="stat-box">
              <div className="stat-value" style={{ fontSize: '1.4rem' }}>
                {selectedPoint.processes}
              </div>
              <div className="stat-label">MPI Process Count</div>
            </div>
            <div className="stat-box">
              <div className="stat-value" style={{ fontSize: '1.4rem', color: selectedPoint.processes === 16 ? '#ef4444' : (efficiency > 50 ? 'var(--color-yellow)' : '#334155') }}>
                {efficiency}%
              </div>
              <div className="stat-label">Parallel Efficiency</div>
            </div>
          </div>

          <div className="concept-card" style={{ padding: '20px', height: 'auto', borderLeft: selectedPoint.processes === 16 ? '4px solid #ef4444' : '1px solid var(--border-color)' }}>
            <h4 style={{ margin: '0 0 8px 0', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>{selectedPoint.rating}</span>
              <span className="concept-tag" style={{ fontSize: '0.7rem' }}>
                {selectedPoint.processes} Rank{selectedPoint.processes > 1 ? 's' : ''}
              </span>
            </h4>
            <p className="concept-desc" style={{ fontSize: '0.875rem' }}>
              {selectedPoint.comment}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default MpiPerformanceGraph
