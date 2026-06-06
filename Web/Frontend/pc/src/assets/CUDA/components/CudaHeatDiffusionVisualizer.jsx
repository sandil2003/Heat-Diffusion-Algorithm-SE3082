import React, { useState, useEffect, useRef } from 'react'

function CudaHeatDiffusionVisualizer() {
  const N_GRID = 16
  const ALPHA = 0.25

  const [grid, setGrid] = useState(() => {
    const initialGrid = Array(N_GRID).fill(null).map(() => Array(N_GRID).fill(0.0))
    initialGrid[8][8] = 1000.0
    return initialGrid
  })
  
  const [isRunning, setIsRunning] = useState(false)
  const [steps, setSteps] = useState(0)
  const [showBlocks, setShowBlocks] = useState(true)
  const [blockSize, setBlockSize] = useState(4) // 4 means 4x4 threads per block

  const intervalRef = useRef(null)

  const simulateStep = () => {
    setGrid((prevGrid) => {
      const nextGrid = prevGrid.map((row) => [...row])
      for (let i = 1; i < N_GRID - 1; i++) {
        for (let j = 1; j < N_GRID - 1; j++) {
          nextGrid[i][j] = prevGrid[i][j] + ALPHA * (
            prevGrid[i + 1][j] + 
            prevGrid[i - 1][j] + 
            prevGrid[i][j + 1] + 
            prevGrid[i][j - 1] - 
            4.0 * prevGrid[i][j]
          )
        }
      }
      return nextGrid
    })
    setSteps((s) => s + 1)
  }

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        simulateStep()
      }, 100)
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [isRunning])

  const resetSimulation = () => {
    setIsRunning(false)
    const initialGrid = Array(N_GRID).fill(null).map(() => Array(N_GRID).fill(0.0))
    initialGrid[8][8] = 1000.0
    setGrid(initialGrid)
    setSteps(0)
  }

  const getCellColor = (temp) => {
    const ratio = Math.min(temp / 1000.0, 1.0)
    if (ratio === 0) {
      return '#ffffff'
    } else if (ratio < 0.5) {
      const subRatio = ratio * 2
      const r = Math.round(255 - (255 - 16) * subRatio)
      const g = Math.round(255 - (255 - 185) * subRatio)
      const b = Math.round(255 - (255 - 129) * subRatio)
      return `rgb(${r}, ${g}, ${b})`
    } else {
      const subRatio = (ratio - 0.5) * 2
      const r = Math.round(16 + (245 - 16) * subRatio)
      const g = Math.round(185 + (158 - 185) * subRatio)
      const b = Math.round(129 + (11 - 129) * subRatio)
      return `rgb(${r}, ${g}, ${b})`
    }
  }

  const getBlockIndex = (rIdx, cIdx) => {
    const blockRow = Math.floor(rIdx / blockSize)
    const blockCol = Math.floor(cIdx / blockSize)
    const totalCols = N_GRID / blockSize
    return blockRow * totalCols + blockCol
  }

  return (
    <div className="simulator-panel">
      <div className="simulator-title-bar">
        <h3>CUDA Heat Diffusion Grid Visualizer</h3>
        <span className="concept-tag">Step: {steps}</span>
      </div>

      <div className="simulator-controls">
        <button 
          className={`control-btn ${isRunning ? '' : 'primary'}`}
          onClick={() => setIsRunning(!isRunning)}
        >
          {isRunning ? 'Pause' : 'Start Simulation'}
        </button>
        <button className="control-btn" onClick={simulateStep} disabled={isRunning}>
          Step Forward
        </button>
        <button className="control-btn" onClick={resetSimulation}>
          Reset Grid
        </button>
      </div>

      <div className="simulator-controls" style={{ marginBottom: '15px' }}>
        <label style={{ fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
          <input 
            type="checkbox" 
            checked={showBlocks} 
            onChange={(e) => setShowBlocks(e.target.checked)} 
          />
          Show CUDA Thread Blocks
        </label>

        {showBlocks && (
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.85rem' }}>Block Configuration:</span>
            <select 
              value={blockSize} 
              onChange={(e) => setBlockSize(Number(e.target.value))}
              style={{ padding: '2px 6px', borderRadius: '4px', border: '1px solid var(--border-color)' }}
            >
              <option value={4}>4x4 Blocks (16 threads)</option>
              <option value={8}>8x8 Blocks (64 threads)</option>
              <option value={16}>16x16 Blocks (256 threads)</option>
            </select>
          </div>
        )}
      </div>

      {showBlocks && (
        <div className="thread-legend">
          <span style={{ fontWeight: '500', marginRight: '5px' }}>Grid Decomposition (Blocks):</span>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            Each cell represents a GPU thread. Threads within the same outline are in the same Block.
          </span>
        </div>
      )}

      <div className="sim-grid-container">
        <div className="sim-grid">
          {grid.map((row, rIdx) => 
            row.map((cellVal, cIdx) => {
              const blockId = showBlocks ? getBlockIndex(rIdx, cIdx) : -1
              let cellStyle = {
                backgroundColor: getCellColor(cellVal)
              }

              if (blockId !== -1) {
                // Generate a distinct outline border depending on boundaries of the blocks
                const topBorder = rIdx % blockSize === 0 ? '1px solid rgba(16, 185, 129, 0.9)' : 'none'
                const bottomBorder = rIdx % blockSize === blockSize - 1 ? '1px solid rgba(16, 185, 129, 0.9)' : 'none'
                const leftBorder = cIdx % blockSize === 0 ? '1px solid rgba(16, 185, 129, 0.9)' : 'none'
                const rightBorder = cIdx % blockSize === blockSize - 1 ? '1px solid rgba(16, 185, 129, 0.9)' : 'none'
                
                cellStyle.borderTop = topBorder
                cellStyle.borderBottom = bottomBorder
                cellStyle.borderLeft = leftBorder
                cellStyle.borderRight = rightBorder
                
                // Add soft colored shading to identify different blocks
                const shadeColors = [
                  'rgba(16, 185, 129, 0.04)',
                  'rgba(59, 130, 246, 0.04)',
                  'rgba(245, 158, 11, 0.04)',
                  'rgba(139, 92, 246, 0.04)'
                ]
                cellStyle.boxShadow = `inset 0 0 0 9999px ${shadeColors[blockId % shadeColors.length]}`
              }

              return (
                <div 
                  key={`${rIdx}-${cIdx}`} 
                  className="grid-cell"
                  style={cellStyle}
                  title={`Coord: (${rIdx}, ${cIdx})\nTemp: ${cellVal.toFixed(1)}°C${blockId !== -1 ? `\nThread Block: ${blockId}` : ''}`}
                />
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}

export default CudaHeatDiffusionVisualizer
