import React, { useState, useEffect, useRef } from 'react'

function HeatDiffusionVisualizer() {
  const N_GRID = 16
  const ALPHA = 0.25

  const [grid, setGrid] = useState(() => {
    const initialGrid = Array(N_GRID).fill(null).map(() => Array(N_GRID).fill(0.0))
    initialGrid[8][8] = 1000.0
    return initialGrid
  })
  
  const [isRunning, setIsRunning] = useState(false)
  const [steps, setSteps] = useState(0)
  const [showThreads, setShowThreads] = useState(true)
  const [numThreads, setNumThreads] = useState(4)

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

  const getThreadIndex = (rowIndex) => {
    if (rowIndex === 0 || rowIndex === N_GRID - 1) return -1
    const computedRows = N_GRID - 2
    const rowsPerThread = Math.ceil(computedRows / numThreads)
    const activeRowIndex = rowIndex - 1
    const threadIdx = Math.floor(activeRowIndex / rowsPerThread)
    return Math.min(threadIdx, numThreads - 1)
  }

  return (
    <div className="simulator-panel">
      <div className="simulator-title-bar">
        <h3>Heat Diffusion Grid Visualizer</h3>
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
            checked={showThreads} 
            onChange={(e) => setShowThreads(e.target.checked)} 
          />
          Show OpenMP Thread Boundaries
        </label>

        {showThreads && (
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.85rem' }}>Threads:</span>
            <select 
              value={numThreads} 
              onChange={(e) => setNumThreads(Number(e.target.value))}
              style={{ padding: '2px 6px', borderRadius: '4px', border: '1px solid var(--border-color)' }}
            >
              <option value={2}>2 Threads</option>
              <option value={3}>3 Threads</option>
              <option value={4}>4 Threads</option>
            </select>
          </div>
        )}
      </div>

      {showThreads && (
        <div className="thread-legend">
          <span style={{ fontWeight: '500', marginRight: '5px' }}>Thread ID:</span>
          <div className="legend-item">
            <span className="legend-dot t0"></span>
            <span>Thread 0</span>
          </div>
          <div className="legend-item">
            <span className="legend-dot t1"></span>
            <span>Thread 1</span>
          </div>
          {numThreads >= 3 && (
            <div className="legend-item">
              <span className="legend-dot t2"></span>
              <span>Thread 2</span>
            </div>
          )}
          {numThreads >= 4 && (
            <div className="legend-item">
              <span className="legend-dot t3"></span>
              <span>Thread 3</span>
            </div>
          )}
        </div>
      )}

      <div className="sim-grid-container">
        <div className="sim-grid">
          {grid.map((row, rIdx) => 
            row.map((cellVal, cIdx) => {
              const threadId = showThreads ? getThreadIndex(rIdx) : -1
              let cellStyle = {
                backgroundColor: getCellColor(cellVal)
              }

              if (threadId !== -1) {
                if (threadId === 0) cellStyle.outline = '1px solid rgba(59, 130, 246, 0.4)'
                if (threadId === 1) cellStyle.outline = '1px solid rgba(16, 185, 129, 0.4)'
                if (threadId === 2) cellStyle.outline = '1px solid rgba(245, 158, 11, 0.4)'
                if (threadId === 3) cellStyle.outline = '1px solid rgba(139, 92, 246, 0.4)'
              }

              return (
                <div 
                  key={`${rIdx}-${cIdx}`} 
                  className="grid-cell"
                  style={cellStyle}
                  title={`Coord: (${rIdx}, ${cIdx})\nTemp: ${cellVal.toFixed(1)}°C${threadId !== -1 ? `\nThread: ${threadId}` : ''}`}
                />
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}

export default HeatDiffusionVisualizer
