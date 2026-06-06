import React, { useState, useEffect, useRef } from 'react'

function MpiHeatDiffusionVisualizer() {
  const N_GRID = 16
  const ALPHA = 0.25

  const [grid, setGrid] = useState(() => {
    const initialGrid = Array(N_GRID).fill(null).map(() => Array(N_GRID).fill(0.0))
    initialGrid[8][8] = 1000.0
    return initialGrid
  })
  
  const [isRunning, setIsRunning] = useState(false)
  const [steps, setSteps] = useState(0)
  const [showProcesses, setShowProcesses] = useState(true)
  const [numProcesses, setNumProcesses] = useState(4)
  const [isExchanging, setIsExchanging] = useState(false)

  const intervalRef = useRef(null)

  const simulateStep = () => {
    // Trigger ghost row exchange visual pulse
    setIsExchanging(true)
    setTimeout(() => setIsExchanging(false), 600)

    setGrid((prevGrid) => {
      const nextGrid = prevGrid.map((row) => [...row])
      // MPI process simulation: Jacobi stencil computation (boundaries remain 0)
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
      }, 800) // slower speed for MPI to visualize the halo exchange clearly
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [isRunning])

  const resetSimulation = () => {
    setIsRunning(false)
    setIsExchanging(false)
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

  // Get process division index based on row index
  const getProcessIndex = (rowIndex) => {
    if (rowIndex === 0 || rowIndex === N_GRID - 1) return -1 // Boundary
    const computedRows = N_GRID - 2
    const rowsPerProc = Math.ceil(computedRows / numProcesses)
    const activeRowIndex = rowIndex - 1
    const procIdx = Math.floor(activeRowIndex / rowsPerProc)
    return Math.min(procIdx, numProcesses - 1)
  }

  // Get boundary lines (where separation happens)
  const getBoundaryLines = () => {
    if (numProcesses === 2) return [7]
    if (numProcesses === 3) return [4, 9]
    if (numProcesses === 4) return [3, 7, 11]
    return []
  }

  const boundaries = getBoundaryLines()

  // Render separate process Ranks with explicit ghost/halo rows
  const renderProcessStack = () => {
    const ranks = Array.from({ length: numProcesses }, (_, idx) => idx)

    return (
      <div className="mpi-process-stack">
        {ranks.map((rank) => {
          const computedRowsCount = N_GRID - 2
          const rowsPerProc = Math.ceil(computedRowsCount / numProcesses)
          const startRow = rank * rowsPerProc + 1
          
          const activeRows = []
          for (let i = 0; i < rowsPerProc; i++) {
            const rowIdx = startRow + i
            if (rowIdx < N_GRID - 1) {
              activeRows.push(rowIdx)
            }
          }

          const topNeighbor = rank === 0 ? null : rank - 1
          const bottomNeighbor = rank === numProcesses - 1 ? null : rank + 1

          return (
            <div key={rank} className="mpi-process-card">
              <div className="mpi-process-card-header">
                <h4>Process Rank {rank}</h4>
                <span className={`mpi-process-badge p${rank}`}>Memory Space</span>
              </div>

              <div className="mpi-local-grid">
                {/* 1. Top Ghost Row */}
                {topNeighbor !== null && (
                  <div className={`mpi-row-strip ghost-row-strip ${isExchanging ? 'flashing' : ''}`}>
                    <span className="mpi-row-label-text">Ghost Row (Rank {topNeighbor}, Row {activeRows[0] - 1})</span>
                    <div className="mpi-row-cells">
                      {grid[activeRows[0] - 1].map((cellVal, cIdx) => (
                        <div key={cIdx} className="grid-cell" style={{ backgroundColor: getCellColor(cellVal) }} />
                      ))}
                    </div>
                  </div>
                )}

                {/* 2. Own Computed Rows */}
                {activeRows.map((rIdx) => (
                  <div key={rIdx} className="mpi-row-strip">
                    <span className="mpi-row-label-text">Active Row {rIdx}</span>
                    <div className="mpi-row-cells">
                      {grid[rIdx].map((cellVal, cIdx) => (
                        <div key={cIdx} className="grid-cell" style={{ backgroundColor: getCellColor(cellVal) }} />
                      ))}
                    </div>
                  </div>
                ))}

                {/* 3. Bottom Ghost Row */}
                {bottomNeighbor !== null && (
                  <div className={`mpi-row-strip ghost-row-strip ${isExchanging ? 'flashing' : ''}`}>
                    <span className="mpi-row-label-text">Ghost Row (Rank {bottomNeighbor}, Row {activeRows[activeRows.length - 1] + 1})</span>
                    <div className="mpi-row-cells">
                      {grid[activeRows[activeRows.length - 1] + 1].map((cellVal, cIdx) => (
                        <div key={cIdx} className="grid-cell" style={{ backgroundColor: getCellColor(cellVal) }} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <div className="simulator-panel">
      <div className="simulator-title-bar">
        <h3>MPI Ghost Row Exchange Simulator</h3>
        <span className="concept-tag" style={{ backgroundColor: 'rgba(245, 158, 11, 0.08)', color: 'var(--color-yellow)' }}>
          Step: {steps}
        </span>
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
            checked={showProcesses} 
            onChange={(e) => setShowProcesses(e.target.checked)} 
          />
          Show Distributed Processes & Ghost Rows
        </label>

        {showProcesses && (
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.85rem' }}>Processes:</span>
            <select 
              value={numProcesses} 
              onChange={(e) => setNumProcesses(Number(e.target.value))}
              style={{ padding: '2px 6px', borderRadius: '4px', border: '1px solid var(--border-color)' }}
            >
              <option value={2}>2 Ranks</option>
              <option value={3}>3 Ranks</option>
              <option value={4}>4 Ranks</option>
            </select>
          </div>
        )}
      </div>

      {showProcesses ? (
        // Render Distributed memory spaces with explicit Ghost Rows
        renderProcessStack()
      ) : (
        // Render Global Contiguous grid
        <div className="sim-grid-container">
          <div className="sim-grid">
            {grid.map((row, rIdx) => 
              row.map((cellVal, cIdx) => (
                <div 
                  key={`${rIdx}-${cIdx}`} 
                  className="grid-cell"
                  style={{ backgroundColor: getCellColor(cellVal) }}
                  title={`Coord: (${rIdx}, ${cIdx})\nTemp: ${cellVal.toFixed(1)}°C`}
                />
              ))
            )}
          </div>
        </div>
      )}

      {(isRunning || isExchanging) && showProcesses && (
        <div style={{ fontSize: '0.8rem', color: 'var(--color-yellow)', fontWeight: '600', textAlign: 'center', marginTop: '10px' }}>
          * Exchanging boundary cells (MPI_Sendrecv Halo Swap) *
        </div>
      )}
    </div>
  )
}

export default MpiHeatDiffusionVisualizer
