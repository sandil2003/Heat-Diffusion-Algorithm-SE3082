# SE3082 – Parallel Computing Assignment 03
## 2D Heat Diffusion Solver (5-point stencil computation)

![C](https://img.shields.io/badge/C-00599C?style=for-the-badge&logo=c&logoColor=white)
![OpenMP](https://img.shields.io/badge/OpenMP-FF8C00?style=for-the-badge&logo=openmp&logoColor=white)
![MPI](https://img.shields.io/badge/MPI-00599C?style=for-the-badge&logo=apache-spark&logoColor=white)
![CUDA](https://img.shields.io/badge/CUDA-76B900?style=for-the-badge&logo=nvidia&logoColor=white)

This project implements a **2D Heat Diffusion Solver** using a 5-point stencil computation. The primary objective is to evaluate and compare the performance characteristics across **Serial**, **OpenMP**, **MPI**, and **CUDA** implementations.


---

### 1. Project Overview
- **Algorithm**: 2D Heat Diffusion Solver (5-point stencil computation).
- **Objective**: Quantitative performance comparison of various parallelization technologies.

### 2. Directory Structure
*Note: This structure is organized to facilitate easy navigation for evaluation.*

- **`source_code/`**: Contains subdirectories for Serial, OpenMP, MPI, and CUDA implementations.
- **`screenshots/`**: Visual proof of execution, terminal outputs, and performance benchmarks.
- **`report/`**: The comprehensive 3-4 page PDF analysis (Part C).
- **`data/`**: Benchmark results, timing logs, and verification data.

### 3. Environment Specifications
The benchmarks and tests were conducted in the following environment:

| Component | Specification |
| :--- | :--- |
| **Hardware** | Intel Core i5-1035G1 CPU (4 Cores, 8 Threads) |
| **RAM** | 16 GB DDR4 |
| **GPU** | NVIDIA GeForce MX230 |
| **OS** | Windows 11 / WSL (Ubuntu) |

### 4. Compilation Instructions
Each implementation can be built using the provided **Makefiles** within their respective subdirectories.

#### General Command
```bash
make
```

#### Manual Compilation Flags
If compiling manually, use the following commands:

- **Serial**: 
  ```bash
  gcc -O2 -o heat_serial heat_serial.c
  ```
- **OpenMP**: 
  ```bash
  gcc -O2 -fopenmp -o heat_openmp heat_openmp.c
  ```
- **MPI**: 
  ```bash
  mpicc -O2 -o heat_mpi heat_mpi.c
  ```
- **CUDA**: 
  ```bash
  nvcc -O2 -arch=sm_86 -o heat_cuda heat_cuda.cu
  ```

### 5. Execution Instructions
Detailed instructions for running benchmarks for each technology:

| Technology | Execution Command | Notes |
| :--- | :--- | :--- |
| **Serial** | `./heat_serial` | Baseline execution. |
| **OpenMP** | `./heat_openmp <thread_count>` | e.g., `./heat_openmp 4` |
| **MPI** | `mpirun -np <process_count> ./heat_mpi` | e.g., `mpirun -np 4 ./heat_mpi` |
| **CUDA** | `./heat_cuda` | Check `BLOCK_SIZE` in source before recompiling if needed. |

---
*Created for SE3082 - Parallel Computing Module.*
