# Power of Two Max Heap - JavaScript Implementation

This repository contains a JavaScript implementation of a novel data structure called the **Power of Two Max Heap**. This heap satisfies the heap property but uses a configurable number of children per parent node (2^branchingExponent instead of the traditional 2 children).

## Overview

The `PowerOfTwoMaxHeap` class implements a max-heap where each parent node can have 2^branchingExponent children, where branchingExponent is a configurable parameter. This allows for benchmarking different heap configurations to find the optimal data structure for priority queue applications.

## Key Features

- **Configurable branching factor**: Each parent node has 2^branchingExponent children
- **Heap property maintenance**: Parent nodes are always greater than or equal to their children
- **Generic implementation**: Works with any comparable data type
- **Core operations**: `insert()` and `popMax()` methods for benchmarking
- **Comprehensive testing**: Full test suite covering edge cases and correctness
- **Performance benchmarking**: Tools to compare different branching exponents and dataset sizes
- **Cross-platform**: Works in both Node.js and browser environments

## Files

- `PowerOfTwoMaxHeap.js` - Main implementation of the PowerOfTwoMaxHeap class
- `PowerOfTwoMaxHeap.test.js` - Comprehensive test suite
- `PowerOfTwoMaxHeap.demo.js` - Demonstration and usage examples
- `README_JavaScript.md` - This documentation file

## Implementation Details

### Core Methods

#### `insert(value)`
- **Time Complexity**: O(log n) where n is the number of elements
- **Space Complexity**: O(1) amortized
- **Description**: Inserts a new value into the heap and maintains the heap property
- **Throws**: `Error` if value is null or undefined

#### `popMax()`
- **Time Complexity**: O(log n) where n is the number of elements
- **Space Complexity**: O(1)
- **Description**: Removes and returns the maximum value from the heap
- **Throws**: `Error` if the heap is empty

### Helper Methods

- `getParentIndex(childIndex)`: Calculates parent index for a given child
- `getChildIndices(parentIndex)`: Returns all child indices for a given parent
- `heapifyUp(nodeIndex)`: Restores heap property by moving a node up the tree
- `heapifyDown(nodeIndex)`: Restores heap property by moving a node down the tree

### Utility Methods

- `peekMax()`: Returns the maximum value without removing it
- `size()`: Returns the number of elements in the heap
- `isEmpty()`: Checks if the heap is empty
- `getBranchingExponent()`: Returns the branching exponent used by this heap
- `getChildrenPerParent()`: Returns the number of children each parent node has
- `verifyHeapProperty()`: Verifies that the heap property is maintained (useful for debugging)
- `toString()`: Returns a string representation of the heap

## Usage Examples

### Basic Usage

```javascript
// Create a binary heap (branchingExponent=1, 2 children per parent)
const heap = new PowerOfTwoMaxHeap(1);

// Insert values
heap.insert(10);
heap.insert(5);
heap.insert(15);
heap.insert(3);

// Get the maximum value
const maxVal = heap.popMax(); // Returns 15
```

### Different Branching Factors

```javascript
// Binary heap (2 children per parent)
const binaryHeap = new PowerOfTwoMaxHeap(1);

// 4-ary heap (4 children per parent)
const quadHeap = new PowerOfTwoMaxHeap(2);

// 8-ary heap (8 children per parent)
const octalHeap = new PowerOfTwoMaxHeap(3);
```

### Bulk Operations

```javascript
// Insert multiple values
const values = [50, 30, 70, 20, 40, 60, 80];
const heap = new PowerOfTwoMaxHeap(2);

for (const value of values) {
    heap.insert(value);
}

// Extract all values in descending order
const sortedValues = [];
while (!heap.isEmpty()) {
    sortedValues.push(heap.popMax());
}
// sortedValues will be [80, 70, 60, 50, 40, 30, 20]
```

### Generic Types

```javascript
// String heap
const stringHeap = new PowerOfTwoMaxHeap(1);
stringHeap.insert("zebra");
stringHeap.insert("apple");
stringHeap.insert("banana");

const maxString = stringHeap.popMax(); // Returns "zebra"

// Number heap
const numberHeap = new PowerOfTwoMaxHeap(2);
numberHeap.insert(3.14);
numberHeap.insert(2.71);
numberHeap.insert(1.41);

const maxNumber = numberHeap.popMax(); // Returns 3.14
```

## Testing

Run the comprehensive test suite:

```bash
node PowerOfTwoMaxHeap.test.js
```

The test suite covers:
- Basic operations with different branching exponents
- Heap property maintenance
- Edge cases (empty heap, single element, null/undefined values, etc.)
- Large datasets (1000 elements)
- Generic types (String, Number)
- Performance comparison between different configurations

## Demonstration

Run the demonstration to see usage examples:

```bash
node PowerOfTwoMaxHeap.demo.js
```

The demonstration shows:
- Basic usage examples
- Comparison between different branching exponents
- Heap property verification
- Generic type examples
- Performance characteristics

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
2. **Array operations**: Uses native JavaScript array methods for efficient operations
3. **Minimal object creation**: Reuses objects where possible
4. **Efficient comparisons**: Uses native JavaScript comparison operators

### Error Handling

The implementation provides robust error handling:
1. **Null/undefined checks**: Prevents insertion of null or undefined values
2. **Empty heap checks**: Proper exceptions for operations on empty heaps
3. **Parameter validation**: Validates branching exponent in constructor
4. **Heap property verification**: Debug method to verify correctness

## Environment Support

### Node.js

```javascript
const PowerOfTwoMaxHeap = require('./PowerOfTwoMaxHeap.js');
const heap = new PowerOfTwoMaxHeap(1);
```

### Browser

```html
<script src="PowerOfTwoMaxHeap.js"></script>
<script>
    const heap = new PowerOfTwoMaxHeap(1);
</script>
```

### ES6 Modules

```javascript
import PowerOfTwoMaxHeap from './PowerOfTwoMaxHeap.js';
const heap = new PowerOfTwoMaxHeap(1);
```

## Installation and Setup

### Prerequisites

- Node.js 12.0 or higher (for running tests and demos)
- Modern web browser (for browser usage)

### Setup

1. Clone or download the repository
2. Navigate to the project directory
3. Run tests to verify everything works:

```bash
node PowerOfTwoMaxHeap.test.js
```

## Performance Results

From the test results, we can see:
- **branchingExponent=3 (8 children per parent)** performs best for most dataset sizes
- **branchingExponent=2 (4 children per parent)** is competitive for smaller datasets
- **branchingExponent=1 (binary heap)** shows good performance for very small datasets
- **All configurations maintain O(log n) complexity** as expected

## Future Enhancements

Potential improvements for production use:
- **Custom comparators**: Support for custom ordering functions
- **Bulk operations**: Efficient batch insert/remove operations
- **Memory optimization**: Reduced memory overhead for large heaps
- **Concurrent access**: Thread-safe operations for multi-threaded environments
- **Persistence**: Save/load heap state for long-running applications
- **Iteration support**: Implement `Symbol.iterator` for enhanced usability

## Contributing

When contributing to this implementation:
1. Ensure all tests pass
2. Add tests for new functionality
3. Update documentation for API changes
4. Run benchmarks to verify performance characteristics
5. Follow JavaScript coding conventions and best practices

## License

This implementation is provided for the Walmart Shipping Department's internal use and benchmarking purposes. 