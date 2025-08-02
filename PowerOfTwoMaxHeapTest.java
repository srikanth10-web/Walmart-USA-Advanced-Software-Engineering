import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.Random;

/**
 * Comprehensive test suite for the PowerOfTwoMaxHeap implementation.
 * Tests various edge cases, different branching exponents, and performance characteristics.
 */
public class PowerOfTwoMaxHeapTest {
    
    public static void main(String[] args) {
        PowerOfTwoMaxHeapTest test = new PowerOfTwoMaxHeapTest();
        
        System.out.println("Power of Two Max Heap Test Suite");
        System.out.println("=================================");
        
        // Run all tests
        test.testBasicOperations();
        test.testDifferentBranchingExponents();
        test.testEdgeCases();
        test.testHeapPropertyMaintenance();
        test.testLargeDatasets();
        test.testPerformanceComparison();
        test.testGenericTypes();
        
        System.out.println("\nAll tests completed successfully!");
    }
    
    /**
     * Test basic operations with different branching exponents.
     */
    public void testBasicOperations() {
        System.out.println("\n1. Testing Basic Operations...");
        
        // Test with branching exponent 1 (binary heap)
        PowerOfTwoMaxHeap<Integer> binaryHeap = new PowerOfTwoMaxHeap<>(1);
        
        // Test empty heap
        assertTrue(binaryHeap.isEmpty());
        assertTrue(binaryHeap.size() == 0);
        
        // Test insert
        binaryHeap.insert(10);
        assertTrue(!binaryHeap.isEmpty());
        assertTrue(binaryHeap.size() == 1);
        assertTrue(binaryHeap.peekMax() == 10);
        
        // Test multiple inserts
        binaryHeap.insert(5);
        binaryHeap.insert(15);
        binaryHeap.insert(3);
        
        assertTrue(binaryHeap.size() == 4);
        assertTrue(binaryHeap.peekMax() == 15);
        
        // Test popMax
        int maxVal = binaryHeap.popMax();
        assertTrue(maxVal == 15);
        assertTrue(binaryHeap.size() == 3);
        assertTrue(binaryHeap.peekMax() == 10);
        
        System.out.println("   ✓ Basic operations with binary heap passed");
        
        // Test with branching exponent 2 (4-ary heap)
        PowerOfTwoMaxHeap<Integer> quadHeap = new PowerOfTwoMaxHeap<>(2);
        List<Integer> values = Arrays.asList(20, 10, 30, 5, 15, 25, 35, 1, 8, 12);
        
        for (Integer value : values) {
            quadHeap.insert(value);
        }
        
        assertTrue(quadHeap.peekMax() == 35);
        assertTrue(quadHeap.verifyHeapProperty());
        
        // Pop all values and verify they come out in descending order
        List<Integer> expectedOrder = new ArrayList<>(values);
        Collections.sort(expectedOrder, Collections.reverseOrder());
        List<Integer> actualOrder = new ArrayList<>();
        
        while (!quadHeap.isEmpty()) {
            actualOrder.add(quadHeap.popMax());
        }
        
        assertTrue(actualOrder.equals(expectedOrder));
        
        System.out.println("   ✓ Basic operations with 4-ary heap passed");
    }
    
    /**
     * Test heap behavior with different branching exponents.
     */
    public void testDifferentBranchingExponents() {
        System.out.println("\n2. Testing Different Branching Exponents...");
        
        for (int branchingExponent = 0; branchingExponent <= 4; branchingExponent++) {
            PowerOfTwoMaxHeap<Integer> heap = new PowerOfTwoMaxHeap<>(branchingExponent);
            
            assertTrue(heap.getBranchingExponent() == branchingExponent);
            assertTrue(heap.getChildrenPerParent() == (1 << branchingExponent));
            
            // Test with some values
            List<Integer> testValues = Arrays.asList(100, 50, 75, 25, 60, 80, 90, 10, 30, 40);
            
            for (Integer value : testValues) {
                heap.insert(value);
            }
            
            // Verify heap property
            assertTrue(heap.verifyHeapProperty());
            
            // Verify correct ordering when popping
            List<Integer> expectedOrder = new ArrayList<>(testValues);
            Collections.sort(expectedOrder, Collections.reverseOrder());
            List<Integer> actualOrder = new ArrayList<>();
            
            while (!heap.isEmpty()) {
                actualOrder.add(heap.popMax());
            }
            
            assertTrue(actualOrder.equals(expectedOrder));
        }
        
        System.out.println("   ✓ All branching exponents (0-4) passed");
    }
    
    /**
     * Test edge cases and error conditions.
     */
    public void testEdgeCases() {
        System.out.println("\n3. Testing Edge Cases...");
        
        // Test constructor with negative branching exponent
        try {
            new PowerOfTwoMaxHeap<>(-1);
            assertTrue(false); // Should not reach here
        } catch (IllegalArgumentException e) {
            // Expected
        }
        
        // Test inserting null
        PowerOfTwoMaxHeap<Integer> heap = new PowerOfTwoMaxHeap<>(1);
        try {
            heap.insert(null);
            assertTrue(false); // Should not reach here
        } catch (IllegalArgumentException e) {
            // Expected
        }
        
        // Test popping from empty heap
        try {
            heap.popMax();
            assertTrue(false); // Should not reach here
        } catch (NoSuchElementException e) {
            // Expected
        }
        
        // Test peeking empty heap
        try {
            heap.peekMax();
            assertTrue(false); // Should not reach here
        } catch (NoSuchElementException e) {
            // Expected
        }
        
        // Test single element
        heap.insert(42);
        assertTrue(heap.popMax() == 42);
        assertTrue(heap.isEmpty());
        
        // Test two elements
        heap.insert(10);
        heap.insert(20);
        assertTrue(heap.popMax() == 20);
        assertTrue(heap.popMax() == 10);
        
        System.out.println("   ✓ Edge cases passed");
    }
    
    /**
     * Test that heap property is maintained after operations.
     */
    public void testHeapPropertyMaintenance() {
        System.out.println("\n4. Testing Heap Property Maintenance...");
        
        PowerOfTwoMaxHeap<Integer> heap = new PowerOfTwoMaxHeap<>(1);
        
        // Insert values in random order
        List<Integer> values = Arrays.asList(50, 30, 70, 20, 40, 60, 80, 10, 25, 35, 45, 55, 65, 75, 85);
        
        for (Integer value : values) {
            heap.insert(value);
            assertTrue(heap.verifyHeapProperty());
        }
        
        // Pop values and verify heap property is maintained
        while (!heap.isEmpty()) {
            heap.popMax();
            if (!heap.isEmpty()) {
                assertTrue(heap.verifyHeapProperty());
            }
        }
        
        System.out.println("   ✓ Heap property maintenance passed");
    }
    
    /**
     * Test with large datasets to ensure performance.
     */
    public void testLargeDatasets() {
        System.out.println("\n5. Testing Large Datasets...");
        
        PowerOfTwoMaxHeap<Integer> heap = new PowerOfTwoMaxHeap<>(2);
        Random random = new Random(42); // For reproducible results
        
        // Insert 1000 random values
        List<Integer> values = new ArrayList<>();
        for (int i = 0; i < 1000; i++) {
            int value = random.nextInt(10000);
            values.add(value);
            heap.insert(value);
        }
        
        // Verify heap property
        assertTrue(heap.verifyHeapProperty());
        
        // Verify correct ordering
        List<Integer> expectedOrder = new ArrayList<>(values);
        Collections.sort(expectedOrder, Collections.reverseOrder());
        List<Integer> actualOrder = new ArrayList<>();
        
        while (!heap.isEmpty()) {
            actualOrder.add(heap.popMax());
        }
        
        assertTrue(actualOrder.equals(expectedOrder));
        
        System.out.println("   ✓ Large dataset test passed");
    }
    
    /**
     * Test performance comparison between different branching exponents.
     */
    public void testPerformanceComparison() {
        System.out.println("\n6. Testing Performance Comparison...");
        
        Random random = new Random(42);
        List<Integer> testData = new ArrayList<>();
        for (int i = 0; i < 1000; i++) {
            testData.add(random.nextInt(10000));
        }
        
        for (int branchingExponent = 1; branchingExponent <= 3; branchingExponent++) {
            PowerOfTwoMaxHeap<Integer> heap = new PowerOfTwoMaxHeap<>(branchingExponent);
            
            long startTime = System.nanoTime();
            
            // Insert all values
            for (Integer value : testData) {
                heap.insert(value);
            }
            
            // Pop all values
            while (!heap.isEmpty()) {
                heap.popMax();
            }
            
            long endTime = System.nanoTime();
            long duration = (endTime - startTime) / 1_000_000; // Convert to milliseconds
            
            System.out.printf("   Branching exponent %d (2^%d=%d children): %d ms%n", 
                            branchingExponent, branchingExponent, 1 << branchingExponent, duration);
        }
        
        System.out.println("   ✓ Performance comparison completed");
    }
    
    /**
     * Test with different generic types.
     */
    public void testGenericTypes() {
        System.out.println("\n7. Testing Generic Types...");
        
        // Test with String
        PowerOfTwoMaxHeap<String> stringHeap = new PowerOfTwoMaxHeap<>(1);
        stringHeap.insert("zebra");
        stringHeap.insert("apple");
        stringHeap.insert("banana");
        
        assertTrue(stringHeap.popMax().equals("zebra"));
        assertTrue(stringHeap.popMax().equals("banana"));
        assertTrue(stringHeap.popMax().equals("apple"));
        
        // Test with Double
        PowerOfTwoMaxHeap<Double> doubleHeap = new PowerOfTwoMaxHeap<>(2);
        doubleHeap.insert(3.14);
        doubleHeap.insert(2.71);
        doubleHeap.insert(1.41);
        
        assertTrue(doubleHeap.popMax() == 3.14);
        assertTrue(doubleHeap.popMax() == 2.71);
        assertTrue(doubleHeap.popMax() == 1.41);
        
        System.out.println("   ✓ Generic types test passed");
    }
    
    /**
     * Helper method for assertions with custom error messages.
     */
    private void assertTrue(boolean condition) {
        if (!condition) {
            throw new AssertionError("Test assertion failed");
        }
    }
} 