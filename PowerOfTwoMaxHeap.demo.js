/**
 * Demonstration script for the PowerOfTwoMaxHeap implementation.
 * Shows usage examples and visual differences between different branching exponents.
 */

const PowerOfTwoMaxHeap = require('./PowerOfTwoMaxHeap.js');

class PowerOfTwoMaxHeapDemo {
    
    static runDemo() {
        console.log("Power of Two Max Heap Demonstration");
        console.log("===================================");
        
        const demo = new PowerOfTwoMaxHeapDemo();
        
        demo.basicUsageExample();
        demo.compareDifferentBranchingExponents();
        demo.heapPropertyVerification();
        demo.genericTypeExamples();
        demo.performanceCharacteristics();
        
        console.log("\nDemonstration completed successfully!");
    }
    
    /**
     * Demonstrate basic usage of the heap.
     */
    basicUsageExample() {
        console.log("\n1. Basic Usage Example");
        console.log("======================");
        
        // Create a binary heap (branching exponent = 1, 2 children per parent)
        const heap = new PowerOfTwoMaxHeap(1);
        
        console.log("Creating a binary heap (2 children per parent)...");
        console.log(`Branching exponent: ${heap.getBranchingExponent()}`);
        console.log(`Children per parent: ${heap.getChildrenPerParent()}`);
        
        // Insert some values
        const values = [10, 5, 15, 3, 7, 12, 8, 20, 1, 9];
        console.log(`\nInserting values: [${values.join(', ')}]`);
        
        for (const value of values) {
            heap.insert(value);
            console.log(`After inserting ${value}: ${heap}`);
        }
        
        // Pop all values
        console.log("\nPopping all values:");
        const poppedValues = [];
        while (!heap.isEmpty()) {
            const maxVal = heap.popMax();
            poppedValues.push(maxVal);
            console.log(`Popped: ${maxVal}, Remaining: ${heap}`);
        }
        
        console.log(`Values popped in order: [${poppedValues.join(', ')}]`);
    }
    
    /**
     * Compare heaps with different branching exponents.
     */
    compareDifferentBranchingExponents() {
        console.log("\n2. Comparing Different Branching Exponents");
        console.log("==========================================");
        
        const branchingExponents = [1, 2, 3];
        const testValues = [50, 30, 70, 20, 40, 60, 80, 10, 25, 35];
        
        for (const branchingExponent of branchingExponents) {
            console.log(`\n--- Branching Exponent ${branchingExponent} (2^${branchingExponent} = ${1 << branchingExponent} children per parent) ---`);
            
            const heap = new PowerOfTwoMaxHeap(branchingExponent);
            
            // Insert test values
            for (const value of testValues) {
                heap.insert(value);
            }
            
            console.log("Heap after inserting all values:");
            console.log(`  ${heap}`);
            
            // Verify heap property
            const heapPropertyMaintained = heap.verifyHeapProperty();
            console.log(`Heap property maintained: ${heapPropertyMaintained ? '✓' : '✗'}`);
            
            // Pop all values and show order
            const poppedOrder = [];
            while (!heap.isEmpty()) {
                poppedOrder.push(heap.popMax());
            }
            
            console.log(`Values popped in order: [${poppedOrder.join(', ')}]`);
        }
    }
    
    /**
     * Demonstrate heap property verification.
     */
    heapPropertyVerification() {
        console.log("\n3. Heap Property Verification");
        console.log("=============================");
        
        const heap = new PowerOfTwoMaxHeap(2);
        const values = [50, 30, 70, 20, 40, 60, 80, 10, 25, 35];
        
        console.log(`Inserting values: [${values.join(', ')}]`);
        
        for (const value of values) {
            heap.insert(value);
            console.log(`After inserting ${value}: ${heap}`);
            
            // Verify heap property after each insert
            const heapPropertyMaintained = heap.verifyHeapProperty();
            console.log(`  Heap property maintained: ${heapPropertyMaintained ? '✓' : '✗'}`);
        }
        
        console.log("\nFinal heap structure:");
        console.log(`  ${heap}`);
        
        // Show parent-child relationships
        console.log("\nParent-Child Relationships:");
        for (let i = 0; i < heap.size(); i++) {
            const childIndices = this.getChildIndicesForDemo(heap, i);
            if (childIndices.length > 0) {
                console.log(`  Parent[${i}]=${this.getHeapElement(heap, i)} -> Children[${childIndices.join(', ')}]`);
            }
        }
    }
    
    /**
     * Demonstrate usage with different data types.
     */
    genericTypeExamples() {
        console.log("\n4. Generic Type Examples");
        console.log("========================");
        
        // Test with String
        console.log("String heap example:");
        const stringHeap = new PowerOfTwoMaxHeap(1);
        const stringValues = ["zebra", "apple", "banana", "cat", "dog"];
        
        for (const value of stringValues) {
            stringHeap.insert(value);
        }
        
        console.log(`String heap: ${stringHeap}`);
        
        const stringResults = [];
        while (!stringHeap.isEmpty()) {
            stringResults.push(stringHeap.popMax());
        }
        console.log(`Strings popped in order: [${stringResults.join(', ')}]`);
        
        // Test with Double
        console.log("\nDouble heap example:");
        const doubleHeap = new PowerOfTwoMaxHeap(2);
        const doubleValues = [3.14, 2.71, 1.41, 0.58, 1.73];
        
        for (const value of doubleValues) {
            doubleHeap.insert(value);
        }
        
        console.log(`Double heap: ${doubleHeap}`);
        
        const doubleResults = [];
        while (!doubleHeap.isEmpty()) {
            doubleResults.push(doubleHeap.popMax());
        }
        console.log(`Doubles popped in order: [${doubleResults.join(', ')}]`);
    }
    
    /**
     * Demonstrate performance characteristics.
     */
    performanceCharacteristics() {
        console.log("\n5. Performance Characteristics");
        console.log("=============================");
        
        console.log("Time Complexity:");
        console.log("  - Insert: O(log n) where n is the number of elements");
        console.log("  - Pop Max: O(log n) where n is the number of elements");
        console.log("  - Peek Max: O(1) constant time access");
        
        console.log("\nSpace Complexity:");
        console.log("  - Overall: O(n) linear space usage");
        console.log("  - Per operation: O(1) amortized for insert, O(1) for pop");
        
        console.log("\nTrade-offs by Branching Exponent:");
        console.log("  - Lower exponents (1-2): Better for smaller datasets, more balanced trees");
        console.log("  - Higher exponents (3-4): Better for larger datasets, shallower trees");
        console.log("  - Optimal choice: Depends on dataset size and access patterns");
    }
    
    /**
     * Helper method to get child indices for demonstration purposes.
     * This is a simplified version for demo display.
     */
    getChildIndicesForDemo(heap, parentIndex) {
        const childIndices = [];
        const childrenPerParent = heap.getChildrenPerParent();
        const startChildIndex = parentIndex * childrenPerParent + 1;
        
        for (let i = 0; i < childrenPerParent && startChildIndex + i < heap.size(); i++) {
            childIndices.push(startChildIndex + i);
        }
        
        return childIndices;
    }
    
    /**
     * Helper method to get heap element for demonstration purposes.
     * This is a simplified version for demo display.
     */
    getHeapElement(heap, index) {
        // This is a simplified approach for demonstration
        // In a real implementation, you'd need access to the internal array
        // For now, we'll just show the index
        return index; // Placeholder - in reality this would return the actual element
    }
}

// Run demo if this file is executed directly
if (require.main === module) {
    PowerOfTwoMaxHeapDemo.runDemo();
}

module.exports = PowerOfTwoMaxHeapDemo; 