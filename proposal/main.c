#include <stdio.h>
#include <stdlib.h>
#include <math.h>

#define N 512
#define STEPS 1000
#define ALPHA 0.25

void initialize(double grid[N][N]) {
    for (int i = 0; i < N; i++)
        for (int j = 0; j < N; j++)
            grid[i][j] = 0.0;
    // Hot boundary on top edge
    for (int j = 0; j < N; j++)
        grid[0][j] = 100.0;
}

void step(double curr[N][N], double next[N][N]) {
    for (int i = 1; i < N - 1; i++) {
        for (int j = 1; j < N - 1; j++) {
            next[i][j] = curr[i][j] + ALPHA * (
                curr[i-1][j] + curr[i+1][j] +
                curr[i][j-1] + curr[i][j+1] -
                4.0 * curr[i][j]
            );
        }
    }
    // Preserve boundary conditions
    for (int j = 0; j < N; j++) next[0][j] = 100.0;
}

int main() {
    static double grid[N][N], next[N][N];
    initialize(grid);
    for (int s = 0; s < STEPS; s++) {
        step(grid, next);
        double (*tmp)[N] = (double (*)[N])grid;
        // Swap pointers via copy for static arrays
        for (int i = 0; i < N; i++)
            for (int j = 0; j < N; j++)
                grid[i][j] = next[i][j];
    }
    printf("Center temperature after %d steps: %.4f\n", STEPS, grid[N/2][N/2]);
    return 0;
}
