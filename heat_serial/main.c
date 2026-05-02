#include <stdio.h>
#include <stdlib.h>
#include <time.h>

#define N 1024
#define STEPS 500
#define ALPHA 0.25

double T[N][N], T_new[N][N];

void initialize() {
    for (int i = 0; i < N; i++) {
        for (int j = 0; j < N; j++) {
            T[i][j] = 0.0;
        }
    }
    T[N/2][N/2] = 1000.0; // hot spot
}

void step() {
    for (int i = 1; i < N-1; i++) {
        for (int j = 1; j < N-1; j++) {
            T_new[i][j] = T[i][j] + ALPHA * (T[i+1][j] + T[i-1][j] + T[i][j+1] + T[i][j-1] - 4*T[i][j]);
        }
    }

    for (int i = 1; i < N-1; i++) {
        for (int j = 1; j < N-1; j++) {
            T[i][j] = T_new[i][j];
        }
    }
}

int main() {
    initialize();
    clock_t start = clock();

    for (int t = 0; t < STEPS; t++) {
        step();
    }

    double elapsed = (double)(clock()-start)/CLOCKS_PER_SEC;
    printf("Serial time: %.4f seconds\n", elapsed);

    return 0;
}
