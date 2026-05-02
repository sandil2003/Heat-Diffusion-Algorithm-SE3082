# Compiler: Using mpicc for distributed memory parallelization
CC = mpicc

# -O2: Enables Level 2 optimization for competitive benchmarking
CFLAGS = -O2

# Target executable name
TARGET = heat_mpi

# Source files
SRC = heat_mpi.c

# Default rule to build the program
all: $(TARGET)

$(TARGET): $(SRC)
	$(CC) $(CFLAGS) -o $(TARGET) $(SRC)

# Rule to remove the compiled executable
clean:
	rm -f $(TARGET)