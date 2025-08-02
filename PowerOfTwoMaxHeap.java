import java.util.ArrayList;
import java.util.List;
import java.util.NoSuchElementException;

/**
 * A power of two max heap implementation where each parent node has 2^branchingExponent children.
 * This heap maintains the heap property: parent nodes are always greater than or equal to their children.
 * 
 * @author Walmart Shipping Department
 */
public class PowerOfTwoMaxHeap<T extends Comparable<T>> {
    
    private final List<T> heap;
    private final int branchingExponent;
    private final int childrenPerParent;
    
    /**
     * Constructs a new power of two max heap.
     * 
     * @param branchingExponent the exponent for the number of children per parent (2^branchingExponent)
     * @throws IllegalArgumentException if branchingExponent is negative
     */
    public PowerOfTwoMaxHeap(int branchingExponent) {
        if (branchingExponent < 0) {
            throw new IllegalArgumentException("Branching exponent must be non-negative");
        }
        
        this.branchingExponent = branchingExponent;
        this.childrenPerParent = 1 << branchingExponent; // 2^branchingExponent
        this.heap = new ArrayList<>();
    }
    
    /**
     * Calculates the parent index for a given child index.
     * 
     * @param childIndex the index of the child node
     * @return the index of the parent node, or -1 if no parent exists (root node)
     */
    private int getParentIndex(int childIndex) {
        if (childIndex == 0) {
            return -1; // Root node has no parent
        }
        return (childIndex - 1) / childrenPerParent;
    }
    
    /**
     * Calculates the indices of all children for a given parent index.
     * 
     * @param parentIndex the index of the parent node
     * @return a list of child indices (may be empty if children don't exist)
     */
    private List<Integer> getChildIndices(int parentIndex) {
        List<Integer> childIndices = new ArrayList<>();
        int startChildIndex = parentIndex * childrenPerParent + 1;
        
        for (int i = 0; i < childrenPerParent && startChildIndex + i < heap.size(); i++) {
            childIndices.add(startChildIndex + i);
        }
        
        return childIndices;
    }
    
    /**
     * Restores the heap property by moving a node up the tree.
     * 
     * @param nodeIndex the index of the node to move up
     */
    private void heapifyUp(int nodeIndex) {
        int parentIndex = getParentIndex(nodeIndex);
        
        while (parentIndex >= 0 && heap.get(nodeIndex).compareTo(heap.get(parentIndex)) > 0) {
            // Swap with parent
            T temp = heap.get(nodeIndex);
            heap.set(nodeIndex, heap.get(parentIndex));
            heap.set(parentIndex, temp);
            
            nodeIndex = parentIndex;
            parentIndex = getParentIndex(nodeIndex);
        }
    }
    
    /**
     * Restores the heap property by moving a node down the tree.
     * 
     * @param nodeIndex the index of the node to move down
     */
    private void heapifyDown(int nodeIndex) {
        while (true) {
            List<Integer> childIndices = getChildIndices(nodeIndex);
            
            if (childIndices.isEmpty()) {
                break; // No children, we're done
            }
            
            // Find the largest child
            int largestChildIndex = childIndices.get(0);
            for (int i = 1; i < childIndices.size(); i++) {
                int childIndex = childIndices.get(i);
                if (heap.get(childIndex).compareTo(heap.get(largestChildIndex)) > 0) {
                    largestChildIndex = childIndex;
                }
            }
            
            // If the largest child is greater than the current node, swap
            if (heap.get(largestChildIndex).compareTo(heap.get(nodeIndex)) > 0) {
                T temp = heap.get(nodeIndex);
                heap.set(nodeIndex, heap.get(largestChildIndex));
                heap.set(largestChildIndex, temp);
                nodeIndex = largestChildIndex;
            } else {
                break; // Heap property is satisfied
            }
        }
    }
    
    /**
     * Inserts a new value into the heap.
     * 
     * @param value the value to insert (must not be null)
     * @throws IllegalArgumentException if value is null
     */
    public void insert(T value) {
        if (value == null) {
            throw new IllegalArgumentException("Cannot insert null value");
        }
        
        heap.add(value);
        heapifyUp(heap.size() - 1);
    }
    
    /**
     * Removes and returns the maximum value from the heap.
     * 
     * @return the maximum value in the heap
     * @throws NoSuchElementException if the heap is empty
     */
    public T popMax() {
        if (heap.isEmpty()) {
            throw new NoSuchElementException("Cannot pop from empty heap");
        }
        
        if (heap.size() == 1) {
            return heap.remove(0);
        }
        
        // Store the maximum value (root)
        T maxValue = heap.get(0);
        
        // Move the last element to the root
        heap.set(0, heap.remove(heap.size() - 1));
        
        // Restore heap property
        heapifyDown(0);
        
        return maxValue;
    }
    
    /**
     * Returns the maximum value without removing it.
     * 
     * @return the maximum value in the heap
     * @throws NoSuchElementException if the heap is empty
     */
    public T peekMax() {
        if (heap.isEmpty()) {
            throw new NoSuchElementException("Cannot peek empty heap");
        }
        return heap.get(0);
    }
    
    /**
     * Returns the number of elements in the heap.
     * 
     * @return the number of elements
     */
    public int size() {
        return heap.size();
    }
    
    /**
     * Checks if the heap is empty.
     * 
     * @return true if the heap is empty, false otherwise
     */
    public boolean isEmpty() {
        return heap.isEmpty();
    }
    
    /**
     * Returns the branching exponent used by this heap.
     * 
     * @return the branching exponent
     */
    public int getBranchingExponent() {
        return branchingExponent;
    }
    
    /**
     * Returns the number of children each parent node has.
     * 
     * @return the number of children per parent
     */
    public int getChildrenPerParent() {
        return childrenPerParent;
    }
    
    /**
     * Returns a string representation of the heap.
     * 
     * @return a string representation
     */
    @Override
    public String toString() {
        return String.format("PowerOfTwoMaxHeap(branchingExponent=%d, size=%d, elements=%s)", 
                           branchingExponent, heap.size(), heap.toString());
    }
    
    /**
     * Verifies that the heap property is maintained.
     * This method is useful for debugging and testing.
     * 
     * @return true if the heap property is satisfied, false otherwise
     */
    public boolean verifyHeapProperty() {
        for (int i = 0; i < heap.size(); i++) {
            T parent = heap.get(i);
            List<Integer> childIndices = getChildIndices(i);
            
            for (int childIndex : childIndices) {
                if (parent.compareTo(heap.get(childIndex)) < 0) {
                    return false; // Heap property violated
                }
            }
        }
        return true;
    }
} 