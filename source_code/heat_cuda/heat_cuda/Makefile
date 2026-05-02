# Compiler: Using the NVIDIA CUDA Compiler (nvcc)
CC = nvcc

# -O2: Enables level 2 optimizations as required by the plan [cite: 1309]
# -arch=sm_86: Specifies the architecture for Ampere GPUs (e.g., RTX 30-series) 
CFLAGS = -O2 -arch=sm_86

# Target executable name
TARGET = heat_cuda

# Source files
SRC = heat_cuda.cu

# Default rule to build the program
all: $(TARGET)

$(TARGET): $(SRC)
	$(CC) $(CFLAGS) -o $(TARGET) $(SRC)

# Rule to remove the compiled executable
clean:
	rm -f $(TARGET)