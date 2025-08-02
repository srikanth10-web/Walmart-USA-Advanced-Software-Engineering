class ModifiedHeap:
    """
    A modified heap where each parent node has 2^x children instead of the traditional 2 children.
    This heap maintains the heap property: parent nodes are always greater than or equal to their children.
    """
    
    def __init__(self, x=1):
        """
        Initialize the modified heap.
        
        Args:
            x (int): The exponent for the number of children. Each parent will have 2^x children.
                    Default is 1 (binary heap), x=2 means 4 children per parent, etc.
        """
        self.heap = []
        self.x = x
        self.children_per_parent = 2 ** x
    
    def _parent_index(self, child_index):
        """
        Calculate the parent index for a given child index.
        
        Args:
            child_index (int): Index of the child node
            
        Returns:
            int: Index of the parent node, or -1 if no parent exists
        """
        if child_index == 0:
            return -1  # Root node has no parent
        return (child_index - 1) // self.children_per_parent
    
    def _child_indices(self, parent_index):
        """
        Calculate the indices of all children for a given parent index.
        
        Args:
            parent_index (int): Index of the parent node
            
        Returns:
            list: List of child indices (may be empty if children don't exist)
        """
        start_child = parent_index * self.children_per_parent + 1
        return [start_child + i for i in range(self.children_per_parent) 
                if start_child + i < len(self.heap)]
    
    def _heapify_up(self, index):
        """
        Restore heap property by moving a node up the tree.
        
        Args:
            index (int): Index of the node to move up
        """
        parent_index = self._parent_index(index)
        
        while parent_index >= 0 and self.heap[index] > self.heap[parent_index]:
            # Swap with parent
            self.heap[index], self.heap[parent_index] = self.heap[parent_index], self.heap[index]
            index = parent_index
            parent_index = self._parent_index(index)
    
    def _heapify_down(self, index):
        """
        Restore heap property by moving a node down the tree.
        
        Args:
            index (int): Index of the node to move down
        """
        while True:
            child_indices = self._child_indices(index)
            
            if not child_indices:
                break  # No children, we're done
            
            # Find the largest child
            largest_child_index = child_indices[0]
            for child_index in child_indices[1:]:
                if self.heap[child_index] > self.heap[largest_child_index]:
                    largest_child_index = child_index
            
            # If the largest child is greater than the current node, swap
            if self.heap[largest_child_index] > self.heap[index]:
                self.heap[index], self.heap[largest_child_index] = self.heap[largest_child_index], self.heap[index]
                index = largest_child_index
            else:
                break  # Heap property is satisfied
    
    def insert(self, value):
        """
        Insert a new value into the heap.
        
        Args:
            value: The value to insert (must be comparable)
        """
        self.heap.append(value)
        self._heapify_up(len(self.heap) - 1)
    
    def pop_max(self):
        """
        Remove and return the maximum value from the heap.
        
        Returns:
            The maximum value in the heap
            
        Raises:
            IndexError: If the heap is empty
        """
        if not self.heap:
            raise IndexError("Cannot pop from empty heap")
        
        if len(self.heap) == 1:
            return self.heap.pop()
        
        # Store the maximum value (root)
        max_value = self.heap[0]
        
        # Move the last element to the root
        self.heap[0] = self.heap.pop()
        
        # Restore heap property
        self._heapify_down(0)
        
        return max_value
    
    def peek_max(self):
        """
        Return the maximum value without removing it.
        
        Returns:
            The maximum value in the heap
            
        Raises:
            IndexError: If the heap is empty
        """
        if not self.heap:
            raise IndexError("Cannot peek empty heap")
        return self.heap[0]
    
    def size(self):
        """
        Return the number of elements in the heap.
        
        Returns:
            int: Number of elements
        """
        return len(self.heap)
    
    def is_empty(self):
        """
        Check if the heap is empty.
        
        Returns:
            bool: True if heap is empty, False otherwise
        """
        return len(self.heap) == 0
    
    def __str__(self):
        """
        String representation of the heap.
        
        Returns:
            str: String representation
        """
        return f"ModifiedHeap(x={self.x}, size={len(self.heap)}, elements={self.heap})"
    
    def __repr__(self):
        return self.__str__()


# Example usage and testing
if __name__ == "__main__":
    # Test with different x values
    print("Testing Modified Heap with x=1 (binary heap):")
    heap1 = ModifiedHeap(x=1)
    
    # Insert some values
    test_values = [10, 5, 15, 3, 7, 12, 8, 20, 1, 9]
    for value in test_values:
        heap1.insert(value)
        print(f"After inserting {value}: {heap1}")
    
    # Pop all values
    print("\nPopping all values:")
    while not heap1.is_empty():
        max_val = heap1.pop_max()
        print(f"Popped: {max_val}, Remaining: {heap1}")
    
    print("\n" + "="*50)
    
    print("Testing Modified Heap with x=2 (4 children per parent):")
    heap2 = ModifiedHeap(x=2)
    
    # Insert the same values
    for value in test_values:
        heap2.insert(value)
        print(f"After inserting {value}: {heap2}")
    
    # Pop all values
    print("\nPopping all values:")
    while not heap2.is_empty():
        max_val = heap2.pop_max()
        print(f"Popped: {max_val}, Remaining: {heap2}") 