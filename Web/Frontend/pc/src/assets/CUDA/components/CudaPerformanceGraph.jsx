import React, { useState } from 'react'

function CudaPerformanceGraph() {
  const speedupData = [
    { config: "8x8", threadsPerBlock: 64, time: 0.0013, speedup: 3531, rating: "Agile Scheduling & Cache Locality", comment: "Ultra-lightweight 8x8 blocks (64 threads) enable the hardware scheduler to instantly drop fresh work into Streaming Multiprocessors (SMs), avoiding idle time. Furthermore, a row of 8 double-precision elements (64 bytes) allows two full rows to fit perfectly within a single 128-byte hardware cache line, yielding superior L1 cache locality." },
    { config: "16x16", threadsPerBlock: 256, time: 0.0175, speedup: 262, rating: "Scheduling & L1 Cache Bottleneck", comment: "Heavy, clumsy 16x16 blocks (256 threads) bottleneck SMs when threads stall waiting for data. Additionally, the wide 16-element footprint (128 bytes per row for double-precision) forces memory requests to scatter across different neighborhoods, causing frequent L1 cache evictions and cache misses." },
    { config: "32x32", threadsPerBlock: 1024, time: 0.0010, speedup: 4591, rating: "Maximum GPU Occupancy", comment: "The 32x32 configuration (1024 threads per block) achieves peak performance and the highest speedup of 4591x. It fully saturates the CUDA streaming multiprocessors (SMs) and utilizes maximum execution hardware." }
  ]

  const [activeMetric, setActiveMetric] = useState('speedup') // 'speedup' or 'time'
  const [selectedPointIndex, setSelectedPointIndex] = useState(2) // Default to 32x32 blocks
  const [hoveredPointIndex, setHoveredPointIndex] = useState(null)
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 })

  const selectedPoint = speedupData[selectedPointIndex]

  return (
    <div className="performance-section">
      <h2>Interactive Scaling & Speedup Graph</h2>
      <p style={{ color: 'var(--text-secondary)', margin: '0 0 20px 0' }}>
        Explore actual measured results for the CUDA 2D Heat Diffusion Solver. Select different block configurations to analyze GPU occupancy.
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
              const maxVal = activeMetric === 'speedup' ? 5000.0 : 0.020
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
                    {activeMetric === 'speedup' ? `${Math.round(yVal)}x` : `${yVal.toFixed(4)}s`}
                  </text>
                </g>
              )
            })}

            {/* X Axis labels */}
            {speedupData.map((d, idx) => {
              const xPos = 60 + idx * 275 // 3 points, spaced out wider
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
                    {d.config} Block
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
              Thread Block Configuration
            </text>

            {/* Data Line Path */}
            <path 
              d={speedupData.map((d, idx) => {
                const x = 60 + idx * 275
                const maxVal = activeMetric === 'speedup' ? 5000.0 : 0.020
                const yVal = activeMetric === 'speedup' ? d.speedup : d.time
                const y = 220 - 40 - (yVal / maxVal) * 160
                return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`
              }).join(' ')}
              className="svg-data-line"
              style={{ stroke: 'var(--color-cuda, #10b981)' }}
            />

            {/* Interactive Nodes */}
            {speedupData.map((d, idx) => {
              const x = 60 + idx * 275
              const maxVal = activeMetric === 'speedup' ? 5000.0 : 0.020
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
              <div className="chart-tooltip-header">{speedupData[hoveredPointIndex].config} Block Size</div>
              <div>Time: {speedupData[hoveredPointIndex].time.toFixed(4)}s</div>
              <div>Speedup: {speedupData[hoveredPointIndex].speedup}x</div>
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
              <div className="stat-value" style={{ color: 'var(--color-cuda, #10b981)' }}>
                {selectedPoint.speedup.toLocaleString()}x
              </div>
              <div className="stat-label">Parallel Speedup</div>
            </div>
            <div className="stat-box">
              <div className="stat-value" style={{ fontSize: '1.4rem' }}>
                {selectedPoint.threadsPerBlock}
              </div>
              <div className="stat-label">Threads / Block</div>
            </div>
            <div className="stat-box">
              <div className="stat-value" style={{ fontSize: '1.4rem', color: selectedPoint.config === '16x16' ? '#ef4444' : 'var(--color-cuda, #10b981)' }}>
                {selectedPoint.config}
              </div>
              <div className="stat-label">Grid Layout</div>
            </div>
          </div>

          <div className="concept-card" style={{ padding: '20px', height: 'auto', borderLeft: selectedPoint.config === '16x16' ? '4px solid #ef4444' : '4px solid var(--color-cuda, #10b981)' }}>
            <h4 style={{ margin: '0 0 8px 0', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>{selectedPoint.rating}</span>
              <span className="concept-tag" style={{ fontSize: '0.7rem' }}>
                {selectedPoint.config} Layout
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

export default CudaPerformanceGraph
