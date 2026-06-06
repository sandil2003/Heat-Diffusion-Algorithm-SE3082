import React, { useState } from 'react'

function PerformanceGraph() {
  const speedupData = [
    { threads: 1, time: 3.4280, speedup: 1.33, rating: "Optimized Baseline", comment: "Baseline thread performance. Speedup of 1.33x relative to purely sequential code reflects compiler-level loop optimizations and cache-friendly layout." },
    { threads: 2, time: 1.9449, speedup: 2.36, rating: "Super-Linear Scaling", comment: "Excellent scalability (118.0% efficiency). Cache partitioning and reduced memory bus competition yield near-ideal performance gains." },
    { threads: 4, time: 1.4747, speedup: 3.11, rating: "Strong Scaling", comment: "Good multi-core scaling (77.8% efficiency). Execution time drops below 1.5s as processing loads are split cleanly across 4 physical cores." },
    { threads: 8, time: 1.2428, speedup: 3.69, rating: "Diminishing Returns", comment: "Scalability begins to level off (46.1% efficiency). Thread synchronization overhead and memory bandwidth saturation reduce parallel gains." },
    { threads: 16, time: 1.1789, speedup: 3.80, rating: "Performance Saturation", comment: "Hardware saturation threshold reached (23.8% efficiency). Doubling the threads only saves 0.06 seconds due to core thread limits and memory contention." }
  ]

  const [activeMetric, setActiveMetric] = useState('speedup') // 'speedup' or 'time'
  const [selectedPointIndex, setSelectedPointIndex] = useState(2) // Default to 4 threads
  const [hoveredPointIndex, setHoveredPointIndex] = useState(null)
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 })

  const selectedPoint = speedupData[selectedPointIndex]
  const efficiency = ((selectedPoint.speedup / selectedPoint.threads) * 100).toFixed(1)

  return (
    <div className="performance-section">
      <h2>Interactive Scaling & Speedup Graph</h2>
      <p style={{ color: 'var(--text-secondary)', margin: '0 0 20px 0' }}>
        Explore actual measured results for the 2D Heat Diffusion Solver. Select different data points to analyze thread efficiency.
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
              const maxVal = activeMetric === 'speedup' ? 4.5 : 4.0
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
                    {d.threads}T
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
              Thread Count Configuration (T)
            </text>

            {/* Data Line Path */}
            <path 
              d={speedupData.map((d, idx) => {
                const x = 60 + idx * 152.5
                const maxVal = activeMetric === 'speedup' ? 4.5 : 4.0
                const yVal = activeMetric === 'speedup' ? d.speedup : d.time
                const y = 220 - 40 - (yVal / maxVal) * 160
                return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`
              }).join(' ')}
              className="svg-data-line"
            />

            {/* Interactive Nodes */}
            {speedupData.map((d, idx) => {
              const x = 60 + idx * 152.5
              const maxVal = activeMetric === 'speedup' ? 4.5 : 4.0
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
              <div className="chart-tooltip-header">{speedupData[hoveredPointIndex].threads} Thread{speedupData[hoveredPointIndex].threads > 1 ? 's' : ''}</div>
              <div>Time: {speedupData[hoveredPointIndex].time.toFixed(4)}s</div>
              <div>Speedup: {speedupData[hoveredPointIndex].speedup.toFixed(2)}x</div>
            </div>
          )}
        </div>

        {/* Controls & Metrics (Bottom Row, Side-by-Side Grid) */}
        <div className="perf-controls">
          <div className="stats-grid">
            <div className="stat-box">
              <div className="stat-value">{selectedPoint.time.toFixed(4)}s</div>
              <div className="stat-label">Execution Time</div>
            </div>
            <div className="stat-box">
              <div className="stat-value" style={{ color: 'var(--color-green)' }}>
                {selectedPoint.speedup.toFixed(2)}x
              </div>
              <div className="stat-label">Parallel Speedup</div>
            </div>
            <div className="stat-box">
              <div className="stat-value" style={{ fontSize: '1.4rem' }}>
                {selectedPoint.threads}
              </div>
              <div className="stat-label">Thread Count</div>
            </div>
            <div className="stat-box">
              <div className="stat-value" style={{ fontSize: '1.4rem', color: efficiency > 60 ? 'var(--color-green)' : 'var(--color-yellow)' }}>
                {efficiency}%
              </div>
              <div className="stat-label">Parallel Efficiency</div>
            </div>
          </div>

          <div className="concept-card" style={{ padding: '20px', height: 'auto' }}>
            <h4 style={{ margin: '0 0 8px 0', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>{selectedPoint.rating}</span>
              <span className="concept-tag" style={{ fontSize: '0.7rem' }}>
                {selectedPoint.threads} Thread{selectedPoint.threads > 1 ? 's' : ''}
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

export default PerformanceGraph
