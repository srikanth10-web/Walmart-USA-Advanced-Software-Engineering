/**
 * A power of two max heap implementation where each parent node has 2^branchingExponent children.
 * This heap maintains the heap property: parent nodes are always greater than or equal to their children.
 * 
 * @author Walmart Shipping Department
 */
class PowerOfTwoMaxHeap {
    
    /**
     * Constructs a new power of two max heap.
     * 
     * @param {number} branchingExponent - The exponent for the number of children per parent (2^branchingExponent)
     * @throws {Error} if branchingExponent is negative
     */
    constructor(branchingExponent) {
        if (branchingExponent < 0) {
            throw new Error("Branching exponent must be non-negative");
        }
        
        this.branchingExponent = branchingExponent;
        this.childrenPerParent = 1 << branchingExponent; // 2^branchingExponent
        this.heap = [];
    }
    
    /**
     * Calculates the parent index for a given child index.
     * 
     * @param {number} childIndex - The index of the child node
     * @returns {number} The index of the parent node, or -1 if no parent exists (root node)
     */
    getParentIndex(childIndex) {
        if (childIndex === 0) {
            return -1; // Root node has no parent
        }
        return Math.floor((childIndex - 1) / this.childrenPerParent);
    }
    
    /**
     * Calculates the indices of all children for a given parent index.
     * 
     * @param {number} parentIndex - The index of the parent node
     * @returns {Array<number>} List of child indices (may be empty if children don't exist)
     */
    getChildIndices(parentIndex) {
        const childIndices = [];
        const startChildIndex = parentIndex * this.childrenPerParent + 1;
        
        for (let i = 0; i < this.childrenPerParent && startChildIndex + i < this.heap.length; i++) {
            childIndices.push(startChildIndex + i);
        }
        
        return childIndices;
    }
    
    /**
     * Restores the heap property by moving a node up the tree.
     * 
     * @param {number} nodeIndex - The index of the node to move up
     */
    heapifyUp(nodeIndex) {
        let parentIndex = this.getParentIndex(nodeIndex);
        
        while (parentIndex >= 0 && this.heap[nodeIndex] > this.heap[parentIndex]) {
            // Swap with parent
            [this.heap[nodeIndex], this.heap[parentIndex]] = [this.heap[parentIndex], this.heap[nodeIndex]];
            nodeIndex = parentIndex;
            parentIndex = this.getParentIndex(nodeIndex);
        }
    }
    
    /**
     * Restores the heap property by moving a node down the tree.
     * 
     * @param {number} nodeIndex - The index of the node to move down
     */
    heapifyDown(nodeIndex) {
        while (true) {
            const childIndices = this.getChildIndices(nodeIndex);
            
            if (childIndices.length === 0) {
                break; // No children, we're done
            }
            
            // Find the largest child
            let largestChildIndex = childIndices[0];
            for (let i = 1; i < childIndices.length; i++) {
                const childIndex = childIndices[i];
                if (this.heap[childIndex] > this.heap[largestChildIndex]) {
                    largestChildIndex = childIndex;
                }
            }
            
            // If the largest child is greater than the current node, swap
            if (this.heap[largestChildIndex] > this.heap[nodeIndex]) {
                [this.heap[nodeIndex], this.heap[largestChildIndex]] = [this.heap[largestChildIndex], this.heap[nodeIndex]];
                nodeIndex = largestChildIndex;
            } else {
                break; // Heap property is satisfied
            }
        }
    }
    
    /**
     * Inserts a new value into the heap.
     * 
     * @param {*} value - The value to insert (must be comparable)
     * @throws {Error} if value is null or undefined
     */
    insert(value) {
        if (value === null || value === undefined) {
            throw new Error("Cannot insert null or undefined value");
        }
        
        this.heap.push(value);
        this.heapifyUp(this.heap.length - 1);
    }
    
    /**
     * Removes and returns the maximum value from the heap.
     * 
     * @returns {*} The maximum value in the heap
     * @throws {Error} if the heap is empty
     */
    popMax() {
        if (this.heap.length === 0) {
            throw new Error("Cannot pop from empty heap");
        }
        
        if (this.heap.length === 1) {
            return this.heap.pop();
        }
        
        // Store the maximum value (root)
        const maxValue = this.heap[0];
        
        // Move the last element to the root
        this.heap[0] = this.heap.pop();
        
        // Restore heap property
        this.heapifyDown(0);
        
        return maxValue;
    }
    
    /**
     * Returns the maximum value without removing it.
     * 
     * @returns {*} The maximum value in the heap
     * @throws {Error} if the heap is empty
     */
    peekMax() {
        if (this.heap.length === 0) {
            throw new Error("Cannot peek empty heap");
        }
        return this.heap[0];
    }
    
    /**
     * Returns the number of elements in the heap.
     * 
     * @returns {number} Number of elements
     */
    size() {
        return this.heap.length;
    }
    
    /**
     * Checks if the heap is empty.
     * 
     * @returns {boolean} True if heap is empty, false otherwise
     */
    isEmpty() {
        return this.heap.length === 0;
    }
    
    /**
     * Returns the branching exponent used by this heap.
     * 
     * @returns {number} The branching exponent
     */
    getBranchingExponent() {
        return this.branchingExponent;
    }
    
    /**
     * Returns the number of children each parent node has.
     * 
     * @returns {number} The number of children per parent
     */
    getChildrenPerParent() {
        return this.childrenPerParent;
    }
    
    /**
     * Returns a string representation of the heap.
     * 
     * @returns {string} String representation
     */
    toString() {
        return `PowerOfTwoMaxHeap(branchingExponent=${this.branchingExponent}, size=${this.heap.length}, elements=[${this.heap.join(', ')}])`;
    }
    
    /**
     * Verifies that the heap property is maintained.
     * This method is useful for debugging and testing.
     * 
     * @returns {boolean} True if the heap property is satisfied, false otherwise
     */
    verifyHeapProperty() {
        for (let i = 0; i < this.heap.length; i++) {
            const parent = this.heap[i];
            const childIndices = this.getChildIndices(i);
            
            for (const childIndex of childIndices) {
                if (parent < this.heap[childIndex]) {
                    return false; // Heap property violated
                }
            }
        }
        return true;
    }
}

// Export for Node.js or browser use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PowerOfTwoMaxHeap;
} else if (typeof window !== 'undefined') {
    window.PowerOfTwoMaxHeap = PowerOfTwoMaxHeap;
} 