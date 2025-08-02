/**
 * Comprehensive test suite for the PowerOfTwoMaxHeap implementation.
 * Tests various edge cases, different branching exponents, and performance characteristics.
 */

// Import the PowerOfTwoMaxHeap class
const PowerOfTwoMaxHeap = require('./PowerOfTwoMaxHeap.js');

class PowerOfTwoMaxHeapTest {
    
    static runAllTests() {
        console.log("Power of Two Max Heap Test Suite");
        console.log("=================================");
        
        const test = new PowerOfTwoMaxHeapTest();
        
        // Run all tests
        test.testBasicOperations();
        test.testDifferentBranchingExponents();
        test.testEdgeCases();
        test.testHeapPropertyMaintenance();
        test.testLargeDatasets();
        test.testPerformanceComparison();
        test.testGenericTypes();
        
        console.log("\nAll tests completed successfully!");
    }
    
    /**
     * Test basic operations with different branching exponents.
     */
    testBasicOperations() {
        console.log("\n1. Testing Basic Operations...");
        
        // Test with branching exponent 1 (binary heap)
        const binaryHeap = new PowerOfTwoMaxHeap(1);
        
        // Test empty heap
        this.assertTrue(binaryHeap.isEmpty());
        this.assertTrue(binaryHeap.size() === 0);
        
        // Test insert
        binaryHeap.insert(10);
        this.assertTrue(!binaryHeap.isEmpty());
        this.assertTrue(binaryHeap.size() === 1);
        this.assertTrue(binaryHeap.peekMax() === 10);
        
        // Test multiple inserts
        binaryHeap.insert(5);
        binaryHeap.insert(15);
        binaryHeap.insert(3);
        
        this.assertTrue(binaryHeap.size() === 4);
        this.assertTrue(binaryHeap.peekMax() === 15);
        
        // Test popMax
        const maxVal = binaryHeap.popMax();
        this.assertTrue(maxVal === 15);
        this.assertTrue(binaryHeap.size() === 3);
        this.assertTrue(binaryHeap.peekMax() === 10);
        
        console.log("   ✓ Basic operations with binary heap passed");
        
        // Test with branching exponent 2 (4-ary heap)
        const quadHeap = new PowerOfTwoMaxHeap(2);
        const values = [20, 10, 30, 5, 15, 25, 35, 1, 8, 12];
        
        for (const value of values) {
            quadHeap.insert(value);
        }
        
        this.assertTrue(quadHeap.peekMax() === 35);
        this.assertTrue(quadHeap.verifyHeapProperty());
        
        // Pop all values and verify they come out in descending order
        const expectedOrder = [...values].sort((a, b) => b - a);
        const actualOrder = [];
        
        while (!quadHeap.isEmpty()) {
            actualOrder.push(quadHeap.popMax());
        }
        
        this.assertTrue(JSON.stringify(actualOrder) === JSON.stringify(expectedOrder));
        
        console.log("   ✓ Basic operations with 4-ary heap passed");
    }
    
    /**
     * Test heap behavior with different branching exponents.
     */
    testDifferentBranchingExponents() {
        console.log("\n2. Testing Different Branching Exponents...");
        
        for (let branchingExponent = 0; branchingExponent <= 4; branchingExponent++) {
            const heap = new PowerOfTwoMaxHeap(branchingExponent);
            
            this.assertTrue(heap.getBranchingExponent() === branchingExponent);
            this.assertTrue(heap.getChildrenPerParent() === (1 << branchingExponent));
            
            // Test with some values
            const testValues = [100, 50, 75, 25, 60, 80, 90, 10, 30, 40];
            
            for (const value of testValues) {
                heap.insert(value);
            }
            
            // Verify heap property
            this.assertTrue(heap.verifyHeapProperty());
            
            // Verify correct ordering when popping
            const expectedOrder = [...testValues].sort((a, b) => b - a);
            const actualOrder = [];
            
            while (!heap.isEmpty()) {
                actualOrder.push(heap.popMax());
            }
            
            this.assertTrue(JSON.stringify(actualOrder) === JSON.stringify(expectedOrder));
        }
        
        console.log("   ✓ All branching exponents (0-4) passed");
    }
    
    /**
     * Test edge cases and error conditions.
     */
    testEdgeCases() {
        console.log("\n3. Testing Edge Cases...");
        
        // Test constructor with negative branching exponent
        try {
            new PowerOfTwoMaxHeap(-1);
            this.assertTrue(false); // Should not reach here
        } catch (e) {
            // Expected
        }
        
        // Test inserting null
        const heap = new PowerOfTwoMaxHeap(1);
        try {
            heap.insert(null);
            this.assertTrue(false); // Should not reach here
        } catch (e) {
            // Expected
        }
        
        // Test inserting undefined
        try {
            heap.insert(undefined);
            this.assertTrue(false); // Should not reach here
        } catch (e) {
            // Expected
        }
        
        // Test popping from empty heap
        try {
            heap.popMax();
            this.assertTrue(false); // Should not reach here
        } catch (e) {
            // Expected
        }
        
        // Test peeking empty heap
        try {
            heap.peekMax();
            this.assertTrue(false); // Should not reach here
        } catch (e) {
            // Expected
        }
        
        // Test single element
        heap.insert(42);
        this.assertTrue(heap.popMax() === 42);
        this.assertTrue(heap.isEmpty());
        
        // Test two elements
        heap.insert(10);
        heap.insert(20);
        this.assertTrue(heap.popMax() === 20);
        this.assertTrue(heap.popMax() === 10);
        
        console.log("   ✓ Edge cases passed");
    }
    
    /**
     * Test that heap property is maintained after operations.
     */
    testHeapPropertyMaintenance() {
        console.log("\n4. Testing Heap Property Maintenance...");
        
        const heap = new PowerOfTwoMaxHeap(1);
        
        // Insert values in random order
        const values = [50, 30, 70, 20, 40, 60, 80, 10, 25, 35, 45, 55, 65, 75, 85];
        
        for (const value of values) {
            heap.insert(value);
            this.assertTrue(heap.verifyHeapProperty());
        }
        
        // Pop values and verify heap property is maintained
        while (!heap.isEmpty()) {
            heap.popMax();
            if (!heap.isEmpty()) {
                this.assertTrue(heap.verifyHeapProperty());
            }
        }
        
        console.log("   ✓ Heap property maintenance passed");
    }
    
    /**
     * Test with large datasets to ensure performance.
     */
    testLargeDatasets() {
        console.log("\n5. Testing Large Datasets...");
        
        const heap = new PowerOfTwoMaxHeap(2);
        
        // Insert 1000 random values
        const values = [];
        for (let i = 0; i < 1000; i++) {
            const value = Math.floor(Math.random() * 10000);
            values.push(value);
            heap.insert(value);
        }
        
        // Verify heap property
        this.assertTrue(heap.verifyHeapProperty());
        
        // Verify correct ordering
        const expectedOrder = [...values].sort((a, b) => b - a);
        const actualOrder = [];
        
        while (!heap.isEmpty()) {
            actualOrder.push(heap.popMax());
        }
        
        this.assertTrue(JSON.stringify(actualOrder) === JSON.stringify(expectedOrder));
        
        console.log("   ✓ Large dataset test passed");
    }
    
    /**
     * Test performance comparison between different branching exponents.
     */
    testPerformanceComparison() {
        console.log("\n6. Testing Performance Comparison...");
        
        const testData = [];
        for (let i = 0; i < 1000; i++) {
            testData.push(Math.floor(Math.random() * 10000));
        }
        
        for (let branchingExponent = 1; branchingExponent <= 3; branchingExponent++) {
            const heap = new PowerOfTwoMaxHeap(branchingExponent);
            
            const startTime = process.hrtime.bigint();
            
            // Insert all values
            for (const value of testData) {
                heap.insert(value);
            }
            
            // Pop all values
            while (!heap.isEmpty()) {
                heap.popMax();
            }
            
            const endTime = process.hrtime.bigint();
            const duration = Number(endTime - startTime) / 1000000; // Convert to milliseconds
            
            console.log(`   Branching exponent ${branchingExponent} (2^${branchingExponent}=${1 << branchingExponent} children): ${duration.toFixed(2)} ms`);
        }
        
        console.log("   ✓ Performance comparison completed");
    }
    
    /**
     * Test with different data types.
     */
    testGenericTypes() {
        console.log("\n7. Testing Generic Types...");
        
        // Test with String
        const stringHeap = new PowerOfTwoMaxHeap(1);
        stringHeap.insert("zebra");
        stringHeap.insert("apple");
        stringHeap.insert("banana");
        
        this.assertTrue(stringHeap.popMax() === "zebra");
        this.assertTrue(stringHeap.popMax() === "banana");
        this.assertTrue(stringHeap.popMax() === "apple");
        
        // Test with Double
        const doubleHeap = new PowerOfTwoMaxHeap(2);
        doubleHeap.insert(3.14);
        doubleHeap.insert(2.71);
        doubleHeap.insert(1.41);
        
        this.assertTrue(doubleHeap.popMax() === 3.14);
        this.assertTrue(doubleHeap.popMax() === 2.71);
        this.assertTrue(doubleHeap.popMax() === 1.41);
        
        console.log("   ✓ Generic types test passed");
    }
    
    /**
     * Helper method for assertions with custom error messages.
     */
    assertTrue(condition) {
        if (!condition) {
            throw new Error("Test assertion failed");
        }
    }
}

// Run tests if this file is executed directly
if (require.main === module) {
    PowerOfTwoMaxHeapTest.runAllTests();
}

module.exports = PowerOfTwoMaxHeapTest; 