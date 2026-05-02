#include <stdio.h>
#include <stdlib.h>
#include <mpi.h>

#define N 1024
#define STEPS 500
#define ALPHA 0.25

int main(int argc, char** argv) {
    int rank, size;
    MPI_Init(&argc, &argv);
    MPI_Comm_rank(MPI_COMM_WORLD, &rank);
    MPI_Comm_size(MPI_COMM_WORLD, &size);

    // 1. Row Decomposition Logic 
    int rows_per_proc = N / size;
    int start_row = rank * rows_per_proc;

    double (*local_T)[N] = (double (*)[N])malloc((rows_per_proc + 2) * sizeof(*local_T));
    double (*local_T_new)[N] = (double (*)[N])malloc((rows_per_proc + 2) * sizeof(*local_T_new));

    // Initialize local data 
    for (int i = 0; i < rows_per_proc + 2; i++) {
        for (int j = 0; j < N; j++) {
            local_T[i][j] = 0.0;
        }
    }

    // Set the hot spot if it falls within this process's range 
    if (N / 2 >= start_row && N / 2 < (start_row + rows_per_proc)) {
        local_T[(N / 2 - start_row) + 1][N / 2] = 1000.0;
    }

    double start_time = MPI_Wtime();

    for (int t = 0; t < STEPS; t++) {
        int top_neighbor = (rank == 0) ? MPI_PROC_NULL : rank - 1;
        int bottom_neighbor = (rank == size - 1) ? MPI_PROC_NULL : rank + 1;

        // Everyone sends their top row UP, and receives into their bottom ghost row from BELOW
        MPI_Sendrecv(&local_T[1][0], N, MPI_DOUBLE, top_neighbor, 0,
            &local_T[rows_per_proc + 1][0], N, MPI_DOUBLE, bottom_neighbor, 0,
            MPI_COMM_WORLD, MPI_STATUS_IGNORE);

        // Everyone sends their bottom row DOWN, and receives into their top ghost row from ABOVE
        MPI_Sendrecv(&local_T[rows_per_proc][0], N, MPI_DOUBLE, bottom_neighbor, 1,
            &local_T[0][0], N, MPI_DOUBLE, top_neighbor, 1,
            MPI_COMM_WORLD, MPI_STATUS_IGNORE);

        // 3. Stencil Computation using 5-point stencil 
        for (int i = 1; i <= rows_per_proc; i++) {
            int global_i = start_row + i - 1;
            if (global_i == 0 || global_i == N - 1) continue; 

            for (int j = 1; j < N - 1; j++) {
                local_T_new[i][j] = local_T[i][j] + ALPHA * (
                    local_T[i + 1][j] + local_T[i - 1][j] +
                    local_T[i][j + 1] + local_T[i][j - 1] - 4.0 * local_T[i][j]);
            }
        }

        for (int i = 1; i <= rows_per_proc; i++) {
            for (int j = 1; j < N - 1; j++) {
                local_T[i][j] = local_T_new[i][j];
            }
        }
    }

    double end_time = MPI_Wtime();

    // 5. Gather results to Rank 0 
    double* full_grid = NULL;
    if (rank == 0) full_grid = (double*)malloc(N * N * sizeof(double));

    MPI_Gather(&local_T[1][0], rows_per_proc * N, MPI_DOUBLE,
        full_grid, rows_per_proc * N, MPI_DOUBLE, 0, MPI_COMM_WORLD);

    if (rank == 0) {
        printf("MPI processes: %d | Time: %.4f seconds\n", size, end_time - start_time);
        free(full_grid);
    }

    free(local_T);
    free(local_T_new);
    MPI_Finalize();
    return 0;
}