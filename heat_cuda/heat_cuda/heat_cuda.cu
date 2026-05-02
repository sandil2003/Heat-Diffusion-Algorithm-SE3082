#include <stdio.h>
#include <stdlib.h>
#include <cuda_runtime.h>

#define N 1024
#define STEPS 500
#define ALPHA 0.25
#define BLOCK_SIZE 32

// CUDA Kernel for the 2D Heat Diffusion Stencil
__global__ void heat_kernel(double* T, double* T_new, int n, double alpha) {
    // Calculate global thread indices
    int i = blockIdx.y * blockDim.y + threadIdx.y;
    int j = blockIdx.x * blockDim.x + threadIdx.x;

    // Apply the 5-point stencil only to internal cells (skip boundaries)
    if (i > 0 && i < n - 1 && j > 0 && j < n - 1) {
        T_new[i * n + j] = T[i * n + j] + alpha * (
            T[(i + 1) * n + j] + T[(i - 1) * n + j] +
            T[i * n + (j + 1)] + T[i * n + (j - 1)] - 4.0 * T[i * n + j]
            );
    }
}

void initialize(double* T) {
    for (int i = 0; i < N; i++) {
        for (int j = 0; j < N; j++) {
            T[i * N + j] = 0.0;
        }
    }
    T[(N / 2) * N + (N / 2)] = 1000.0; // hot spot in the center
}

int main() {
    // 1. Allocate Host Memory (Flattened 1D array for contiguous memory)
    size_t size = N * N * sizeof(double);
    double* h_T = (double*)malloc(size);

    // Initialize the grid on the host
    initialize(h_T);

    // 2. Allocate Device Memory
    double* d_T, * d_T_new;
    cudaMalloc((void**)&d_T, size);
    cudaMalloc((void**)&d_T_new, size);

    // 3. Copy initial state from Host to Device
    cudaMemcpy(d_T, h_T, size, cudaMemcpyHostToDevice);
    // Copy to d_T_new as well to ensure boundary cells are zeroed out
    cudaMemcpy(d_T_new, h_T, size, cudaMemcpyHostToDevice);

    // 4. Configure the Execution Grid
    dim3 block(BLOCK_SIZE, BLOCK_SIZE);
    dim3 grid(N / BLOCK_SIZE, N / BLOCK_SIZE);

    // 5. Setup CUDA Events for high-precision timing
    cudaEvent_t start, stop;
    cudaEventCreate(&start);
    cudaEventCreate(&stop);

    // Start timing
    cudaEventRecord(start);

    // 6. Simulation Loop
    for (int t = 0; t < STEPS; t++) {
        // Launch Kernel
        heat_kernel << <grid, block >> > (d_T, d_T_new, N, ALPHA);

        // Wait for all threads to finish this step before swapping
        cudaDeviceSynchronize();

        // Pointer Swap (Double-Buffering on the GPU)
        double* tmp = d_T;
        d_T = d_T_new;
        d_T_new = tmp;
    }

    // Stop timing
    cudaEventRecord(stop);
    cudaEventSynchronize(stop);

    float milliseconds = 0;
    cudaEventElapsedTime(&milliseconds, start, stop);

    // 7. Copy results back to host for verification
    cudaMemcpy(h_T, d_T, size, cudaMemcpyDeviceToHost);

    printf("CUDA execution time (Block Size %dx%d): %.4f seconds\n", BLOCK_SIZE, BLOCK_SIZE, milliseconds / 1000.0);

    // Cleanup
    cudaFree(d_T);
    cudaFree(d_T_new);
    free(h_T);
    cudaEventDestroy(start);
    cudaEventDestroy(stop);

    return 0;
}