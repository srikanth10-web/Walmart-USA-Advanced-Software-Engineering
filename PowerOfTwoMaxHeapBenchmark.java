import java.util.ArrayList;
import java.util.List;
import java.util.Random;

/**
 * Performance benchmarking tool for the PowerOfTwoMaxHeap implementation.
 * Compares different branching exponents and dataset sizes to find optimal configurations.
 */
public class PowerOfTwoMaxHeapBenchmark {
    
    public static void main(String[] args) {
        PowerOfTwoMaxHeapBenchmark benchmark = new PowerOfTwoMaxHeapBenchmark();
        
        System.out.println("Power of Two Max Heap Performance Benchmark");
        System.out.println("===========================================");
        
        if (args.length > 0 && args[0].equals("quick")) {
            benchmark.runQuickBenchmark();
        } else {
            benchmark.runComprehensiveBenchmark();
        }
    }
    
    /**
     * Run a quick benchmark for immediate feedback.
     */
    public void runQuickBenchmark() {
        System.out.println("Quick Benchmark Mode");
        System.out.println("====================");
        
        int[] branchingExponents = {1, 2, 3};
        int[] datasetSizes = {100, 1000, 5000};
        
        benchmarkHeapOperations(branchingExponents, datasetSizes, 3);
    }
    
    /**
     * Run a comprehensive benchmark with various configurations.
     */
    public void runComprehensiveBenchmark() {
        System.out.println("Comprehensive Benchmark Mode");
        System.out.println("============================");
        
        int[] branchingExponents = {1, 2, 3, 4};
        int[] datasetSizes = {100, 500, 1000, 5000, 10000};
        
        System.out.printf("Testing branching exponents: ");
        for (int exp : branchingExponents) {
            System.out.printf("%d (2^%d=%d children) ", exp, exp, 1 << exp);
        }
        System.out.println();
        
        System.out.printf("Testing dataset sizes: ");
        for (int size : datasetSizes) {
            System.out.printf("%d ", size);
        }
        System.out.println();
        
        System.out.println("Number of trials per configuration: 5");
        System.out.println();
        
        benchmarkHeapOperations(branchingExponents, datasetSizes, 5);
    }
    
    /**
     * Benchmark heap operations with different configurations.
     */
    private void benchmarkHeapOperations(int[] branchingExponents, int[] datasetSizes, int numTrials) {
        BenchmarkResults results = new BenchmarkResults();
        
        for (int branchingExponent : branchingExponents) {
            for (int datasetSize : datasetSizes) {
                System.out.printf("Testing branching exponent %d, dataset size %d...%n", 
                                branchingExponent, datasetSize);
                
                List<Long> insertTimes = new ArrayList<>();
                List<Long> popTimes = new ArrayList<>();
                
                for (int trial = 0; trial < numTrials; trial++) {
                    // Generate random dataset
                    List<Integer> data = generateRandomData(datasetSize);
                    
                    // Benchmark insert operations
                    PowerOfTwoMaxHeap<Integer> heap = new PowerOfTwoMaxHeap<>(branchingExponent);
                    long startTime = System.nanoTime();
                    
                    for (Integer value : data) {
                        heap.insert(value);
                    }
                    
                    long insertTime = System.nanoTime() - startTime;
                    insertTimes.add(insertTime);
                    
                    // Benchmark pop operations
                    startTime = System.nanoTime();
                    
                    while (!heap.isEmpty()) {
                        heap.popMax();
                    }
                    
                    long popTime = System.nanoTime() - startTime;
                    popTimes.add(popTime);
                }
                
                // Calculate statistics
                results.addResult(branchingExponent, datasetSize, insertTimes, popTimes);
            }
        }
        
        // Print results
        printBenchmarkResults(results);
        analyzePerformanceTradeoffs(results);
    }
    
    /**
     * Generate random test data.
     */
    private List<Integer> generateRandomData(int size) {
        Random random = new Random(42); // For reproducible results
        List<Integer> data = new ArrayList<>();
        
        for (int i = 0; i < size; i++) {
            data.add(random.nextInt(10000));
        }
        
        return data;
    }
    
    /**
     * Print benchmark results in a formatted table.
     */
    private void printBenchmarkResults(BenchmarkResults results) {
        System.out.println("\nBenchmark Results");
        System.out.println("=================");
        System.out.printf("%-8s %-8s %-15s %-15s %-15s%n", 
                         "Branch", "Size", "Insert (ms)", "Pop (ms)", "Total (ms)");
        System.out.println("------------------------------------------------------------");
        
        for (int branchingExponent : results.getBranchingExponents()) {
            for (int datasetSize : results.getDatasetSizes()) {
                if (results.hasResult(branchingExponent, datasetSize)) {
                    BenchmarkResult result = results.getResult(branchingExponent, datasetSize);
                    System.out.printf("%-8d %-8d %-15.2f %-15.2f %-15.2f%n",
                                    branchingExponent, datasetSize,
                                    result.insertMean / 1_000_000.0, // Convert to milliseconds
                                    result.popMean / 1_000_000.0,
                                    (result.insertMean + result.popMean) / 1_000_000.0);
                }
            }
        }
    }
    
    /**
     * Analyze performance tradeoffs between different branching exponents.
     */
    private void analyzePerformanceTradeoffs(BenchmarkResults results) {
        System.out.println("\nPerformance Analysis");
        System.out.println("====================");
        
        System.out.printf("%-8s %-12s %-12s %-12s%n", 
                         "Size", "Best Insert", "Best Pop", "Best Total");
        System.out.println("----------------------------------------");
        
        for (int datasetSize : results.getDatasetSizes()) {
            int bestInsertBranch = -1;
            int bestPopBranch = -1;
            int bestTotalBranch = -1;
            
            double bestInsertTime = Double.MAX_VALUE;
            double bestPopTime = Double.MAX_VALUE;
            double bestTotalTime = Double.MAX_VALUE;
            
            for (int branchingExponent : results.getBranchingExponents()) {
                if (results.hasResult(branchingExponent, datasetSize)) {
                    BenchmarkResult result = results.getResult(branchingExponent, datasetSize);
                    
                    if (result.insertMean < bestInsertTime) {
                        bestInsertTime = result.insertMean;
                        bestInsertBranch = branchingExponent;
                    }
                    
                    if (result.popMean < bestPopTime) {
                        bestPopTime = result.popMean;
                        bestPopBranch = branchingExponent;
                    }
                    
                    double totalTime = result.insertMean + result.popMean;
                    if (totalTime < bestTotalTime) {
                        bestTotalTime = totalTime;
                        bestTotalBranch = branchingExponent;
                    }
                }
            }
            
            if (bestInsertBranch != -1) {
                System.out.printf("%-8d %-12d %-12d %-12d%n",
                                datasetSize, bestInsertBranch, bestPopBranch, bestTotalBranch);
            }
        }
        
        System.out.println("\nKey Insights:");
        System.out.println("1. Lower branching exponents (1-2) often perform better for smaller datasets");
        System.out.println("2. Higher branching exponents (3-4) can be more efficient for larger datasets");
        System.out.println("3. The optimal choice depends on your specific use case and data characteristics");
        System.out.println("4. Consider the trade-off between tree depth and number of comparisons per level");
    }
    
    /**
     * Inner class to store benchmark results.
     */
    private static class BenchmarkResults {
        private final java.util.Map<String, BenchmarkResult> results = new java.util.HashMap<>();
        private final java.util.Set<Integer> branchingExponents = new java.util.HashSet<>();
        private final java.util.Set<Integer> datasetSizes = new java.util.HashSet<>();
        
        public void addResult(int branchingExponent, int datasetSize, 
                            List<Long> insertTimes, List<Long> popTimes) {
            String key = branchingExponent + "," + datasetSize;
            
            double insertMean = insertTimes.stream().mapToLong(Long::longValue).average().orElse(0);
            double popMean = popTimes.stream().mapToLong(Long::longValue).average().orElse(0);
            
            results.put(key, new BenchmarkResult(insertMean, popMean));
            branchingExponents.add(branchingExponent);
            datasetSizes.add(datasetSize);
        }
        
        public boolean hasResult(int branchingExponent, int datasetSize) {
            return results.containsKey(branchingExponent + "," + datasetSize);
        }
        
        public BenchmarkResult getResult(int branchingExponent, int datasetSize) {
            return results.get(branchingExponent + "," + datasetSize);
        }
        
        public java.util.Set<Integer> getBranchingExponents() {
            return new java.util.TreeSet<>(branchingExponents);
        }
        
        public java.util.Set<Integer> getDatasetSizes() {
            return new java.util.TreeSet<>(datasetSizes);
        }
    }
    
    /**
     * Inner class to store individual benchmark result.
     */
    private static class BenchmarkResult {
        public final double insertMean;
        public final double popMean;
        
        public BenchmarkResult(double insertMean, double popMean) {
            this.insertMean = insertMean;
            this.popMean = popMean;
        }
    }
} 