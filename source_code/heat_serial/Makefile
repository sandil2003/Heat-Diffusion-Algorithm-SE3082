# Compiler to use
CC = gcc

CFLAGS = 

# Name of the output executable
TARGET = heat_serial

# Source file
SRC = heat_serial.c

# Default rule when you just type 'make'
all: $(TARGET)

# Rule to build the executable
$(TARGET): $(SRC)
	$(CC) $(CFLAGS) -o $(TARGET) $(SRC)

# Rule to clean up compiled files
clean:
	rm -f $(TARGET)