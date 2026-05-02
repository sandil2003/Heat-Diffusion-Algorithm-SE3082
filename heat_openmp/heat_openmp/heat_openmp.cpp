#include <stdio.h>
#include <stdlib.h>
#include <omp.h>
#include <math.h>

#define N 1024
#define STEPS 500
#define ALPHA 0.25

double T[N][N], T_new[N][N];

// Initialize the grid with a central hot spot
void initialize() {
    for (int i = 0; i < N; i++) {
        for (int j = 0; j < N; j++) {
            T[i][j] = 0.0;
        }
    }
    T[N / 2][N / 2] = 1000.0;
}

void step_openmp() {
    int i, j;

    // Parallelize the computation loop
#pragma omp parallel for private(i, j) shared(T, T_new) schedule(dynamic)
    for (i = 1; i < N - 1; i++) {
        for (j = 1; j < N - 1; j++) {
            T_new[i][j] = T[i][j] + ALPHA * (
                T[i + 1][j] + T[i - 1][j] + T[i][j + 1] + T[i][j - 1] - 4.0 * T[i][j]
                );
        }
    }

    // Parallelize the copy-back loop
#pragma omp parallel for private(i, j) shared(T, T_new) schedule(dynamic)
    for (i = 1; i < N - 1; i++) {
        for (j = 1; j < N - 1; j++) {
            T[i][j] = T_new[i][j];
        }
    }
}

int main(int argc, char** argv) {
    // Determine thread count from command line or default to 4
    int threads = (argc > 1) ? atoi(argv[1]) : 4;
    omp_set_num_threads(threads);

    initialize();

    double start = omp_get_wtime();

    for (int t = 0; t < STEPS; t++) {
        step_openmp();
    }

    double end = omp_get_wtime();

    printf("Threads: %d | Time: %.4f seconds\n", threads, end - start);

    return 0;
}