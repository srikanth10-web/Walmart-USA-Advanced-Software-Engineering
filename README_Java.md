# Power of Two Max Heap - Java Implementation

This repository contains a Java implementation of a novel data structure called the **Power of Two Max Heap**. This heap satisfies the heap property but uses a configurable number of children per parent node (2^branchingExponent instead of the traditional 2 children).

## Overview

The `PowerOfTwoMaxHeap<T>` class implements a max-heap where each parent node can have 2^branchingExponent children, where branchingExponent is a configurable parameter. This allows for benchmarking different heap configurations to find the optimal data structure for priority queue applications.

## Key Features

- **Configurable branching factor**: Each parent node has 2^branchingExponent children
- **Heap property maintenance**: Parent nodes are always greater than or equal to their children
- **Generic implementation**: Works with any type that implements `Comparable<T>`
- **Core operations**: `insert()` and `popMax()` methods for benchmarking
- **Comprehensive testing**: Full test suite covering edge cases and correctness
- **Performance benchmarking**: Tools to compare different branching exponents and dataset sizes

## Files

- `PowerOfTwoMaxHeap.java` - Main implementation of the PowerOfTwoMaxHeap class
- `PowerOfTwoMaxHeapTest.java` - Comprehensive test suite
- `PowerOfTwoMaxHeapBenchmark.java` - Performance benchmarking tools
- `PowerOfTwoMaxHeapDemo.java` - Demonstration and usage examples
- `README_Java.md` - This documentation file

## Implementation Details

### Core Methods

#### `insert(T value)`
- **Time Complexity**: O(log n) where n is the number of elements
- **Space Complexity**: O(1) amortized
- **Description**: Inserts a new value into the heap and maintains the heap property
- **Throws**: `IllegalArgumentException` if value is null

#### `popMax()`
- **Time Complexity**: O(log n) where n is the number of elements
- **Space Complexity**: O(1)
- **Description**: Removes and returns the maximum value from the heap
- **Throws**: `NoSuchElementException` if the heap is empty

### Helper Methods

- `getParentIndex(int childIndex)`: Calculates parent index for a given child
- `getChildIndices(int parentIndex)`: Returns all child indices for a given parent
- `heapifyUp(int nodeIndex)`: Restores heap property by moving a node up the tree
- `heapifyDown(int nodeIndex)`: Restores heap property by moving a node down the tree

### Utility Methods

- `peekMax()`: Returns the maximum value without removing it
- `size()`: Returns the number of elements in the heap
- `isEmpty()`: Checks if the heap is empty
- `getBranchingExponent()`: Returns the branching exponent used by this heap
- `getChildrenPerParent()`: Returns the number of children each parent node has
- `verifyHeapProperty()`: Verifies that the heap property is maintained (useful for debugging)

## Usage Examples

### Basic Usage

```java
import java.util.List;
import java.util.ArrayList;

// Create a binary heap (branchingExponent=1, 2 children per parent)
PowerOfTwoMaxHeap<Integer> heap = new PowerOfTwoMaxHeap<>(1);

// Insert values
heap.insert(10);
heap.insert(5);
heap.insert(15);
heap.insert(3);

// Get the maximum value
int maxVal = heap.popMax(); // Returns 15
```

### Different Branching Factors

```java
// Binary heap (2 children per parent)
PowerOfTwoMaxHeap<Integer> binaryHeap = new PowerOfTwoMaxHeap<>(1);

// 4-ary heap (4 children per parent)
PowerOfTwoMaxHeap<Integer> quadHeap = new PowerOfTwoMaxHeap<>(2);

// 8-ary heap (8 children per parent)
PowerOfTwoMaxHeap<Integer> octalHeap = new PowerOfTwoMaxHeap<>(3);
```

### Bulk Operations

```java
// Insert multiple values
Integer[] values = {50, 30, 70, 20, 40, 60, 80};
PowerOfTwoMaxHeap<Integer> heap = new PowerOfTwoMaxHeap<>(2);

for (Integer value : values) {
    heap.insert(value);
}

// Extract all values in descending order
List<Integer> sortedValues = new ArrayList<>();
while (!heap.isEmpty()) {
    sortedValues.add(heap.popMax());
}
// sortedValues will be [80, 70, 60, 50, 40, 30, 20]
```

### Generic Types

```java
// String heap
PowerOfTwoMaxHeap<String> stringHeap = new PowerOfTwoMaxHeap<>(1);
stringHeap.insert("zebra");
stringHeap.insert("apple");
stringHeap.insert("banana");

String maxString = stringHeap.popMax(); // Returns "zebra"

// Double heap
PowerOfTwoMaxHeap<Double> doubleHeap = new PowerOfTwoMaxHeap<>(2);
doubleHeap.insert(3.14);
doubleHeap.insert(2.71);
doubleHeap.insert(1.41);

Double maxDouble = doubleHeap.popMax(); // Returns 3.14
```

## Testing

Run the comprehensive test suite:

```bash
javac PowerOfTwoMaxHeap.java PowerOfTwoMaxHeapTest.java
java PowerOfTwoMaxHeapTest
```

The test suite covers:
- Basic operations with different branching exponents
- Heap property maintenance
- Edge cases (empty heap, single element, null values, etc.)
- Large datasets (1000 elements)
- Generic types (String, Double)
- Performance comparison between different configurations

## Benchmarking

### Quick Benchmark

```bash
javac PowerOfTwoMaxHeap.java PowerOfTwoMaxHeapBenchmark.java
java PowerOfTwoMaxHeapBenchmark quick
```

### Comprehensive Benchmark

```bash
javac PowerOfTwoMaxHeap.java PowerOfTwoMaxHeapBenchmark.java
java PowerOfTwoMaxHeapBenchmark
```

The benchmarking tool:
- Tests different branching exponents (1, 2, 3, 4)
- Tests different dataset sizes (100 to 10,000 elements)
- Measures insert and pop operation performance
- Provides statistical analysis (mean times)
- Identifies optimal configurations for different use cases

### Benchmark Output

The benchmark provides:
- Performance metrics for each branching exponent and dataset size
- Statistical analysis with mean execution times
- Identification of best-performing configurations
- Performance tradeoff analysis

## Demonstration

Run the demonstration to see usage examples:

```bash
javac PowerOfTwoMaxHeap.java PowerOfTwoMaxHeapDemo.java
java PowerOfTwoMaxHeapDemo
```

The demonstration shows:
- Basic usage examples
- Comparison between different branching exponents
- Heap property verification
- Generic type examples

## Performance Characteristics

### Time Complexity

- **Insert**: O(log n) - where n is the number of elements
- **Pop Max**: O(log n) - where n is the number of elements
- **Peek Max**: O(1) - constant time access to maximum value

### Space Complexity

- **Overall**: O(n) - linear space usage
- **Per operation**: O(1) amortized for insert, O(1) for pop

### Trade-offs by Branching Exponent

- **Lower branching exponents (1-2)**: Better for smaller datasets, more balanced trees
- **Higher branching exponents (3-4)**: Better for larger datasets, shallower trees
- **Optimal choice**: Depends on dataset size and access patterns

## Design Decisions

### Why 2^branchingExponent Children?

The choice of 2^branchingExponent children per parent provides:
1. **Flexibility**: Easy to experiment with different branching factors
2. **Predictable structure**: Maintains regular tree structure
3. **Cache efficiency**: Can be optimized for different cache line sizes
4. **Benchmarking capability**: Allows systematic performance comparison

### Performance Optimizations

The implementation includes several performance optimizations:
1. **Bit shifting**: Uses `1 << branchingExponent` for efficient power-of-2 calculation
2. **ArrayList**: Uses ArrayList for efficient dynamic resizing
3. **Minimal object creation**: Reuses objects where possible
4. **Efficient comparisons**: Uses `compareTo()` for generic type comparisons

### Error Handling

The implementation provides robust error handling:
1. **Null checks**: Prevents insertion of null values
2. **Empty heap checks**: Proper exceptions for operations on empty heaps
3. **Parameter validation**: Validates branching exponent in constructor
4. **Heap property verification**: Debug method to verify correctness

## Compilation and Execution

### Prerequisites

- Java 8 or higher
- Standard Java development tools (javac, java)

### Compilation

```bash
# Compile all Java files
javac *.java
```

### Execution

```bash
# Run tests
java PowerOfTwoMaxHeapTest

# Run benchmarks
java PowerOfTwoMaxHeapBenchmark quick
java PowerOfTwoMaxHeapBenchmark

# Run demonstration
java PowerOfTwoMaxHeapDemo
```

## Future Enhancements

Potential improvements for production use:
- **Custom comparators**: Support for custom ordering functions via `Comparator<T>`
- **Bulk operations**: Efficient batch insert/remove operations
- **Memory optimization**: Reduced memory overhead for large heaps
- **Concurrent access**: Thread-safe operations for multi-threaded environments
- **Persistence**: Save/load heap state for long-running applications
- **Iteration support**: Implement `Iterable<T>` for enhanced usability

## Contributing

When contributing to this implementation:
1. Ensure all tests pass
2. Add tests for new functionality
3. Update documentation for API changes
4. Run benchmarks to verify performance characteristics
5. Follow Java coding conventions and best practices

## License

This implementation is provided for the Walmart Shipping Department's internal use and benchmarking purposes. 