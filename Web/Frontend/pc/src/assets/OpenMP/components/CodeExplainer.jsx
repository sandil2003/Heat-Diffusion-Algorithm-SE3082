import React, { useState } from 'react'

function CodeExplainer() {
  const [selectedCodeLine, setSelectedCodeLine] = useState(4) // default to pragma parallel for

  const codeLines = [
    {
      lineNum: 1,
      code: "void step_openmp() {",
      title: "Function Declaration",
      scope: "C Code Structure",
      desc: "This function executes a single time step of the 2D heat equation solver using OpenMP parallelization."
    },
    {
      lineNum: 2,
      code: "    int i, j;",
      title: "Loop Index Variables",
      scope: "Variable Declaration",
      desc: "Variables 'i' and 'j' represent the row and column coordinates in the 2D grid matrix."
    },
    {
      lineNum: 3,
      code: "    // Parallelize the computation loop",
      title: "Code Comment",
      scope: "Documentation",
      desc: "This comment marks the parallel computation phase of the heat equation solver using finite differences."
    },
    {
      lineNum: 4,
      code: "#pragma omp parallel for private(i, j) shared(T, T_new) schedule(dynamic)",
      title: "OpenMP Parallel Loop Directive",
      scope: "OpenMP Pragmas",
      desc: "The critical pragma splits the outer 'for' loop iterations among available CPU cores. 'private(i, j)' ensures each thread has its own loop counter, preventing overwrite issues. 'shared(T, T_new)' shares the grids. 'schedule(dynamic)' distributes loop iterations dynamically to achieve optimal CPU utilization and load balancing."
    },
    {
      lineNum: 5,
      code: "    for (i = 1; i < N - 1; i++) {",
      title: "Outer Row Iteration",
      scope: "Grid Computation",
      desc: "Iterates through each grid row. Because of OpenMP, different rows are assigned to different threads simultaneously."
    },
    {
      lineNum: 6,
      code: "        for (j = 1; j < N - 1; j++) {",
      title: "Inner Column Iteration",
      scope: "Grid Computation",
      desc: "Iterates through the columns within each row. This loop runs sequentially inside each parallelized thread."
    },
    {
      lineNum: 7,
      code: "            T_new[i][j] = T[i][j] + ALPHA * (",
      title: "Stencil Computation",
      scope: "2D Heat Diffusion",
      desc: "Computes the new temperature by applying the five-point finite difference stencil: the temperature at cell (i, j) plus diffusion coefficient multiplied by neighbors minus center."
    },
    {
      lineNum: 8,
      code: "                T[i + 1][j] + T[i - 1][j] + T[i][j + 1] + T[i][j - 1] - 4.0 * T[i][j]",
      title: "Laplacian Stencil Formula",
      scope: "Mathematics",
      desc: "Discretized spatial derivative of heat propagation. Checks 4 orthogonal neighbors (North, South, East, West) and subtracts 4x current heat."
    },
    {
      lineNum: 9,
      code: "                );",
      title: "Statement End",
      scope: "C Syntax",
      desc: "Ends the stencil equation calculation for T_new[i][j]."
    },
    {
      lineNum: 10,
      code: "        }",
      title: "End Column Loop",
      scope: "C Syntax",
      desc: "Closes the column loop."
    },
    {
      lineNum: 11,
      code: "    }",
      title: "End Row Loop",
      scope: "C Syntax",
      desc: "Closes the outer row loop. Synchronization barrier occurs here: threads wait for all iterations to finish before proceeding."
    },
    {
      lineNum: 12,
      code: "    // Parallelize the copy-back loop",
      title: "Copy-Back Comments",
      scope: "Documentation",
      desc: "Marks the copy phase where values from the double buffer 'T_new' are moved back to grid 'T' for the next step."
    },
    {
      lineNum: 13,
      code: "#pragma omp parallel for private(i, j) shared(T, T_new) schedule(dynamic)",
      title: "OpenMP Copy-Back Directive",
      scope: "OpenMP Pragmas",
      desc: "Parallelizes copying data back. This avoids sequential copying bottlenecks and exploits multi-core memory bandwidth."
    },
    {
      lineNum: 14,
      code: "    for (i = 1; i < N - 1; i++) {",
      title: "Copy Outer Loop",
      scope: "Memory Swap",
      desc: "Splits rows among threads to perform parallel memory transfer."
    },
    {
      lineNum: 15,
      code: "        for (j = 1; j < N - 1; j++) {",
      title: "Copy Inner Loop",
      scope: "Memory Swap",
      desc: "Sequentially copies columns within assigned rows."
    },
    {
      lineNum: 16,
      code: "            T[i][j] = T_new[i][j];",
      title: "State Update",
      scope: "Memory Swap",
      desc: "Updates original grid 'T' with 'T_new' values, completing one full heat diffusion iteration."
    },
    {
      lineNum: 17,
      code: "        }",
      title: "End Copy Loops",
      scope: "C Syntax",
      desc: "Terminates the loops and ends the parallel copy-back phase."
    },
    {
      lineNum: 18,
      code: "    }",
      title: "Implicit Barrier",
      scope: "Synchronization",
      desc: "An implicit thread synchronization barrier occurs here. All threads must finish copying before the function exits."
    },
    {
      lineNum: 19,
      code: "}",
      title: "Function End",
      scope: "C Structure",
      desc: "End of step_openmp function."
    }
  ]

  return (
    <div className="code-walkthrough-section">
      <h2>Interactive Code Explainer</h2>
      <p style={{ color: 'var(--text-secondary)', margin: '0 0 20px 0' }}>
        Click on any line of the OpenMP C implementation to understand how parallel compilation directives operate.
      </p>

      <div className="code-layout">
        {/* Code Viewer */}
        <div className="code-viewer">
          {codeLines.map((item) => (
            <span 
              key={item.lineNum}
              className={`code-line ${selectedCodeLine === item.lineNum ? 'active' : ''}`}
              onClick={() => setSelectedCodeLine(item.lineNum)}
            >
              {item.code}
            </span>
          ))}
        </div>

        {/* Explanation Output */}
        <div className="explanation-detail-card">
          <span className="meta-pill">
            {codeLines[selectedCodeLine - 1].scope}
          </span>
          <h4>
            {codeLines[selectedCodeLine - 1].title}
          </h4>
          <p className="concept-desc" style={{ fontSize: '0.9rem' }}>
            {codeLines[selectedCodeLine - 1].desc}
          </p>
        </div>
      </div>
    </div>
  )
}

export default CodeExplainer
