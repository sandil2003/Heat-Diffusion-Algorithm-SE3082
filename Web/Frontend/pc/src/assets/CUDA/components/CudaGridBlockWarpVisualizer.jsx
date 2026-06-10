import React, { useState } from 'react'

function CudaGridBlockWarpVisualizer() {
  const [blockSize, setBlockSize] = useState('8x8') // '8x8', '16x16', '32x32'
  const [hoveredWarp, setHoveredWarp] = useState(null)
  const [selectedBlockIdx, setSelectedBlockIdx] = useState({ r: 0, c: 0 })
  const [hoveredThread, setHoveredThread] = useState(null)

  // Configure grid domain size (assume 32x32 matrix for layout simplicity)
  const domainSize = 32

  let blockWidth = 8
  if (blockSize === '16x16') blockWidth = 16
  else if (blockSize === '32x32') blockWidth = 32

  const gridRows = domainSize / blockWidth
  const gridCols = domainSize / blockWidth
  const totalThreadsInBlock = blockWidth * blockWidth
  const totalWarps = Math.ceil(totalThreadsInBlock / 32)

  // Warp color palette (premium HSL gradients)
  const getWarpColor = (warpId, isHovered) => {
    if (warpId === null) return 'var(--border-color)'
    const hue = (warpId * 137.5) % 360 // Golden angle distribution
    const saturation = isHovered ? '85%' : '65%'
    const lightness = isHovered ? '60%' : '45%'
    return `hsl(${hue}, ${saturation}, ${lightness})`
  }

  // Generate threads for the selected block
  const threads = []
  for (let r = 0; r < blockWidth; r++) {
    for (let c = 0; c < blockWidth; c++) {
      // Row-major order coordinate calculation for thread index within block
      const threadIdx = r * blockWidth + c
      const warpId = Math.floor(threadIdx / 32)
      threads.push({ r, c, threadIdx, warpId })
    }
  }

  return (
    <div className="cuda-visualizer-card explainer-panel" style={{ gridColumn: 'span 2', marginTop: '20px' }}>
      <div className="concept-card" style={{ height: 'auto', padding: '24px' }}>
        <h3 style={{ display: 'flex', alignItems: 'center', justifyContent: 'between', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>CUDA Thread Hierarchy & Memory Alignment Visualizer</span>
            <span className="concept-tag">Interactive GPU Diagnostic</span>
          </div>
          <div className="visualizer-controls" style={{ marginLeft: 'auto', display: 'flex', gap: '8px' }}>
            {['8x8', '16x16', '32x32'].map((size) => (
              <button
                key={size}
                className={`control-btn ${blockSize === size ? 'primary' : ''}`}
                style={{ padding: '4px 10px', fontSize: '0.8rem' }}
                onClick={() => {
                  setBlockSize(size)
                  setSelectedBlockIdx({ r: 0, c: 0 })
                  setHoveredWarp(null)
                  setHoveredThread(null)
                }}
              >
                {size} Blocks
              </button>
            ))}
          </div>
        </h3>

        <div className="visualizer-layout" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
          
          {/* COLUMN 1: GPU Grid & Block Mapping */}
          <div className="vis-column" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <h4 style={{ margin: '0 0 4px 0', fontSize: '0.95rem' }}>1. GPU Grid View ({domainSize}x{domainSize} Domain)</h4>
              <p style={{ margin: '0 0 12px 0', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                The problem grid is tiled into 2D thread blocks. Click a block to zoom inside.
              </p>
              
              <div 
                style={{
                  display: 'grid',
                  gridTemplateRows: `repeat(${gridRows}, 1fr)`,
                  gridTemplateColumns: `repeat(${gridCols}, 1fr)`,
                  gap: '4px',
                  width: '180px',
                  height: '180px',
                  backgroundColor: 'var(--bg-secondary, #1f2937)',
                  padding: '8px',
                  borderRadius: '8px',
                  border: '1px solid var(--border-color)',
                  margin: '0 auto 12px auto'
                }}
              >
                {Array.from({ length: gridRows }).map((_, rIdx) => 
                  Array.from({ length: gridCols }).map((_, cIdx) => {
                    const isSelected = selectedBlockIdx.r === rIdx && selectedBlockIdx.c === cIdx
                    return (
                      <div
                        key={`${rIdx}-${cIdx}`}
                        onClick={() => setSelectedBlockIdx({ r: rIdx, c: cIdx })}
                        style={{
                          backgroundColor: isSelected ? 'rgba(118, 185, 0, 0.3)' : 'rgba(255, 255, 255, 0.03)',
                          border: isSelected ? '2px solid var(--color-cuda, #76b900)' : '1px dashed rgba(255,255,255,0.15)',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transition: 'all 0.2s ease',
                          color: isSelected ? 'var(--color-cuda, #76b900)' : 'var(--text-secondary)',
                          fontSize: '0.7rem',
                          fontWeight: isSelected ? 'bold' : 'normal'
                        }}
                        title={`Block (${rIdx}, ${cIdx})\nCoordinates in Grid`}
                      >
                        b({rIdx},{cIdx})
                      </div>
                    )
                  })
                )}
              </div>
            </div>

            {/* Micro details panel */}
            <div className="concept-card" style={{ padding: '12px 16px', background: 'rgba(255, 255, 255, 0.01)', border: '1px solid var(--border-color)' }}>
              <h5 style={{ margin: '0 0 6px 0', fontSize: '0.85rem', color: 'var(--text-primary)' }}>Grid Details</h5>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                <div>Grid Size: <strong>{gridRows} x {gridCols} blocks</strong></div>
                <div>Threads/Block: <strong>{totalThreadsInBlock}</strong></div>
                <div>Warps/Block: <strong>{totalWarps}</strong></div>
                <div>Total Grid Threads: <strong>{domainSize * domainSize}</strong></div>
              </div>
            </div>
          </div>

          {/* COLUMN 2: Zoomed Thread Block & Warp Mapping */}
          <div className="vis-column" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <h4 style={{ margin: '0 0 4px 0', fontSize: '0.95rem' }}>2. Thread Block b({selectedBlockIdx.r},{selectedBlockIdx.c}) Zoomed</h4>
              <p style={{ margin: '0 0 12px 0', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Hover threads to highlight their execution **Warp** (32 consecutive threads).
              </p>

              <div style={{ position: 'relative', margin: '0 auto', width: 'fit-content' }}>
                <div 
                  style={{
                    display: 'grid',
                    gridTemplateRows: `repeat(${blockWidth}, 1fr)`,
                    gridTemplateColumns: `repeat(${blockWidth}, 1fr)`,
                    gap: blockSize === '32x32' ? '1px' : '3px',
                    width: blockSize === '32x32' ? '256px' : '240px',
                    height: blockSize === '32x32' ? '256px' : '240px',
                    backgroundColor: 'rgba(0,0,0,0.2)',
                    padding: '8px',
                    borderRadius: '8px',
                    border: '2px solid var(--color-cuda, #76b900)',
                    boxShadow: '0 0 15px rgba(118, 185, 0, 0.15)'
                  }}
                >
                  {threads.map((t) => {
                    const isWarpHovered = hoveredWarp === t.warpId
                    const isThreadHovered = hoveredThread?.threadIdx === t.threadIdx
                    const warpColor = getWarpColor(t.warpId, isWarpHovered)
                    
                    // Highlight the row boundary matching 128-byte cache lines
                    const isCacheLineRowBoundary = blockSize === '8x8' ? (t.r % 2 === 0) : true

                    return (
                      <div
                        key={t.threadIdx}
                        onMouseEnter={() => {
                          setHoveredWarp(t.warpId)
                          setHoveredThread(t)
                        }}
                        onMouseLeave={() => {
                          setHoveredWarp(null)
                          setHoveredThread(null)
                        }}
                        style={{
                          backgroundColor: warpColor,
                          opacity: hoveredWarp !== null && !isWarpHovered ? 0.3 : 1,
                          border: isThreadHovered ? '1.5px solid white' : 'none',
                          borderRadius: blockSize === '32x32' ? '0px' : '2px',
                          cursor: 'pointer',
                          transition: 'opacity 0.15s ease, transform 0.1s ease',
                          transform: isThreadHovered ? 'scale(1.2)' : 'none',
                          zIndex: isThreadHovered ? 10 : 1
                        }}
                        title={`Global Thread Coordinate: (${selectedBlockIdx.r * blockWidth + t.r}, ${selectedBlockIdx.c * blockWidth + t.c})\nLocal Index: ${t.threadIdx}\nWarp ID: ${t.warpId}`}
                      />
                    )
                  })}
                </div>
              </div>
            </div>

            {/* L1 Cache Alignment Guide */}
            <div className="concept-card" style={{ padding: '12px 16px', background: 'rgba(255, 255, 255, 0.01)', border: '1px solid var(--border-color)' }}>
              <h5 style={{ margin: '0 0 6px 0', fontSize: '0.85rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>Memory Cache Line Alignment</span>
                <span className="concept-tag" style={{ background: blockSize === '16x16' ? '#ef4444' : 'var(--color-cuda)' }}>
                  {blockSize === '8x8' ? 'Optimal Fit' : blockSize === '16x16' ? 'Suboptimal eviction' : 'Maximum capacity'}
                </span>
              </h5>
              <p style={{ margin: '0', fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                {blockSize === '8x8' && (
                  <span>
                    <strong>Row footprint (8 threads):</strong> 8 elements × 8 bytes (double-precision) = <strong>64 bytes</strong>. Two whole rows fit perfectly inside a single 128-byte hardware cache line. Excellent locality!
                  </span>
                )}
                {blockSize === '16x16' && (
                  <span>
                    <strong>Row footprint (16 threads):</strong> 16 elements × 8 bytes = <strong>128 bytes</strong>. Exactly 1 cache line per row. However, wide threads access scattered memory boundaries, causing frequent L1 cache evictions.
                  </span>
                )}
                {blockSize === '32x32' && (
                  <span>
                    <strong>Row footprint (32 threads):</strong> 32 elements × 8 bytes = <strong>256 bytes</strong>. Spans across two 128-byte cache lines per row, inducing high latency if neighbor stencils trigger overlapping read sweeps.
                  </span>
                )}
              </p>
            </div>
          </div>

          {/* COLUMN 3: Hardware Scheduler & Warp Breakdown */}
          <div className="vis-column" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h4 style={{ margin: '0 0 4px 0', fontSize: '0.95rem' }}>3. Hardware Scheduler Diagnosis</h4>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              
              {/* Warp List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>Active Warps in Block:</span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {Array.from({ length: totalWarps }).map((_, warpId) => {
                    const isHovered = hoveredWarp === warpId
                    return (
                      <span
                        key={warpId}
                        onMouseEnter={() => setHoveredWarp(warpId)}
                        onMouseLeave={() => setHoveredWarp(null)}
                        style={{
                          backgroundColor: getWarpColor(warpId, isHovered),
                          color: '#fff',
                          fontSize: '0.75rem',
                          padding: '3px 8px',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontWeight: 'bold',
                          opacity: hoveredWarp !== null && !isHovered ? 0.4 : 1,
                          boxShadow: isHovered ? '0 0 8px currentColor' : 'none',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        Warp {warpId} (t{warpId * 32}-{Math.min((warpId + 1) * 32 - 1, totalThreadsInBlock - 1)})
                      </span>
                    )
                  })}
                </div>
              </div>

              {/* Hardware Scheduling Explanation Card */}
              <div 
                style={{
                  background: 'rgba(255, 255, 255, 0.02)',
                  borderLeft: `4px solid ${blockSize === '8x8' ? 'var(--color-cuda, #76b900)' : '#ef4444'}`,
                  padding: '12px 14px',
                  borderRadius: '0 8px 8px 0',
                  fontSize: '0.8rem',
                  lineHeight: '1.45'
                }}
              >
                <div style={{ fontWeight: 'bold', marginBottom: '4px', color: 'var(--text-primary)' }}>
                  {blockSize === '8x8' ? 'Agile Workload Distribution' : 'Heavy Scheduling Blockage'}
                </div>
                <div style={{ color: 'var(--text-secondary)' }}>
                  {blockSize === '8x8' ? (
                    "Since 8x8 blocks contain only 64 threads, they finish their mathematical sweeps extremely fast. The moment one finishes, the SM scheduler instantly swaps in a new block. This high fluid dynamic prevents SM cores from sitting idle waiting on stenciled data bounds."
                  ) : blockSize === '16x16' ? (
                    "A 16x16 block groups 256 threads. If a few threads in this large block stall waiting on memory requests, the entire block is held back. The SM scheduler cannot fully swap or load balance the resources, bottlenecking multiprocessors."
                  ) : (
                    "32x32 blocks (1024 threads) completely saturate an SM block slot (the maximum thread limit per block in hardware). While occupancy is mathematically high, memory stalls will lock up massive compute capacity, introducing severe scheduling latency."
                  )}
                </div>
              </div>

              {/* Diagnostic Tip */}
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontStyle: 'italic', borderTop: '1px solid var(--border-color)', paddingTop: '10px' }}>
                💡 <strong>SIMT Concept:</strong> An NVIDIA GPU schedules threads in warps (32 threads). Threads in the same warp execute the same instruction on different data in lockstep.
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  )
}

export default CudaGridBlockWarpVisualizer
