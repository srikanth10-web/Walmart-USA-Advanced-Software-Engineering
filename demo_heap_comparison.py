#!/usr/bin/env python3
"""
Demonstration script showing the differences between modified heaps with different x values.
This helps visualize how the heap structure changes and affects performance.
"""

from modified_heap import ModifiedHeap
import time
import random


def visualize_heap_structure(heap, title):
    """Visualize the heap structure in a tree-like format."""
    print(f"\n{title}")
    print("=" * 50)
    
    if heap.is_empty():
        print("Empty heap")
        return
    
    # Simple tree visualization
    def print_level(level_start, level_size, level_num):
        if level_start >= len(heap.heap):
            return
        
        level_end = min(level_start + level_size, len(heap.heap))
        level_values = heap.heap[level_start:level_end]
        
        indent = "  " * level_num
        print(f"{indent}Level {level_num}: {level_values}")
        
        # Calculate next level
        next_level_start = level_start + level_size
        next_level_size = level_size * heap.children_per_parent
        print_level(next_level_start, next_level_size, level_num + 1)
    
    print_level(0, 1, 0)


def compare_heap_operations(x_values, dataset_size=20):
    """Compare heap operations across different x values."""
    print(f"\nHeap Operation Comparison (Dataset size: {dataset_size})")
    print("=" * 70)
    
    # Generate test data
    random.seed(42)  # For reproducible results
    test_data = [random.randint(1, 100) for _ in range(dataset_size)]
    
    results = {}
    
    for x in x_values:
        print(f"\n--- Testing x={x} (2^{x} = {2**x} children per parent) ---")
        
        # Create heap and measure insert time
        heap = ModifiedHeap(x=x)
        start_time = time.time()
        
        for value in test_data:
            heap.insert(value)
        
        insert_time = time.time() - start_time
        
        # Visualize structure
        visualize_heap_structure(heap, f"Heap structure after inserting {len(test_data)} values")
        
        # Measure pop time
        start_time = time.time()
        popped_values = []
        
        while not heap.is_empty():
            popped_values.append(heap.pop_max())
        
        pop_time = time.time() - start_time
        
        # Store results
        results[x] = {
            'insert_time': insert_time,
            'pop_time': pop_time,
            'total_time': insert_time + pop_time,
            'popped_values': popped_values
        }
        
        print(f"Insert time: {insert_time*1000:.2f} ms")
        print(f"Pop time: {pop_time*1000:.2f} ms")
        print(f"Total time: {(insert_time + pop_time)*1000:.2f} ms")
        print(f"Values popped in order: {popped_values[:10]}{'...' if len(popped_values) > 10 else ''}")
    
    return results


def analyze_performance_tradeoffs(results):
    """Analyze the performance tradeoffs between different x values."""
    print(f"\nPerformance Analysis")
    print("=" * 50)
    
    print(f"{'X Value':<8} {'Children/Parent':<15} {'Insert (ms)':<12} {'Pop (ms)':<12} {'Total (ms)':<12}")
    print("-" * 60)
    
    for x in sorted(results.keys()):
        data = results[x]
        print(f"{x:<8} {2**x:<15} "
              f"{data['insert_time']*1000:<12.2f} "
              f"{data['pop_time']*1000:<12.2f} "
              f"{data['total_time']*1000:<12.2f}")
    
    # Find best performers
    best_insert = min(results.items(), key=lambda x: x[1]['insert_time'])
    best_pop = min(results.items(), key=lambda x: x[1]['pop_time'])
    best_total = min(results.items(), key=lambda x: x[1]['total_time'])
    
    print(f"\nBest Performance:")
    print(f"  Fastest Insert: x={best_insert[0]} ({best_insert[1]['insert_time']*1000:.2f} ms)")
    print(f"  Fastest Pop: x={best_pop[0]} ({best_pop[1]['pop_time']*1000:.2f} ms)")
    print(f"  Fastest Total: x={best_total[0]} ({best_total[1]['total_time']*1000:.2f} ms)")


def demonstrate_heap_property():
    """Demonstrate that the heap property is maintained."""
    print(f"\nHeap Property Verification")
    print("=" * 40)
    
    heap = ModifiedHeap(x=2)
    values = [50, 30, 70, 20, 40, 60, 80, 10, 25, 35]
    
    for value in values:
        heap.insert(value)
    
    print("Heap after inserting values:")
    print(f"Heap array: {heap.heap}")
    
    # Verify heap property
    violations = []
    for i in range(len(heap.heap)):
        parent = heap.heap[i]
        children = heap._child_indices(i)
        
        for child_index in children:
            if parent < heap.heap[child_index]:
                violations.append((i, child_index, parent, heap.heap[child_index]))
    
    if violations:
        print("❌ Heap property violations found:")
        for parent_idx, child_idx, parent_val, child_val in violations:
            print(f"  Parent[{parent_idx}]={parent_val} < Child[{child_idx}]={child_val}")
    else:
        print("✅ Heap property maintained correctly!")
    
    # Show parent-child relationships
    print(f"\nParent-Child Relationships:")
    for i in range(len(heap.heap)):
        children = heap._child_indices(i)
        if children:
            print(f"  Parent[{i}]={heap.heap[i]} -> Children{children}={[heap.heap[j] for j in children]}")


def main():
    """Main demonstration function."""
    print("Modified Heap Implementation Demonstration")
    print("=" * 50)
    print("This demonstration shows how different x values affect heap structure and performance.")
    
    # Test different x values
    x_values = [1, 2, 3]
    
    # Compare operations
    results = compare_heap_operations(x_values, dataset_size=15)
    
    # Analyze performance
    analyze_performance_tradeoffs(results)
    
    # Demonstrate heap property
    demonstrate_heap_property()
    
    print(f"\n" + "=" * 50)
    print("Key Insights:")
    print("1. Higher x values create shallower trees with more children per parent")
    print("2. Performance varies based on dataset size and access patterns")
    print("3. The heap property is always maintained regardless of x value")
    print("4. Optimal x value depends on your specific use case and data characteristics")


if __name__ == "__main__":
    main() 