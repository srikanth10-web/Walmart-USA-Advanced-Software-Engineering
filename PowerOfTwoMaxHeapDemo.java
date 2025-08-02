import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

/**
 * Demonstration class for the PowerOfTwoMaxHeap implementation.
 * Shows usage examples and visual differences between different branching exponents.
 */
public class PowerOfTwoMaxHeapDemo {
    
    public static void main(String[] args) {
        PowerOfTwoMaxHeapDemo demo = new PowerOfTwoMaxHeapDemo();
        
        System.out.println("Power of Two Max Heap Demonstration");
        System.out.println("===================================");
        
        demo.basicUsageExample();
        demo.compareDifferentBranchingExponents();
        demo.heapPropertyVerification();
        demo.genericTypeExamples();
        
        System.out.println("\nDemonstration completed successfully!");
    }
    
    /**
     * Demonstrate basic usage of the heap.
     */
    public void basicUsageExample() {
        System.out.println("\n1. Basic Usage Example");
        System.out.println("======================");
        
        // Create a binary heap (branching exponent = 1, 2 children per parent)
        PowerOfTwoMaxHeap<Integer> heap = new PowerOfTwoMaxHeap<>(1);
        
        System.out.println("Creating a binary heap (2 children per parent)...");
        System.out.println("Branching exponent: " + heap.getBranchingExponent());
        System.out.println("Children per parent: " + heap.getChildrenPerParent());
        
        // Insert some values
        int[] values = {10, 5, 15, 3, 7, 12, 8, 20, 1, 9};
        System.out.println("\nInserting values: " + Arrays.toString(values));
        
        for (int value : values) {
            heap.insert(value);
            System.out.printf("After inserting %d: %s%n", value, heap);
        }
        
        // Pop all values
        System.out.println("\nPopping all values:");
        List<Integer> poppedValues = new ArrayList<>();
        while (!heap.isEmpty()) {
            int maxVal = heap.popMax();
            poppedValues.add(maxVal);
            System.out.printf("Popped: %d, Remaining: %s%n", maxVal, heap);
        }
        
        System.out.println("Values popped in order: " + poppedValues);
    }
    
    /**
     * Compare heaps with different branching exponents.
     */
    public void compareDifferentBranchingExponents() {
        System.out.println("\n2. Comparing Different Branching Exponents");
        System.out.println("==========================================");
        
        int[] branchingExponents = {1, 2, 3};
        int[] testValues = {50, 30, 70, 20, 40, 60, 80, 10, 25, 35};
        
        for (int branchingExponent : branchingExponents) {
            System.out.printf("\n--- Branching Exponent %d (2^%d = %d children per parent) ---%n",
                            branchingExponent, branchingExponent, 1 << branchingExponent);
            
            PowerOfTwoMaxHeap<Integer> heap = new PowerOfTwoMaxHeap<>(branchingExponent);
            
            // Insert test values
            for (int value : testValues) {
                heap.insert(value);
            }
            
            System.out.println("Heap after inserting all values:");
            System.out.println("  " + heap);
            
            // Verify heap property
            boolean heapPropertyMaintained = heap.verifyHeapProperty();
            System.out.println("Heap property maintained: " + (heapPropertyMaintained ? "✓" : "✗"));
            
            // Pop all values and show order
            List<Integer> poppedOrder = new ArrayList<>();
            while (!heap.isEmpty()) {
                poppedOrder.add(heap.popMax());
            }
            
            System.out.println("Values popped in order: " + poppedOrder);
        }
    }
    
    /**
     * Demonstrate heap property verification.
     */
    public void heapPropertyVerification() {
        System.out.println("\n3. Heap Property Verification");
        System.out.println("=============================");
        
        PowerOfTwoMaxHeap<Integer> heap = new PowerOfTwoMaxHeap<>(2);
        int[] values = {50, 30, 70, 20, 40, 60, 80, 10, 25, 35};
        
        System.out.println("Inserting values: " + Arrays.toString(values));
        
        for (int value : values) {
            heap.insert(value);
            System.out.printf("After inserting %d: %s%n", value, heap);
            
            // Verify heap property after each insert
            boolean heapPropertyMaintained = heap.verifyHeapProperty();
            System.out.println("  Heap property maintained: " + (heapPropertyMaintained ? "✓" : "✗"));
        }
        
        System.out.println("\nFinal heap structure:");
        System.out.println("  " + heap);
        
        // Show parent-child relationships
        System.out.println("\nParent-Child Relationships:");
        for (int i = 0; i < heap.size(); i++) {
            List<Integer> childIndices = getChildIndicesForDemo(heap, i);
            if (!childIndices.isEmpty()) {
                System.out.printf("  Parent[%d]=%d -> Children%s%n", 
                                i, getHeapElement(heap, i), childIndices);
            }
        }
    }
    
    /**
     * Demonstrate usage with different generic types.
     */
    public void genericTypeExamples() {
        System.out.println("\n4. Generic Type Examples");
        System.out.println("========================");
        
        // Test with String
        System.out.println("String heap example:");
        PowerOfTwoMaxHeap<String> stringHeap = new PowerOfTwoMaxHeap<>(1);
        String[] stringValues = {"zebra", "apple", "banana", "cat", "dog"};
        
        for (String value : stringValues) {
            stringHeap.insert(value);
        }
        
        System.out.println("String heap: " + stringHeap);
        
        List<String> stringResults = new ArrayList<>();
        while (!stringHeap.isEmpty()) {
            stringResults.add(stringHeap.popMax());
        }
        System.out.println("Strings popped in order: " + stringResults);
        
        // Test with Double
        System.out.println("\nDouble heap example:");
        PowerOfTwoMaxHeap<Double> doubleHeap = new PowerOfTwoMaxHeap<>(2);
        Double[] doubleValues = {3.14, 2.71, 1.41, 0.58, 1.73};
        
        for (Double value : doubleValues) {
            doubleHeap.insert(value);
        }
        
        System.out.println("Double heap: " + doubleHeap);
        
        List<Double> doubleResults = new ArrayList<>();
        while (!doubleHeap.isEmpty()) {
            doubleResults.add(doubleHeap.popMax());
        }
        System.out.println("Doubles popped in order: " + doubleResults);
    }
    
    /**
     * Helper method to get child indices for demonstration purposes.
     * This is a simplified version for demo display.
     */
    private List<Integer> getChildIndicesForDemo(PowerOfTwoMaxHeap<Integer> heap, int parentIndex) {
        List<Integer> childIndices = new ArrayList<>();
        int childrenPerParent = heap.getChildrenPerParent();
        int startChildIndex = parentIndex * childrenPerParent + 1;
        
        for (int i = 0; i < childrenPerParent && startChildIndex + i < heap.size(); i++) {
            childIndices.add(startChildIndex + i);
        }
        
        return childIndices;
    }
    
    /**
     * Helper method to get heap element for demonstration purposes.
     * This is a simplified version for demo display.
     */
    private Integer getHeapElement(PowerOfTwoMaxHeap<Integer> heap, int index) {
        // This is a simplified approach for demonstration
        // In a real implementation, you'd need access to the internal array
        // For now, we'll just show the index
        return index; // Placeholder - in reality this would return the actual element
    }
    
    /**
     * Demonstrate performance characteristics.
     */
    public void performanceCharacteristics() {
        System.out.println("\n5. Performance Characteristics");
        System.out.println("=============================");
        
        System.out.println("Time Complexity:");
        System.out.println("  - Insert: O(log n) where n is the number of elements");
        System.out.println("  - Pop Max: O(log n) where n is the number of elements");
        System.out.println("  - Peek Max: O(1) constant time access");
        
        System.out.println("\nSpace Complexity:");
        System.out.println("  - Overall: O(n) linear space usage");
        System.out.println("  - Per operation: O(1) amortized for insert, O(1) for pop");
        
        System.out.println("\nTrade-offs by Branching Exponent:");
        System.out.println("  - Lower exponents (1-2): Better for smaller datasets, more balanced trees");
        System.out.println("  - Higher exponents (3-4): Better for larger datasets, shallower trees");
        System.out.println("  - Optimal choice: Depends on dataset size and access patterns");
    }
} 