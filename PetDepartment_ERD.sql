-- ============================================================================
-- WALMART PET DEPARTMENT CENTRALIZED DATABASE SCHEMA
-- ============================================================================
-- This schema serves as a single source of truth for all pet-related data
-- across the Walmart Pet Department's various systems and databases.
-- ============================================================================

-- Create the database
CREATE DATABASE IF NOT EXISTS walmart_pet_department;
USE walmart_pet_department;

-- ============================================================================
-- CORE ENTITY TABLES
-- ============================================================================

-- Pet Products (Inventory)
CREATE TABLE products (
    product_id INT PRIMARY KEY AUTO_INCREMENT,
    sku VARCHAR(50) UNIQUE NOT NULL,
    product_name VARCHAR(255) NOT NULL,
    description TEXT,
    brand_id INT,
    category_id INT,
    subcategory_id INT,
    weight DECIMAL(8,2),
    weight_unit ENUM('oz', 'lb', 'kg', 'g') DEFAULT 'lb',
    dimensions VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_sku (sku),
    INDEX idx_brand (brand_id),
    INDEX idx_category (category_id),
    INDEX idx_active (is_active)
);

-- Product Categories
CREATE TABLE categories (
    category_id INT PRIMARY KEY AUTO_INCREMENT,
    category_name VARCHAR(100) NOT NULL,
    description TEXT,
    parent_category_id INT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (parent_category_id) REFERENCES categories(category_id) ON DELETE SET NULL
);

-- Product Subcategories
CREATE TABLE subcategories (
    subcategory_id INT PRIMARY KEY AUTO_INCREMENT,
    subcategory_name VARCHAR(100) NOT NULL,
    category_id INT NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(category_id) ON DELETE CASCADE
);

-- Brands
CREATE TABLE brands (
    brand_id INT PRIMARY KEY AUTO_INCREMENT,
    brand_name VARCHAR(100) NOT NULL,
    description TEXT,
    website VARCHAR(255),
    contact_email VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Pet Types
CREATE TABLE pet_types (
    pet_type_id INT PRIMARY KEY AUTO_INCREMENT,
    pet_type_name VARCHAR(50) NOT NULL,
    description TEXT,
    average_lifespan_years INT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Pet Breeds
CREATE TABLE breeds (
    breed_id INT PRIMARY KEY AUTO_INCREMENT,
    breed_name VARCHAR(100) NOT NULL,
    pet_type_id INT NOT NULL,
    description TEXT,
    average_weight DECIMAL(6,2),
    weight_unit ENUM('oz', 'lb', 'kg', 'g') DEFAULT 'lb',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (pet_type_id) REFERENCES pet_types(pet_type_id) ON DELETE CASCADE,
    INDEX idx_pet_type (pet_type_id)
);

-- ============================================================================
-- INVENTORY AND PRICING TABLES
-- ============================================================================

-- Inventory Levels
CREATE TABLE inventory (
    inventory_id INT PRIMARY KEY AUTO_INCREMENT,
    product_id INT NOT NULL,
    store_id INT NOT NULL,
    quantity_on_hand INT DEFAULT 0,
    quantity_reserved INT DEFAULT 0,
    reorder_point INT DEFAULT 0,
    max_stock_level INT,
    last_restocked_date TIMESTAMP NULL,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE,
    UNIQUE KEY unique_product_store (product_id, store_id),
    INDEX idx_store (store_id),
    INDEX idx_quantity (quantity_on_hand)
);

-- Product Pricing
CREATE TABLE product_pricing (
    pricing_id INT PRIMARY KEY AUTO_INCREMENT,
    product_id INT NOT NULL,
    store_id INT NOT NULL,
    regular_price DECIMAL(10,2) NOT NULL,
    sale_price DECIMAL(10,2) NULL,
    cost_price DECIMAL(10,2) NULL,
    markup_percentage DECIMAL(5,2) NULL,
    price_effective_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    price_end_date TIMESTAMP NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE,
    UNIQUE KEY unique_product_store_price (product_id, store_id, price_effective_date),
    INDEX idx_store_price (store_id, is_active)
);

-- ============================================================================
-- STORE AND LOCATION TABLES
-- ============================================================================

-- Stores
CREATE TABLE stores (
    store_id INT PRIMARY KEY AUTO_INCREMENT,
    store_number VARCHAR(20) UNIQUE NOT NULL,
    store_name VARCHAR(255) NOT NULL,
    address_line1 VARCHAR(255) NOT NULL,
    address_line2 VARCHAR(255),
    city VARCHAR(100) NOT NULL,
    state VARCHAR(50) NOT NULL,
    zip_code VARCHAR(20) NOT NULL,
    country VARCHAR(50) DEFAULT 'USA',
    phone VARCHAR(20),
    email VARCHAR(255),
    store_manager VARCHAR(255),
    store_type ENUM('Supercenter', 'Neighborhood Market', 'Express') DEFAULT 'Supercenter',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_store_number (store_number),
    INDEX idx_location (city, state)
);

-- Store Departments
CREATE TABLE store_departments (
    department_id INT PRIMARY KEY AUTO_INCREMENT,
    store_id INT NOT NULL,
    department_name VARCHAR(100) NOT NULL,
    department_code VARCHAR(10) NOT NULL,
    manager_name VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (store_id) REFERENCES stores(store_id) ON DELETE CASCADE,
    UNIQUE KEY unique_store_dept (store_id, department_code)
);

-- ============================================================================
-- CUSTOMER AND SALES TABLES
-- ============================================================================

-- Customers
CREATE TABLE customers (
    customer_id INT PRIMARY KEY AUTO_INCREMENT,
    customer_number VARCHAR(50) UNIQUE NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE,
    phone VARCHAR(20),
    date_of_birth DATE,
    address_line1 VARCHAR(255),
    address_line2 VARCHAR(255),
    city VARCHAR(100),
    state VARCHAR(50),
    zip_code VARCHAR(20),
    country VARCHAR(50) DEFAULT 'USA',
    loyalty_member BOOLEAN DEFAULT FALSE,
    loyalty_points INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_customer_number (customer_number),
    INDEX idx_email (email),
    INDEX idx_loyalty (loyalty_member)
);

-- Customer Pets
CREATE TABLE customer_pets (
    pet_id INT PRIMARY KEY AUTO_INCREMENT,
    customer_id INT NOT NULL,
    pet_name VARCHAR(100) NOT NULL,
    pet_type_id INT NOT NULL,
    breed_id INT,
    birth_date DATE,
    weight DECIMAL(6,2),
    weight_unit ENUM('oz', 'lb', 'kg', 'g') DEFAULT 'lb',
    color VARCHAR(100),
    microchip_number VARCHAR(50),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(customer_id) ON DELETE CASCADE,
    FOREIGN KEY (pet_type_id) REFERENCES pet_types(pet_type_id),
    FOREIGN KEY (breed_id) REFERENCES breeds(breed_id),
    INDEX idx_customer (customer_id),
    INDEX idx_pet_type (pet_type_id)
);

-- Orders
CREATE TABLE orders (
    order_id INT PRIMARY KEY AUTO_INCREMENT,
    order_number VARCHAR(50) UNIQUE NOT NULL,
    customer_id INT,
    store_id INT NOT NULL,
    order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    order_status ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled', 'returned') DEFAULT 'pending',
    order_type ENUM('in_store', 'online', 'pickup', 'delivery') DEFAULT 'in_store',
    subtotal DECIMAL(10,2) NOT NULL,
    tax_amount DECIMAL(10,2) DEFAULT 0,
    discount_amount DECIMAL(10,2) DEFAULT 0,
    total_amount DECIMAL(10,2) NOT NULL,
    payment_method VARCHAR(50),
    shipping_address TEXT,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(customer_id) ON DELETE SET NULL,
    FOREIGN KEY (store_id) REFERENCES stores(store_id),
    INDEX idx_order_number (order_number),
    INDEX idx_customer (customer_id),
    INDEX idx_store (store_id),
    INDEX idx_order_date (order_date),
    INDEX idx_status (order_status)
);

-- Order Items
CREATE TABLE order_items (
    order_item_id INT PRIMARY KEY AUTO_INCREMENT,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    discount_amount DECIMAL(10,2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(product_id),
    INDEX idx_order (order_id),
    INDEX idx_product (product_id)
);

-- ============================================================================
-- SUPPLIER AND PURCHASING TABLES
-- ============================================================================

-- Suppliers
CREATE TABLE suppliers (
    supplier_id INT PRIMARY KEY AUTO_INCREMENT,
    supplier_name VARCHAR(255) NOT NULL,
    contact_person VARCHAR(255),
    email VARCHAR(255),
    phone VARCHAR(20),
    address_line1 VARCHAR(255),
    address_line2 VARCHAR(255),
    city VARCHAR(100),
    state VARCHAR(50),
    zip_code VARCHAR(20),
    country VARCHAR(50) DEFAULT 'USA',
    tax_id VARCHAR(50),
    payment_terms VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_supplier_name (supplier_name)
);

-- Product Suppliers
CREATE TABLE product_suppliers (
    product_supplier_id INT PRIMARY KEY AUTO_INCREMENT,
    product_id INT NOT NULL,
    supplier_id INT NOT NULL,
    supplier_product_code VARCHAR(100),
    supplier_cost DECIMAL(10,2),
    lead_time_days INT,
    minimum_order_quantity INT,
    is_primary_supplier BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE,
    FOREIGN KEY (supplier_id) REFERENCES suppliers(supplier_id) ON DELETE CASCADE,
    UNIQUE KEY unique_product_supplier (product_id, supplier_id),
    INDEX idx_supplier (supplier_id)
);

-- Purchase Orders
CREATE TABLE purchase_orders (
    po_id INT PRIMARY KEY AUTO_INCREMENT,
    po_number VARCHAR(50) UNIQUE NOT NULL,
    supplier_id INT NOT NULL,
    store_id INT NOT NULL,
    order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expected_delivery_date DATE,
    actual_delivery_date DATE,
    status ENUM('pending', 'ordered', 'shipped', 'received', 'cancelled') DEFAULT 'pending',
    total_amount DECIMAL(10,2) NOT NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (supplier_id) REFERENCES suppliers(supplier_id),
    FOREIGN KEY (store_id) REFERENCES stores(store_id),
    INDEX idx_po_number (po_number),
    INDEX idx_supplier (supplier_id),
    INDEX idx_store (store_id),
    INDEX idx_status (status)
);

-- Purchase Order Items
CREATE TABLE po_items (
    po_item_id INT PRIMARY KEY AUTO_INCREMENT,
    po_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity_ordered INT NOT NULL,
    quantity_received INT DEFAULT 0,
    unit_cost DECIMAL(10,2) NOT NULL,
    total_cost DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (po_id) REFERENCES purchase_orders(po_id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(product_id),
    INDEX idx_po (po_id),
    INDEX idx_product (product_id)
);

-- ============================================================================
-- EMPLOYEE AND STAFF TABLES
-- ============================================================================

-- Employees
CREATE TABLE employees (
    employee_id INT PRIMARY KEY AUTO_INCREMENT,
    employee_number VARCHAR(50) UNIQUE NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE,
    phone VARCHAR(20),
    hire_date DATE NOT NULL,
    termination_date DATE NULL,
    position VARCHAR(100),
    department VARCHAR(100),
    store_id INT,
    manager_id INT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (store_id) REFERENCES stores(store_id),
    FOREIGN KEY (manager_id) REFERENCES employees(employee_id),
    INDEX idx_employee_number (employee_number),
    INDEX idx_store (store_id),
    INDEX idx_manager (manager_id)
);

-- Employee Skills
CREATE TABLE employee_skills (
    skill_id INT PRIMARY KEY AUTO_INCREMENT,
    skill_name VARCHAR(100) NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Employee Skill Assignments
CREATE TABLE employee_skill_assignments (
    assignment_id INT PRIMARY KEY AUTO_INCREMENT,
    employee_id INT NOT NULL,
    skill_id INT NOT NULL,
    proficiency_level ENUM('beginner', 'intermediate', 'advanced', 'expert') DEFAULT 'beginner',
    certification_date DATE,
    expiry_date DATE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_id) REFERENCES employees(employee_id) ON DELETE CASCADE,
    FOREIGN KEY (skill_id) REFERENCES employee_skills(skill_id) ON DELETE CASCADE,
    UNIQUE KEY unique_employee_skill (employee_id, skill_id),
    INDEX idx_employee (employee_id),
    INDEX idx_skill (skill_id)
);

-- ============================================================================
-- PROMOTIONS AND MARKETING TABLES
-- ============================================================================

-- Promotions
CREATE TABLE promotions (
    promotion_id INT PRIMARY KEY AUTO_INCREMENT,
    promotion_name VARCHAR(255) NOT NULL,
    description TEXT,
    promotion_type ENUM('discount', 'bogo', 'clearance', 'seasonal', 'loyalty') NOT NULL,
    discount_percentage DECIMAL(5,2),
    discount_amount DECIMAL(10,2),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_promotion_type (promotion_type),
    INDEX idx_dates (start_date, end_date)
);

-- Product Promotions
CREATE TABLE product_promotions (
    product_promotion_id INT PRIMARY KEY AUTO_INCREMENT,
    promotion_id INT NOT NULL,
    product_id INT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (promotion_id) REFERENCES promotions(promotion_id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE,
    UNIQUE KEY unique_promotion_product (promotion_id, product_id),
    INDEX idx_promotion (promotion_id),
    INDEX idx_product (product_id)
);

-- ============================================================================
-- ANALYTICS AND REPORTING TABLES
-- ============================================================================

-- Sales Analytics
CREATE TABLE sales_analytics (
    analytics_id INT PRIMARY KEY AUTO_INCREMENT,
    date DATE NOT NULL,
    store_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity_sold INT DEFAULT 0,
    revenue DECIMAL(12,2) DEFAULT 0,
    cost_of_goods DECIMAL(12,2) DEFAULT 0,
    gross_profit DECIMAL(12,2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (store_id) REFERENCES stores(store_id),
    FOREIGN KEY (product_id) REFERENCES products(product_id),
    UNIQUE KEY unique_date_store_product (date, store_id, product_id),
    INDEX idx_date (date),
    INDEX idx_store (store_id),
    INDEX idx_product (product_id)
);

-- Customer Analytics
CREATE TABLE customer_analytics (
    customer_analytics_id INT PRIMARY KEY AUTO_INCREMENT,
    customer_id INT NOT NULL,
    total_orders INT DEFAULT 0,
    total_spent DECIMAL(12,2) DEFAULT 0,
    average_order_value DECIMAL(10,2) DEFAULT 0,
    last_order_date DATE,
    first_order_date DATE,
    loyalty_tier VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(customer_id) ON DELETE CASCADE,
    UNIQUE KEY unique_customer (customer_id),
    INDEX idx_loyalty_tier (loyalty_tier),
    INDEX idx_total_spent (total_spent)
);

-- ============================================================================
-- AUDIT AND LOGGING TABLES
-- ============================================================================

-- Audit Log
CREATE TABLE audit_log (
    audit_id INT PRIMARY KEY AUTO_INCREMENT,
    table_name VARCHAR(100) NOT NULL,
    record_id INT NOT NULL,
    action_type ENUM('INSERT', 'UPDATE', 'DELETE') NOT NULL,
    old_values JSON,
    new_values JSON,
    user_id INT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_table_record (table_name, record_id),
    INDEX idx_action (action_type),
    INDEX idx_timestamp (timestamp)
);

-- System Logs
CREATE TABLE system_logs (
    log_id INT PRIMARY KEY AUTO_INCREMENT,
    log_level ENUM('DEBUG', 'INFO', 'WARNING', 'ERROR', 'CRITICAL') NOT NULL,
    message TEXT NOT NULL,
    source VARCHAR(100),
    user_id INT,
    ip_address VARCHAR(45),
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_level (log_level),
    INDEX idx_timestamp (timestamp),
    INDEX idx_source (source)
);

-- ============================================================================
-- FOREIGN KEY CONSTRAINTS FOR PRODUCTS TABLE
-- ============================================================================

-- Add foreign key constraints to products table
ALTER TABLE products 
ADD CONSTRAINT fk_products_brand 
FOREIGN KEY (brand_id) REFERENCES brands(brand_id) ON DELETE SET NULL;

ALTER TABLE products 
ADD CONSTRAINT fk_products_category 
FOREIGN KEY (category_id) REFERENCES categories(category_id) ON DELETE SET NULL;

ALTER TABLE products 
ADD CONSTRAINT fk_products_subcategory 
FOREIGN KEY (subcategory_id) REFERENCES subcategories(subcategory_id) ON DELETE SET NULL;

-- ============================================================================
-- INDEXES FOR PERFORMANCE OPTIMIZATION
-- ============================================================================

-- Composite indexes for common queries
CREATE INDEX idx_product_category_brand ON products(category_id, brand_id, is_active);
CREATE INDEX idx_inventory_store_product ON inventory(store_id, product_id, quantity_on_hand);
CREATE INDEX idx_orders_customer_date ON orders(customer_id, order_date, order_status);
CREATE INDEX idx_sales_analytics_date_store ON sales_analytics(date, store_id);
CREATE INDEX idx_customer_analytics_spent ON customer_analytics(total_spent DESC);

-- ============================================================================
-- VIEWS FOR COMMON QUERIES
-- ============================================================================

-- Product Summary View
CREATE VIEW product_summary AS
SELECT 
    p.product_id,
    p.sku,
    p.product_name,
    b.brand_name,
    c.category_name,
    sc.subcategory_name,
    p.is_active,
    COUNT(DISTINCT i.store_id) as stores_carrying,
    SUM(i.quantity_on_hand) as total_inventory
FROM products p
LEFT JOIN brands b ON p.brand_id = b.brand_id
LEFT JOIN categories c ON p.category_id = c.category_id
LEFT JOIN subcategories sc ON p.subcategory_id = sc.subcategory_id
LEFT JOIN inventory i ON p.product_id = i.product_id
GROUP BY p.product_id, p.sku, p.product_name, b.brand_name, c.category_name, sc.subcategory_name, p.is_active;

-- Sales Performance View
CREATE VIEW sales_performance AS
SELECT 
    p.product_id,
    p.product_name,
    b.brand_name,
    c.category_name,
    SUM(sa.quantity_sold) as total_quantity_sold,
    SUM(sa.revenue) as total_revenue,
    SUM(sa.gross_profit) as total_profit,
    AVG(sa.revenue / NULLIF(sa.quantity_sold, 0)) as average_unit_price
FROM products p
LEFT JOIN brands b ON p.brand_id = b.brand_id
LEFT JOIN categories c ON p.category_id = c.category_id
LEFT JOIN sales_analytics sa ON p.product_id = sa.product_id
WHERE sa.date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
GROUP BY p.product_id, p.product_name, b.brand_name, c.category_name;

-- Customer Loyalty View
CREATE VIEW customer_loyalty_summary AS
SELECT 
    c.customer_id,
    c.first_name,
    c.last_name,
    c.email,
    c.loyalty_member,
    ca.total_orders,
    ca.total_spent,
    ca.average_order_value,
    ca.loyalty_tier,
    COUNT(cp.pet_id) as number_of_pets
FROM customers c
LEFT JOIN customer_analytics ca ON c.customer_id = ca.customer_id
LEFT JOIN customer_pets cp ON c.customer_id = cp.customer_id AND cp.is_active = TRUE
WHERE c.is_active = TRUE
GROUP BY c.customer_id, c.first_name, c.last_name, c.email, c.loyalty_member, 
         ca.total_orders, ca.total_spent, ca.average_order_value, ca.loyalty_tier;

-- ============================================================================
-- STORED PROCEDURES FOR COMMON OPERATIONS
-- ============================================================================

-- Procedure to update inventory levels
DELIMITER //
CREATE PROCEDURE UpdateInventory(
    IN p_product_id INT,
    IN p_store_id INT,
    IN p_quantity_change INT
)
BEGIN
    DECLARE current_quantity INT DEFAULT 0;
    
    -- Get current quantity
    SELECT quantity_on_hand INTO current_quantity
    FROM inventory 
    WHERE product_id = p_product_id AND store_id = p_store_id;
    
    -- Update or insert inventory record
    IF current_quantity IS NOT NULL THEN
        UPDATE inventory 
        SET quantity_on_hand = current_quantity + p_quantity_change,
            last_updated = CURRENT_TIMESTAMP
        WHERE product_id = p_product_id AND store_id = p_store_id;
    ELSE
        INSERT INTO inventory (product_id, store_id, quantity_on_hand)
        VALUES (p_product_id, p_store_id, p_quantity_change);
    END IF;
END //
DELIMITER ;

-- Procedure to calculate customer analytics
DELIMITER //
CREATE PROCEDURE CalculateCustomerAnalytics(IN p_customer_id INT)
BEGIN
    DECLARE total_orders_count INT DEFAULT 0;
    DECLARE total_spent_amount DECIMAL(12,2) DEFAULT 0;
    DECLARE avg_order_value DECIMAL(10,2) DEFAULT 0;
    DECLARE first_order_dt DATE;
    DECLARE last_order_dt DATE;
    
    -- Calculate metrics
    SELECT 
        COUNT(*),
        SUM(total_amount),
        AVG(total_amount),
        MIN(order_date),
        MAX(order_date)
    INTO 
        total_orders_count,
        total_spent_amount,
        avg_order_value,
        first_order_dt,
        last_order_dt
    FROM orders 
    WHERE customer_id = p_customer_id AND order_status != 'cancelled';
    
    -- Update or insert customer analytics
    INSERT INTO customer_analytics (
        customer_id, total_orders, total_spent, average_order_value, 
        first_order_date, last_order_date
    ) VALUES (
        p_customer_id, total_orders_count, total_spent_amount, avg_order_value,
        first_order_dt, last_order_dt
    ) ON DUPLICATE KEY UPDATE
        total_orders = total_orders_count,
        total_spent = total_spent_amount,
        average_order_value = avg_order_value,
        first_order_date = first_order_dt,
        last_order_date = last_order_dt,
        updated_at = CURRENT_TIMESTAMP;
END //
DELIMITER ;

-- ============================================================================
-- TRIGGERS FOR DATA INTEGRITY
-- ============================================================================

-- Trigger to update inventory when order is placed
DELIMITER //
CREATE TRIGGER after_order_item_insert
AFTER INSERT ON order_items
FOR EACH ROW
BEGIN
    CALL UpdateInventory(NEW.product_id, 
                        (SELECT store_id FROM orders WHERE order_id = NEW.order_id), 
                        -NEW.quantity);
END //
DELIMITER ;

-- Trigger to update customer analytics when order is completed
DELIMITER //
CREATE TRIGGER after_order_status_update
AFTER UPDATE ON orders
FOR EACH ROW
BEGIN
    IF NEW.order_status = 'delivered' AND OLD.order_status != 'delivered' THEN
        CALL CalculateCustomerAnalytics(NEW.customer_id);
    END IF;
END //
DELIMITER ;

-- ============================================================================
-- SAMPLE DATA INSERTS (FOR TESTING)
-- ============================================================================

-- Insert sample pet types
INSERT INTO pet_types (pet_type_name, description, average_lifespan_years) VALUES
('Dog', 'Canine companion animals', 12),
('Cat', 'Feline companion animals', 15),
('Fish', 'Aquatic pets', 5),
('Bird', 'Avian companion animals', 10),
('Small Animal', 'Hamsters, guinea pigs, rabbits', 3);

-- Insert sample categories
INSERT INTO categories (category_name, description) VALUES
('Food', 'Pet food and nutrition products'),
('Toys', 'Pet toys and entertainment'),
('Health', 'Pet health and wellness products'),
('Grooming', 'Pet grooming and hygiene products'),
('Accessories', 'Pet accessories and equipment');

-- Insert sample subcategories
INSERT INTO subcategories (subcategory_name, category_id, description) VALUES
('Dry Food', 1, 'Dry kibble and pellets'),
('Wet Food', 1, 'Canned and wet food'),
('Treats', 1, 'Pet treats and snacks'),
('Chew Toys', 2, 'Durable chew toys'),
('Interactive Toys', 2, 'Puzzle and interactive toys'),
('Supplements', 3, 'Vitamins and supplements'),
('Medications', 3, 'Pet medications'),
('Shampoo', 4, 'Pet shampoos and conditioners'),
('Brushes', 4, 'Grooming brushes and combs'),
('Collars', 5, 'Pet collars and leashes'),
('Beds', 5, 'Pet beds and bedding');

-- Insert sample brands
INSERT INTO brands (brand_name, description) VALUES
('Purina', 'Premium pet nutrition'),
('Pedigree', 'Quality dog food'),
('Friskies', 'Cat food and treats'),
('Kong', 'Durable pet toys'),
('Hartz', 'Pet care products'),
('PetSafe', 'Pet training and safety products');

-- Insert sample stores
INSERT INTO stores (store_number, store_name, address_line1, city, state, zip_code, phone) VALUES
('1001', 'Walmart Supercenter - Downtown', '123 Main St', 'Springfield', 'IL', '62701', '217-555-0101'),
('1002', 'Walmart Supercenter - Westside', '456 Oak Ave', 'Springfield', 'IL', '62702', '217-555-0102'),
('1003', 'Walmart Neighborhood Market', '789 Pine St', 'Springfield', 'IL', '62703', '217-555-0103');

-- ============================================================================
-- COMMENTS AND DOCUMENTATION
-- ============================================================================

/*
This database schema provides a comprehensive single source of truth for the Walmart Pet Department.

Key Features:
1. Complete product catalog with categories, subcategories, and brands
2. Multi-store inventory management
3. Customer relationship management with pet profiles
4. Sales tracking and analytics
5. Supplier and purchasing management
6. Employee management with skills tracking
7. Promotional campaign management
8. Comprehensive audit logging
9. Performance-optimized indexes and views
10. Automated triggers and stored procedures

The schema supports:
- Real-time inventory tracking across all stores
- Customer loyalty programs
- Detailed sales analytics and reporting
- Supplier relationship management
- Employee skill development tracking
- Promotional campaign effectiveness measurement
- Complete audit trail for compliance

This centralized database eliminates data silos and provides consistent, reliable data for all pet department operations.
*/ 