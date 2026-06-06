import React, { useState } from 'react'

function MpiCodeExplainer() {
  const [selectedCodeLine, setSelectedCodeLine] = useState(11) // Default to first MPI_Sendrecv line

  const codeLines = [
    {
      lineNum: 1,
      code: "int main(int argc, char** argv) {",
      title: "Main Function entry point",
      scope: "C Syntax",
      desc: "Standard C program entry point, accepting command line arguments which are passed to the MPI setup routines."
    },
    {
      lineNum: 2,
      code: "    int rank, size;",
      title: "Process Identifiers",
      scope: "Variables",
      desc: "'rank' will hold the unique ID of the process (0 to size-1). 'size' will hold the total process count."
    },
    {
      lineNum: 3,
      code: "    MPI_Init(&argc, &argv);",
      title: "MPI Environment Setup",
      scope: "MPI Routine",
      desc: "Initializes the Message Passing Interface environment. Sets up communication fabrics and constructs the main MPI_COMM_WORLD communicator."
    },
    {
      lineNum: 4,
      code: "    MPI_Comm_rank(MPI_COMM_WORLD, &rank);",
      title: "Get Process ID (Rank)",
      scope: "MPI Routine",
      desc: "Fetches the rank (numeric ID) of the calling process inside the communicator pool. Rank 0 is designated as the master process."
    },
    {
      lineNum: 5,
      code: "    MPI_Comm_size(MPI_COMM_WORLD, &size);",
      title: "Get Total Processes Count",
      scope: "MPI Routine",
      desc: "Fetches total number of active processes running in parallel inside the MPI session (e.g. 4 processes)."
    },
    {
      lineNum: 6,
      code: "    int rows_per_proc = N / size;",
      title: "Calculate Process Chunk Size",
      scope: "Parallel Math",
      desc: "Divides grid height (1024) by process size. If we run 4 processes, each receives 256 rows to calculate."
    },
    {
      lineNum: 7,
      code: "    int start_row = rank * rows_per_proc;",
      title: "Calculate Offset Index",
      scope: "Parallel Math",
      desc: "Finds the global row offset for this process. Rank 0 starts at row 0, Rank 1 starts at row 256, and so on."
    },
    {
      lineNum: 8,
      code: "    double (*local_T)[N] = (double (*)[N])malloc((rows_per_proc + 2) * sizeof(*local_T));",
      title: "Ghost Row Memory Allocation",
      scope: "Memory Swap",
      desc: "Allocates memory for process rows PLUS 2 extra rows: one top ghost row (index 0) and one bottom ghost row (index rows_per_proc + 1) to store neighboring processes' boundary values."
    },
    {
      lineNum: 9,
      code: "        int top_neighbor = (rank == 0) ? MPI_PROC_NULL : rank - 1;",
      title: "Find Top Neighbor Rank",
      scope: "Communication Setup",
      desc: "Determines which process sits above. Rank 0 has no top neighbor, so it targets MPI_PROC_NULL (no-op transmission)."
    },
    {
      lineNum: 10,
      code: "        int bottom_neighbor = (rank == size - 1) ? MPI_PROC_NULL : rank + 1;",
      title: "Find Bottom Neighbor Rank",
      scope: "Communication Setup",
      desc: "Determines which process sits below. The last rank has no neighbor, targeting MPI_PROC_NULL."
    },
    {
      lineNum: 11,
      code: "        MPI_Sendrecv(&local_T[1][0], N, MPI_DOUBLE, top_neighbor, 0,",
      title: "Send Upper Row UP",
      scope: "MPI Communication",
      desc: "Sends the top active computed row (index 1) to the process rank above (top_neighbor) using tag 0."
    },
    {
      lineNum: 12,
      code: "            &local_T[rows_per_proc + 1][0], N, MPI_DOUBLE, bottom_neighbor, 0,",
      title: "Receive Bottom Ghost Row",
      scope: "MPI Communication",
      desc: "Simultaneously receives the boundary row from the bottom process into its bottom ghost row storage (index rows_per_proc + 1)."
    },
    {
      lineNum: 13,
      code: "        MPI_Sendrecv(&local_T[rows_per_proc][0], N, MPI_DOUBLE, bottom_neighbor, 1,",
      title: "Send Lower Row DOWN",
      scope: "MPI Communication",
      desc: "Sends the lowest active computed row (index rows_per_proc) to the bottom_neighbor using tag 1."
    },
    {
      lineNum: 14,
      code: "            &local_T[0][0], N, MPI_DOUBLE, top_neighbor, 1,",
      title: "Receive Top Ghost Row",
      scope: "MPI Communication",
      desc: "Simultaneously receives the boundary row from the upper process into its top ghost row buffer (index 0)."
    },
    {
      lineNum: 15,
      code: "    MPI_Gather(&local_T[1][0], rows_per_proc * N, MPI_DOUBLE,",
      title: "Collect Grid Data",
      scope: "MPI Collective",
      desc: "Gathers active rows from all ranks. Each process sends its local block, which Rank 0 receives and gathers sequentially into full_grid."
    },
    {
      lineNum: 16,
      code: "    MPI_Finalize();",
      title: "MPI Environment Cleanup",
      scope: "MPI Routine",
      desc: "Cleans up resources, closes network communication connections, and safely terminates parallel process runtime."
    }
  ]

  return (
    <div className="code-walkthrough-section">
      <h2>Interactive MPI Code Explainer</h2>
      <p style={{ color: 'var(--text-secondary)', margin: '0 0 20px 0' }}>
        Click on any line of the MPI C implementation to understand how distributed memory and halo exchange routines operate.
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
          <span className="meta-pill" style={{ backgroundColor: 'rgba(245, 158, 11, 0.08)', color: 'var(--color-yellow)' }}>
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

export default MpiCodeExplainer
