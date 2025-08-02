import unittest
from modified_heap import ModifiedHeap


class TestModifiedHeap(unittest.TestCase):
    
    def setUp(self):
        """Set up test fixtures before each test method."""
        pass
    
    def test_basic_operations_binary_heap(self):
        """Test basic operations with x=1 (binary heap)."""
        heap = ModifiedHeap(x=1)
        
        # Test empty heap
        self.assertTrue(heap.is_empty())
        self.assertEqual(heap.size(), 0)
        
        # Test insert
        heap.insert(10)
        self.assertFalse(heap.is_empty())
        self.assertEqual(heap.size(), 1)
        self.assertEqual(heap.peek_max(), 10)
        
        # Test multiple inserts
        heap.insert(5)
        heap.insert(15)
        heap.insert(3)
        
        self.assertEqual(heap.size(), 4)
        self.assertEqual(heap.peek_max(), 15)
        
        # Test pop_max
        max_val = heap.pop_max()
        self.assertEqual(max_val, 15)
        self.assertEqual(heap.size(), 3)
        self.assertEqual(heap.peek_max(), 10)
    
    def test_basic_operations_quad_heap(self):
        """Test basic operations with x=2 (4 children per parent)."""
        heap = ModifiedHeap(x=2)
        
        # Insert values
        values = [20, 10, 30, 5, 15, 25, 35, 1, 8, 12, 18, 22, 28, 32, 40]
        for value in values:
            heap.insert(value)
        
        # Verify heap property is maintained
        self.assertEqual(heap.peek_max(), 40)
        
        # Pop all values and verify they come out in descending order
        expected_order = sorted(values, reverse=True)
        actual_order = []
        
        while not heap.is_empty():
            actual_order.append(heap.pop_max())
        
        self.assertEqual(actual_order, expected_order)
    
    def test_heap_property_maintenance(self):
        """Test that heap property is maintained after operations."""
        heap = ModifiedHeap(x=1)
        
        # Insert values in random order
        values = [50, 30, 70, 20, 40, 60, 80, 10, 25, 35, 45, 55, 65, 75, 85]
        for value in values:
            heap.insert(value)
        
        # Verify heap property: parent >= all children
        for i in range(len(heap.heap)):
            parent = heap.heap[i]
            children = heap._child_indices(i)
            
            for child_index in children:
                self.assertGreaterEqual(parent, heap.heap[child_index])
    
    def test_edge_cases(self):
        """Test edge cases and error conditions."""
        heap = ModifiedHeap(x=1)
        
        # Test popping from empty heap
        with self.assertRaises(IndexError):
            heap.pop_max()
        
        with self.assertRaises(IndexError):
            heap.peek_max()
        
        # Test single element
        heap.insert(42)
        self.assertEqual(heap.pop_max(), 42)
        self.assertTrue(heap.is_empty())
        
        # Test two elements
        heap.insert(10)
        heap.insert(20)
        self.assertEqual(heap.pop_max(), 20)
        self.assertEqual(heap.pop_max(), 10)
    
    def test_different_x_values(self):
        """Test heap behavior with different x values."""
        for x in [1, 2, 3]:
            heap = ModifiedHeap(x=x)
            self.assertEqual(heap.children_per_parent, 2**x)
            
            # Insert some values
            values = [100, 50, 75, 25, 60, 80, 90, 10, 30, 40]
            for value in values:
                heap.insert(value)
            
            # Verify heap property
            for i in range(len(heap.heap)):
                parent = heap.heap[i]
                children = heap._child_indices(i)
                
                for child_index in children:
                    self.assertGreaterEqual(parent, heap.heap[child_index])
            
            # Verify correct ordering when popping
            expected_order = sorted(values, reverse=True)
            actual_order = []
            
            while not heap.is_empty():
                actual_order.append(heap.pop_max())
            
            self.assertEqual(actual_order, expected_order)
    
    def test_large_dataset(self):
        """Test with a larger dataset to ensure performance."""
        heap = ModifiedHeap(x=2)
        
        # Insert 1000 random values
        import random
        values = [random.randint(1, 1000) for _ in range(1000)]
        
        for value in values:
            heap.insert(value)
        
        # Verify heap property
        for i in range(len(heap.heap)):
            parent = heap.heap[i]
            children = heap._child_indices(i)
            
            for child_index in children:
                self.assertGreaterEqual(parent, heap.heap[child_index])
        
        # Verify correct ordering
        expected_order = sorted(values, reverse=True)
        actual_order = []
        
        while not heap.is_empty():
            actual_order.append(heap.pop_max())
        
        self.assertEqual(actual_order, expected_order)
    
    def test_duplicate_values(self):
        """Test handling of duplicate values."""
        heap = ModifiedHeap(x=1)
        
        # Insert duplicate values
        values = [10, 10, 20, 20, 15, 15, 5, 5]
        for value in values:
            heap.insert(value)
        
        # Verify heap property is maintained
        for i in range(len(heap.heap)):
            parent = heap.heap[i]
            children = heap._child_indices(i)
            
            for child_index in children:
                self.assertGreaterEqual(parent, heap.heap[child_index])
        
        # Verify all values can be popped
        self.assertEqual(heap.size(), len(values))
        
        popped_values = []
        while not heap.is_empty():
            popped_values.append(heap.pop_max())
        
        self.assertEqual(len(popped_values), len(values))
        self.assertEqual(sorted(popped_values, reverse=True), popped_values)
    
    def test_negative_values(self):
        """Test handling of negative values."""
        heap = ModifiedHeap(x=1)
        
        values = [-10, -5, -20, -15, -1, -100, -50]
        for value in values:
            heap.insert(value)
        
        # Verify correct ordering
        expected_order = sorted(values, reverse=True)
        actual_order = []
        
        while not heap.is_empty():
            actual_order.append(heap.pop_max())
        
        self.assertEqual(actual_order, expected_order)


if __name__ == '__main__':
    # Run the tests
    unittest.main(verbosity=2) 