# Compiler
CC = gcc

# -O2: Enables Level 2 optimization as required by the assignment plan
# -fopenmp: Tells the compiler to process the #pragma omp directives
CFLAGS = -O2 -fopenmp

# Target executable name
TARGET = heat_openmp

# Source files
SRC = heat_openmp.c

# Default rule to build the program
all: $(TARGET)

$(TARGET): $(SRC)
	$(CC) $(CFLAGS) -o $(TARGET) $(SRC)

# Rule to remove the compiled executable
clean:
	rm -f $(TARGET)