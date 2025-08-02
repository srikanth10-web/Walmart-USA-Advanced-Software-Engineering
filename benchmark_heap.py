import time
import random
import statistics
from modified_heap import ModifiedHeap


def benchmark_heap_operations(x_values, dataset_sizes, num_trials=5):
    """
    Benchmark heap operations with different x values and dataset sizes.
    
    Args:
        x_values (list): List of x values to test
        dataset_sizes (list): List of dataset sizes to test
        num_trials (int): Number of trials for each configuration
    
    Returns:
        dict: Benchmark results
    """
    results = {}
    
    for x in x_values:
        results[x] = {}
        
        for size in dataset_sizes:
            insert_times = []
            pop_times = []
            
            for trial in range(num_trials):
                # Generate random dataset
                data = [random.randint(1, 10000) for _ in range(size)]
                
                # Benchmark insert operations
                heap = ModifiedHeap(x=x)
                start_time = time.time()
                
                for value in data:
                    heap.insert(value)
                
                insert_time = time.time() - start_time
                insert_times.append(insert_time)
                
                # Benchmark pop operations
                start_time = time.time()
                
                while not heap.is_empty():
                    heap.pop_max()
                
                pop_time = time.time() - start_time
                pop_times.append(pop_time)
            
            # Calculate statistics
            results[x][size] = {
                'insert_mean': statistics.mean(insert_times),
                'insert_std': statistics.stdev(insert_times) if len(insert_times) > 1 else 0,
                'pop_mean': statistics.mean(pop_times),
                'pop_std': statistics.stdev(pop_times) if len(pop_times) > 1 else 0,
                'total_mean': statistics.mean([i + p for i, p in zip(insert_times, pop_times)]),
                'total_std': statistics.stdev([i + p for i, p in zip(insert_times, pop_times)]) if len(insert_times) > 1 else 0
            }
    
    return results


def print_benchmark_results(results):
    """Print benchmark results in a formatted table."""
    print("Modified Heap Performance Benchmark Results")
    print("=" * 80)
    
    # Get all dataset sizes
    all_sizes = set()
    for x_data in results.values():
        all_sizes.update(x_data.keys())
    
    sizes = sorted(all_sizes)
    
    # Print header
    print(f"{'X Value':<8} {'Size':<8} {'Insert (ms)':<15} {'Pop (ms)':<15} {'Total (ms)':<15}")
    print("-" * 80)
    
    # Print results
    for x in sorted(results.keys()):
        for size in sizes:
            if size in results[x]:
                data = results[x][size]
                print(f"{x:<8} {size:<8} "
                      f"{data['insert_mean']*1000:>8.2f}±{data['insert_std']*1000:>4.2f} "
                      f"{data['pop_mean']*1000:>8.2f}±{data['pop_std']*1000:>4.2f} "
                      f"{data['total_mean']*1000:>8.2f}±{data['total_std']*1000:>4.2f}")


def analyze_performance_tradeoffs(results):
    """Analyze performance tradeoffs between different x values."""
    print("\nPerformance Analysis")
    print("=" * 50)
    
    # Find the best performing x value for each metric
    best_insert = {}
    best_pop = {}
    best_total = {}
    
    for size in set().union(*[set(x_data.keys()) for x_data in results.values()]):
        insert_perf = {x: results[x][size]['insert_mean'] for x in results if size in results[x]}
        pop_perf = {x: results[x][size]['pop_mean'] for x in results if size in results[x]}
        total_perf = {x: results[x][size]['total_mean'] for x in results if size in results[x]}
        
        best_insert[size] = min(insert_perf.items(), key=lambda x: x[1])
        best_pop[size] = min(pop_perf.items(), key=lambda x: x[1])
        best_total[size] = min(total_perf.items(), key=lambda x: x[1])
    
    print("Best performing x values by dataset size:")
    print(f"{'Size':<8} {'Best Insert':<12} {'Best Pop':<12} {'Best Total':<12}")
    print("-" * 50)
    
    for size in sorted(best_insert.keys()):
        print(f"{size:<8} {best_insert[size][0]:<12} {best_pop[size][0]:<12} {best_total[size][0]:<12}")


def run_comprehensive_benchmark():
    """Run a comprehensive benchmark with various configurations."""
    print("Starting Modified Heap Benchmark...")
    print("This will test different x values and dataset sizes to find optimal performance.")
    print()
    
    # Test configurations
    x_values = [1, 2, 3, 4]  # 2, 4, 8, 16 children per parent
    dataset_sizes = [100, 500, 1000, 5000, 10000]
    
    print(f"Testing x values: {x_values} (2^x children per parent)")
    print(f"Testing dataset sizes: {dataset_sizes}")
    print(f"Number of trials per configuration: 5")
    print()
    
    # Run benchmark
    results = benchmark_heap_operations(x_values, dataset_sizes, num_trials=5)
    
    # Print results
    print_benchmark_results(results)
    
    # Analyze tradeoffs
    analyze_performance_tradeoffs(results)
    
    return results


def run_quick_benchmark():
    """Run a quick benchmark for immediate feedback."""
    print("Quick Modified Heap Benchmark")
    print("=" * 40)
    
    x_values = [1, 2, 3]
    dataset_sizes = [100, 1000, 5000]
    
    results = benchmark_heap_operations(x_values, dataset_sizes, num_trials=3)
    print_benchmark_results(results)
    
    return results


if __name__ == "__main__":
    import sys
    
    if len(sys.argv) > 1 and sys.argv[1] == "quick":
        results = run_quick_benchmark()
    else:
        results = run_comprehensive_benchmark()
    
    print("\nBenchmark completed!")
    print("\nTo run a quick benchmark: python benchmark_heap.py quick") 