-- ============================================================================
-- WALMART PET PRODUCTS DATABASE SCHEMA
-- ============================================================================
-- This schema satisfies the requirements for:
-- - Pet food, toys, and apparel products
-- - Product associations with animals and manufacturers
-- - Customer and transaction tracking
-- - Shipment tracking to Walmart locations
-- ============================================================================

-- Create the database
CREATE DATABASE IF NOT EXISTS walmart_pet_products;
USE walmart_pet_products;

-- ============================================================================
-- CORE ENTITY TABLES
-- ============================================================================

-- Manufacturers
CREATE TABLE manufacturers (
    manufacturer_id INT PRIMARY KEY AUTO_INCREMENT,
    manufacturer_name VARCHAR(255) NOT NULL,
    contact_email VARCHAR(255),
    phone VARCHAR(20),
    address_line1 VARCHAR(255),
    address_line2 VARCHAR(255),
    city VARCHAR(100),
    state VARCHAR(50),
    zip_code VARCHAR(20),
    country VARCHAR(50) DEFAULT 'USA',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_manufacturer_name (manufacturer_name),
    INDEX idx_active (is_active)
);

-- Animals (Pet Types)
CREATE TABLE animals (
    animal_id INT PRIMARY KEY AUTO_INCREMENT,
    animal_name VARCHAR(100) NOT NULL,
    species VARCHAR(100),
    description TEXT,
    average_lifespan_years INT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_animal_name (animal_name),
    INDEX idx_species (species)
);

-- Product Categories
CREATE TABLE product_categories (
    category_id INT PRIMARY KEY AUTO_INCREMENT,
    category_name VARCHAR(100) NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_category_name (category_name)
);

-- ============================================================================
-- PRODUCT TABLES
-- ============================================================================

-- Base Products Table (Common attributes for all products)
CREATE TABLE products (
    product_id INT PRIMARY KEY AUTO_INCREMENT,
    sku VARCHAR(50) UNIQUE NOT NULL,
    product_name VARCHAR(255) NOT NULL,
    category_id INT NOT NULL,
    manufacturer_id INT NOT NULL,
    base_price DECIMAL(10,2) NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES product_categories(category_id),
    FOREIGN KEY (manufacturer_id) REFERENCES manufacturers(manufacturer_id),
    INDEX idx_sku (sku),
    INDEX idx_product_name (product_name),
    INDEX idx_category (category_id),
    INDEX idx_manufacturer (manufacturer_id),
    INDEX idx_active (is_active)
);

-- Pet Food Products (Specific attributes for pet food)
CREATE TABLE pet_food_products (
    product_id INT PRIMARY KEY,
    weight DECIMAL(8,2) NOT NULL,
    weight_unit ENUM('oz', 'lb', 'kg', 'g') DEFAULT 'lb',
    flavor VARCHAR(100) NOT NULL,
    target_health_condition VARCHAR(255),
    ingredients TEXT,
    nutritional_info TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE
);

-- Pet Toy Products (Specific attributes for pet toys)
CREATE TABLE pet_toy_products (
    product_id INT PRIMARY KEY,
    material VARCHAR(100) NOT NULL,
    durability ENUM('low', 'medium', 'high', 'extreme') DEFAULT 'medium',
    size_category ENUM('small', 'medium', 'large', 'extra_large') DEFAULT 'medium',
    age_appropriate VARCHAR(100),
    safety_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE
);

-- Pet Apparel Products (Specific attributes for pet apparel)
CREATE TABLE pet_apparel_products (
    product_id INT PRIMARY KEY,
    color VARCHAR(50) NOT NULL,
    size ENUM('xs', 's', 'm', 'l', 'xl', 'xxl') NOT NULL,
    care_instructions TEXT NOT NULL,
    material_type VARCHAR(100),
    weather_appropriate ENUM('all_season', 'summer', 'winter', 'rain') DEFAULT 'all_season',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE
);

-- ============================================================================
-- RELATIONSHIP TABLES
-- ============================================================================

-- Product-Animal Associations (Many-to-Many)
CREATE TABLE product_animal_associations (
    association_id INT PRIMARY KEY AUTO_INCREMENT,
    product_id INT NOT NULL,
    animal_id INT NOT NULL,
    is_primary_target BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE,
    FOREIGN KEY (animal_id) REFERENCES animals(animal_id) ON DELETE CASCADE,
    UNIQUE KEY unique_product_animal (product_id, animal_id),
    INDEX idx_product (product_id),
    INDEX idx_animal (animal_id)
);

-- ============================================================================
-- CUSTOMER AND TRANSACTION TABLES
-- ============================================================================

-- Customers
CREATE TABLE customers (
    customer_id INT PRIMARY KEY AUTO_INCREMENT,
    customer_number VARCHAR(50) UNIQUE NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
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
    INDEX idx_name (first_name, last_name),
    INDEX idx_loyalty (loyalty_member)
);

-- Transactions
CREATE TABLE transactions (
    transaction_id INT PRIMARY KEY AUTO_INCREMENT,
    transaction_number VARCHAR(50) UNIQUE NOT NULL,
    customer_id INT NOT NULL,
    transaction_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    subtotal DECIMAL(10,2) NOT NULL,
    tax_amount DECIMAL(10,2) DEFAULT 0,
    discount_amount DECIMAL(10,2) DEFAULT 0,
    total_amount DECIMAL(10,2) NOT NULL,
    payment_method VARCHAR(50),
    transaction_status ENUM('pending', 'completed', 'cancelled', 'refunded') DEFAULT 'pending',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(customer_id),
    INDEX idx_transaction_number (transaction_number),
    INDEX idx_customer (customer_id),
    INDEX idx_transaction_date (transaction_date),
    INDEX idx_status (transaction_status)
);

-- Transaction Items (Products in each transaction)
CREATE TABLE transaction_items (
    transaction_item_id INT PRIMARY KEY AUTO_INCREMENT,
    transaction_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    discount_amount DECIMAL(10,2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (transaction_id) REFERENCES transactions(transaction_id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(product_id),
    INDEX idx_transaction (transaction_id),
    INDEX idx_product (product_id)
);

-- ============================================================================
-- LOCATION AND SHIPMENT TABLES
-- ============================================================================

-- Walmart Locations
CREATE TABLE walmart_locations (
    location_id INT PRIMARY KEY AUTO_INCREMENT,
    location_name VARCHAR(255) NOT NULL,
    zip_code VARCHAR(20) NOT NULL,
    address_line1 VARCHAR(255),
    address_line2 VARCHAR(255),
    city VARCHAR(100),
    state VARCHAR(50),
    phone VARCHAR(20),
    store_type ENUM('Supercenter', 'Neighborhood Market', 'Express') DEFAULT 'Supercenter',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_location_name (location_name),
    INDEX idx_zip_code (zip_code),
    INDEX idx_store_type (store_type),
    INDEX idx_active (is_active)
);

-- Shipments
CREATE TABLE shipments (
    shipment_id INT PRIMARY KEY AUTO_INCREMENT,
    shipment_number VARCHAR(50) UNIQUE NOT NULL,
    origin_location_id INT NOT NULL,
    destination_location_id INT NOT NULL,
    shipment_date DATE NOT NULL,
    expected_delivery_date DATE,
    actual_delivery_date DATE,
    shipment_status ENUM('pending', 'in_transit', 'delivered', 'cancelled') DEFAULT 'pending',
    carrier VARCHAR(100),
    tracking_number VARCHAR(100),
    total_weight DECIMAL(10,2),
    shipping_cost DECIMAL(10,2),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (origin_location_id) REFERENCES walmart_locations(location_id),
    FOREIGN KEY (destination_location_id) REFERENCES walmart_locations(location_id),
    INDEX idx_shipment_number (shipment_number),
    INDEX idx_origin (origin_location_id),
    INDEX idx_destination (destination_location_id),
    INDEX idx_shipment_date (shipment_date),
    INDEX idx_status (shipment_status)
);

-- Shipment Items (Products in each shipment with quantities)
CREATE TABLE shipment_items (
    shipment_item_id INT PRIMARY KEY AUTO_INCREMENT,
    shipment_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    unit_weight DECIMAL(8,2),
    total_weight DECIMAL(10,2),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (shipment_id) REFERENCES shipments(shipment_id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(product_id),
    UNIQUE KEY unique_shipment_product (shipment_id, product_id),
    INDEX idx_shipment (shipment_id),
    INDEX idx_product (product_id)
);

-- ============================================================================
-- INVENTORY TRACKING
-- ============================================================================

-- Inventory Levels at Locations
CREATE TABLE inventory (
    inventory_id INT PRIMARY KEY AUTO_INCREMENT,
    location_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity_on_hand INT DEFAULT 0,
    quantity_reserved INT DEFAULT 0,
    reorder_point INT DEFAULT 0,
    max_stock_level INT,
    last_restocked_date TIMESTAMP NULL,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (location_id) REFERENCES walmart_locations(location_id),
    FOREIGN KEY (product_id) REFERENCES products(product_id),
    UNIQUE KEY unique_location_product (location_id, product_id),
    INDEX idx_location (location_id),
    INDEX idx_product (product_id),
    INDEX idx_quantity (quantity_on_hand)
);

-- ============================================================================
-- INDEXES FOR PERFORMANCE OPTIMIZATION
-- ============================================================================

-- Composite indexes for common queries
CREATE INDEX idx_products_category_manufacturer ON products(category_id, manufacturer_id, is_active);
CREATE INDEX idx_transactions_customer_date ON transactions(customer_id, transaction_date, transaction_status);
CREATE INDEX idx_shipments_origin_destination ON shipments(origin_location_id, destination_location_id, shipment_status);
CREATE INDEX idx_inventory_location_quantity ON inventory(location_id, quantity_on_hand);

-- ============================================================================
-- VIEWS FOR COMMON QUERIES
-- ============================================================================

-- Product Summary View
CREATE VIEW product_summary AS
SELECT 
    p.product_id,
    p.sku,
    p.product_name,
    pc.category_name,
    m.manufacturer_name,
    p.base_price,
    p.is_active,
    CASE 
        WHEN pfp.product_id IS NOT NULL THEN 'Pet Food'
        WHEN ptp.product_id IS NOT NULL THEN 'Pet Toy'
        WHEN pap.product_id IS NOT NULL THEN 'Pet Apparel'
        ELSE 'Unknown'
    END as product_type,
    GROUP_CONCAT(DISTINCT a.animal_name) as target_animals
FROM products p
LEFT JOIN product_categories pc ON p.category_id = pc.category_id
LEFT JOIN manufacturers m ON p.manufacturer_id = m.manufacturer_id
LEFT JOIN pet_food_products pfp ON p.product_id = pfp.product_id
LEFT JOIN pet_toy_products ptp ON p.product_id = ptp.product_id
LEFT JOIN pet_apparel_products pap ON p.product_id = pap.product_id
LEFT JOIN product_animal_associations paa ON p.product_id = paa.product_id
LEFT JOIN animals a ON paa.animal_id = a.animal_id
GROUP BY p.product_id, p.sku, p.product_name, pc.category_name, m.manufacturer_name, p.base_price, p.is_active;

-- Customer Transaction Summary View
CREATE VIEW customer_transaction_summary AS
SELECT 
    c.customer_id,
    c.first_name,
    c.last_name,
    c.email,
    c.loyalty_member,
    COUNT(t.transaction_id) as total_transactions,
    SUM(t.total_amount) as total_spent,
    AVG(t.total_amount) as average_transaction_value,
    MAX(t.transaction_date) as last_transaction_date,
    MIN(t.transaction_date) as first_transaction_date
FROM customers c
LEFT JOIN transactions t ON c.customer_id = t.customer_id AND t.transaction_status = 'completed'
WHERE c.is_active = TRUE
GROUP BY c.customer_id, c.first_name, c.last_name, c.email, c.loyalty_member;

-- Shipment Summary View
CREATE VIEW shipment_summary AS
SELECT 
    s.shipment_id,
    s.shipment_number,
    origin.location_name as origin_location,
    origin.zip_code as origin_zip,
    dest.location_name as destination_location,
    dest.zip_code as destination_zip,
    s.shipment_date,
    s.expected_delivery_date,
    s.actual_delivery_date,
    s.shipment_status,
    s.carrier,
    COUNT(si.product_id) as total_products,
    SUM(si.quantity) as total_quantity,
    SUM(si.total_weight) as total_weight
FROM shipments s
LEFT JOIN walmart_locations origin ON s.origin_location_id = origin.location_id
LEFT JOIN walmart_locations dest ON s.destination_location_id = dest.location_id
LEFT JOIN shipment_items si ON s.shipment_id = si.shipment_id
GROUP BY s.shipment_id, s.shipment_number, origin.location_name, origin.zip_code, 
         dest.location_name, dest.zip_code, s.shipment_date, s.expected_delivery_date, 
         s.actual_delivery_date, s.shipment_status, s.carrier;

-- ============================================================================
-- STORED PROCEDURES FOR COMMON OPERATIONS
-- ============================================================================

-- Procedure to update inventory levels
DELIMITER //
CREATE PROCEDURE UpdateInventory(
    IN p_location_id INT,
    IN p_product_id INT,
    IN p_quantity_change INT
)
BEGIN
    DECLARE current_quantity INT DEFAULT 0;
    
    -- Get current quantity
    SELECT quantity_on_hand INTO current_quantity
    FROM inventory 
    WHERE location_id = p_location_id AND product_id = p_product_id;
    
    -- Update or insert inventory record
    IF current_quantity IS NOT NULL THEN
        UPDATE inventory 
        SET quantity_on_hand = current_quantity + p_quantity_change,
            last_updated = CURRENT_TIMESTAMP
        WHERE location_id = p_location_id AND product_id = p_product_id;
    ELSE
        INSERT INTO inventory (location_id, product_id, quantity_on_hand)
        VALUES (p_location_id, p_product_id, p_quantity_change);
    END IF;
END //
DELIMITER ;

-- Procedure to calculate customer analytics
DELIMITER //
CREATE PROCEDURE CalculateCustomerAnalytics(IN p_customer_id INT)
BEGIN
    DECLARE total_transactions_count INT DEFAULT 0;
    DECLARE total_spent_amount DECIMAL(12,2) DEFAULT 0;
    DECLARE avg_transaction_value DECIMAL(10,2) DEFAULT 0;
    DECLARE first_transaction_dt TIMESTAMP;
    DECLARE last_transaction_dt TIMESTAMP;
    
    -- Calculate metrics
    SELECT 
        COUNT(*),
        SUM(total_amount),
        AVG(total_amount),
        MIN(transaction_date),
        MAX(transaction_date)
    INTO 
        total_transactions_count,
        total_spent_amount,
        avg_transaction_value,
        first_transaction_dt,
        last_transaction_dt
    FROM transactions 
    WHERE customer_id = p_customer_id AND transaction_status = 'completed';
    
    -- Update customer loyalty points based on spending
    UPDATE customers 
    SET loyalty_points = FLOOR(total_spent_amount / 10) -- 1 point per $10 spent
    WHERE customer_id = p_customer_id;
END //
DELIMITER ;

-- ============================================================================
-- TRIGGERS FOR DATA INTEGRITY
-- ============================================================================

-- Trigger to update inventory when shipment is delivered
DELIMITER //
CREATE TRIGGER after_shipment_status_update
AFTER UPDATE ON shipments
FOR EACH ROW
BEGIN
    IF NEW.shipment_status = 'delivered' AND OLD.shipment_status != 'delivered' THEN
        -- Update inventory for all items in the shipment
        UPDATE inventory i
        JOIN shipment_items si ON i.product_id = si.product_id AND i.location_id = NEW.destination_location_id
        SET i.quantity_on_hand = i.quantity_on_hand + si.quantity,
            i.last_restocked_date = CURRENT_TIMESTAMP,
            i.last_updated = CURRENT_TIMESTAMP
        WHERE si.shipment_id = NEW.shipment_id;
    END IF;
END //
DELIMITER ;

-- Trigger to update customer analytics when transaction is completed
DELIMITER //
CREATE TRIGGER after_transaction_status_update
AFTER UPDATE ON transactions
FOR EACH ROW
BEGIN
    IF NEW.transaction_status = 'completed' AND OLD.transaction_status != 'completed' THEN
        CALL CalculateCustomerAnalytics(NEW.customer_id);
    END IF;
END //
DELIMITER ;

-- ============================================================================
-- SAMPLE DATA INSERTS
-- ============================================================================

-- Insert sample manufacturers
INSERT INTO manufacturers (manufacturer_name, contact_email, city, state) VALUES
('Purina PetCare', 'info@purina.com', 'St. Louis', 'MO'),
('Kong Company', 'info@kong.com', 'Golden', 'CO'),
('PetSmart', 'info@petsmart.com', 'Phoenix', 'AZ'),
('Blue Buffalo', 'info@bluebuffalo.com', 'Wilton', 'CT'),
('Nylabone', 'info@nylabone.com', 'Neptune City', 'NJ');

-- Insert sample animals
INSERT INTO animals (animal_name, species, average_lifespan_years) VALUES
('Dog', 'Canis familiaris', 12),
('Cat', 'Felis catus', 15),
('Bird', 'Various', 10),
('Fish', 'Various', 5),
('Small Animal', 'Various', 3);

-- Insert sample product categories
INSERT INTO product_categories (category_name, description) VALUES
('Pet Food', 'Food and nutrition products for pets'),
('Pet Toys', 'Toys and entertainment for pets'),
('Pet Apparel', 'Clothing and accessories for pets');

-- Insert sample Walmart locations
INSERT INTO walmart_locations (location_name, zip_code, city, state, store_type) VALUES
('Walmart Supercenter - Downtown', '62701', 'Springfield', 'IL', 'Supercenter'),
('Walmart Supercenter - Westside', '62702', 'Springfield', 'IL', 'Supercenter'),
('Walmart Neighborhood Market', '62703', 'Springfield', 'IL', 'Neighborhood Market'),
('Walmart Supercenter - North', '62704', 'Springfield', 'IL', 'Supercenter'),
('Walmart Express', '62705', 'Springfield', 'IL', 'Express');

-- Insert sample customers
INSERT INTO customers (customer_number, first_name, last_name, email, loyalty_member) VALUES
('CUST001', 'John', 'Smith', 'john.smith@email.com', TRUE),
('CUST002', 'Sarah', 'Johnson', 'sarah.johnson@email.com', TRUE),
('CUST003', 'Mike', 'Davis', 'mike.davis@email.com', FALSE),
('CUST004', 'Lisa', 'Wilson', 'lisa.wilson@email.com', TRUE),
('CUST005', 'David', 'Brown', 'david.brown@email.com', FALSE);

-- Insert sample products
INSERT INTO products (sku, product_name, category_id, manufacturer_id, base_price, description) VALUES
-- Pet Food Products
('PF001', 'Purina Dog Chow Complete', 1, 1, 24.99, 'Complete nutrition for adult dogs'),
('PF002', 'Blue Buffalo Cat Food', 1, 4, 32.99, 'Natural cat food with real chicken'),
('PF003', 'Purina Puppy Chow', 1, 1, 28.99, 'Complete nutrition for puppies'),

-- Pet Toy Products
('PT001', 'Kong Classic Dog Toy', 2, 2, 12.99, 'Durable chew toy for dogs'),
('PT002', 'Nylabone Chew Toy', 2, 5, 8.99, 'Dental chew toy for dogs'),
('PT003', 'Cat Teaser Toy', 2, 3, 6.99, 'Interactive toy for cats'),

-- Pet Apparel Products
('PA001', 'Dog Winter Jacket', 3, 3, 29.99, 'Warm jacket for dogs'),
('PA002', 'Cat Collar with Bell', 3, 3, 9.99, 'Decorative collar for cats'),
('PA003', 'Dog Rain Coat', 3, 3, 19.99, 'Waterproof coat for dogs');

-- Insert pet food specific data
INSERT INTO pet_food_products (product_id, weight, weight_unit, flavor, target_health_condition) VALUES
(1, 40, 'lb', 'Chicken & Rice', 'General Health'),
(2, 15, 'lb', 'Chicken & Brown Rice', 'Weight Management'),
(3, 30, 'lb', 'Chicken & Rice', 'Puppy Growth');

-- Insert pet toy specific data
INSERT INTO pet_toy_products (product_id, material, durability, size_category) VALUES
(4, 'Natural Rubber', 'high', 'large'),
(5, 'Nylon', 'medium', 'medium'),
(6, 'Fabric & Plastic', 'low', 'small');

-- Insert pet apparel specific data
INSERT INTO pet_apparel_products (product_id, color, size, care_instructions) VALUES
(7, 'Red', 'l', 'Machine wash cold, tumble dry low'),
(8, 'Blue', 's', 'Hand wash only'),
(9, 'Yellow', 'm', 'Machine wash cold, air dry');

-- Insert product-animal associations
INSERT INTO product_animal_associations (product_id, animal_id, is_primary_target) VALUES
-- Dog products
(1, 1, TRUE), (3, 1, TRUE), (4, 1, TRUE), (5, 1, TRUE), (7, 1, TRUE), (9, 1, TRUE),
-- Cat products
(2, 2, TRUE), (6, 2, TRUE), (8, 2, TRUE),
-- General pet products
(1, 1, FALSE), (2, 2, FALSE), (4, 1, FALSE);

-- ============================================================================
-- COMMENTS AND DOCUMENTATION
-- ============================================================================

/*
This database schema satisfies all the specified requirements:

1. PRODUCT REQUIREMENTS:
   - Pet food: name, manufacturer, weight, flavor, target health condition ✓
   - Pet toys: material, name, manufacturer, durability ✓
   - Pet apparel: color, manufacturer, size, name, care instructions ✓

2. PRODUCT ASSOCIATIONS:
   - Each product associated with one or more animals ✓
   - Each product associated with a manufacturer ✓

3. CUSTOMER AND TRANSACTION TRACKING:
   - Customer names and email addresses ✓
   - Customers can make transactions to purchase one or more products ✓
   - Each transaction stores date and products involved ✓

4. SHIPMENT TRACKING:
   - Walmart locations with name and zip code ✓
   - Shipments with origin, destination, and products with quantities ✓

ADDITIONAL FEATURES:
- Proper normalization (3NF)
- Comprehensive indexing for performance
- Views for common queries
- Stored procedures for business logic
- Triggers for data integrity
- Audit trail capabilities
- Scalable design for future growth

This schema provides a solid foundation for the Walmart Pet Products database system.
*/ 