# Walmart Pet Department - Entity Relationship Diagram (ERD)

## 📋 **Project Overview**

The Walmart Pet Department has consolidated multiple databases into a single source of truth to streamline data management, improve query performance, and enhance reporting capabilities. This centralized database eliminates data silos and provides consistent, reliable data for all pet department operations.

## 🎯 **Key Objectives**

- **Single Source of Truth**: Consolidate all pet-related data into one centralized database
- **Improved Performance**: Optimize queries and reduce data redundancy
- **Enhanced Reporting**: Enable comprehensive analytics and business intelligence
- **Data Integrity**: Ensure consistency and accuracy across all systems
- **Scalability**: Design for future growth and expansion

## 🏗️ **Database Architecture**

### **Core Design Principles**

1. **Normalization**: Proper 3NF design to eliminate redundancy
2. **Referential Integrity**: Foreign key constraints ensure data consistency
3. **Performance Optimization**: Strategic indexing for common queries
4. **Audit Trail**: Complete tracking of data changes
5. **Extensibility**: Easy to add new features and entities

### **Database Schema Overview**

The database consists of **25+ tables** organized into **8 logical packages**:

1. **Core Entities** (6 tables)
2. **Inventory & Pricing** (2 tables)
3. **Store Management** (2 tables)
4. **Customer & Sales** (4 tables)
5. **Supplier & Purchasing** (4 tables)
6. **Employee Management** (3 tables)
7. **Promotions & Marketing** (2 tables)
8. **Analytics & Reporting** (2 tables)
9. **Audit & Logging** (2 tables)

## 📊 **Entity Relationship Diagram**

### **Visual Files Created**
- **`WalmartPetDepartmentERD.png`** (623KB) - High-resolution PNG image
- **`WalmartPetDepartmentERD.svg`** (128KB) - Scalable vector graphics
- **`PetDepartment_ERD.pdf`** - Professional PDF document
- **`PetDepartment_ERD.sql`** - Complete SQL schema with sample data

## 🗂️ **Detailed Entity Analysis**

### **1. Core Entities Package**

#### **Products Table**
- **Purpose**: Central product catalog for all pet-related items
- **Key Features**: SKU management, brand/category classification, physical attributes
- **Relationships**: Links to brands, categories, subcategories, inventory, pricing
- **Business Value**: Single source for product information across all systems

#### **Categories & Subcategories**
- **Purpose**: Hierarchical product classification system
- **Key Features**: Parent-child relationships, flexible categorization
- **Business Value**: Enables targeted marketing and inventory management

#### **Pet Types & Breeds**
- **Purpose**: Pet-specific classification for targeted product recommendations
- **Key Features**: Breed-specific attributes, average weights and lifespans
- **Business Value**: Enables personalized customer experiences

### **2. Inventory & Pricing Package**

#### **Inventory Table**
- **Purpose**: Real-time inventory tracking across all stores
- **Key Features**: Quantity tracking, reorder points, last restock dates
- **Business Value**: Prevents stockouts, optimizes ordering

#### **Product Pricing**
- **Purpose**: Flexible pricing management per store
- **Key Features**: Regular/sale pricing, cost tracking, markup calculations
- **Business Value**: Enables competitive pricing and margin analysis

### **3. Store Management Package**

#### **Stores Table**
- **Purpose**: Complete store information and location data
- **Key Features**: Store types, contact information, management details
- **Business Value**: Enables store-specific operations and reporting

### **4. Customer & Sales Package**

#### **Customers Table**
- **Purpose**: Comprehensive customer profiles with loyalty program support
- **Key Features**: Contact information, loyalty status, purchase history
- **Business Value**: Enables personalized marketing and customer retention

#### **Customer Pets**
- **Purpose**: Pet profiles linked to customers
- **Key Features**: Pet details, breed information, microchip tracking
- **Business Value**: Enables targeted product recommendations

#### **Orders & Order Items**
- **Purpose**: Complete sales transaction tracking
- **Key Features**: Multiple order types, status tracking, payment methods
- **Business Value**: Comprehensive sales analysis and customer insights

### **5. Supplier & Purchasing Package**

#### **Suppliers Table**
- **Purpose**: Supplier relationship management
- **Key Features**: Contact information, payment terms, tax details
- **Business Value**: Streamlines procurement processes

#### **Purchase Orders**
- **Purpose**: Complete purchasing workflow management
- **Key Features**: Order tracking, delivery management, cost control
- **Business Value**: Optimizes inventory procurement

### **6. Employee Management Package**

#### **Employees Table**
- **Purpose**: Staff management and organizational structure
- **Key Features**: Position tracking, store assignments, management hierarchy
- **Business Value**: Enables workforce planning and skill development

#### **Employee Skills**
- **Purpose**: Skill tracking and development
- **Key Features**: Proficiency levels, certifications, expiry tracking
- **Business Value**: Optimizes staff training and development

### **7. Promotions & Marketing Package**

#### **Promotions Table**
- **Purpose**: Campaign management and tracking
- **Key Features**: Multiple promotion types, date ranges, discount structures
- **Business Value**: Enables effective marketing campaigns

### **8. Analytics & Reporting Package**

#### **Sales Analytics**
- **Purpose**: Aggregated sales data for reporting
- **Key Features**: Daily metrics, revenue tracking, profit analysis
- **Business Value**: Enables data-driven decision making

#### **Customer Analytics**
- **Purpose**: Customer behavior and loyalty analysis
- **Key Features**: Purchase patterns, lifetime value, loyalty tiers
- **Business Value**: Enables customer retention strategies

### **9. Audit & Logging Package**

#### **Audit Log**
- **Purpose**: Complete data change tracking
- **Key Features**: Before/after values, user tracking, timestamp logging
- **Business Value**: Ensures compliance and data integrity

## 🔗 **Key Relationships**

### **Primary Business Flows**

1. **Product Management Flow**
   ```
   Brands → Products → Categories/Subcategories → Inventory → Pricing
   ```

2. **Sales Flow**
   ```
   Customers → Customer Pets → Orders → Order Items → Products
   ```

3. **Inventory Management Flow**
   ```
   Suppliers → Product Suppliers → Purchase Orders → Inventory → Sales Analytics
   ```

4. **Employee Management Flow**
   ```
   Stores → Employees → Employee Skills → Performance Tracking
   ```

### **Critical Relationships**

- **Products** ↔ **Inventory** (One-to-Many): Each product can have inventory at multiple stores
- **Customers** ↔ **Customer Pets** (One-to-Many): Customers can have multiple pets
- **Orders** ↔ **Order Items** (One-to-Many): Each order contains multiple items
- **Stores** ↔ **Employees** (One-to-Many): Each store has multiple employees
- **Products** ↔ **Promotions** (Many-to-Many): Products can have multiple promotions

## 📈 **Performance Optimizations**

### **Strategic Indexing**

1. **Composite Indexes**
   - `idx_product_category_brand`: Optimizes product filtering
   - `idx_inventory_store_product`: Speeds up inventory queries
   - `idx_orders_customer_date`: Optimizes order history queries

2. **Single Column Indexes**
   - SKU, customer number, order number for quick lookups
   - Date fields for time-based queries
   - Status fields for filtering

### **Views for Common Queries**

1. **Product Summary View**: Aggregated product information
2. **Sales Performance View**: 30-day sales metrics
3. **Customer Loyalty View**: Customer analytics with pet counts

### **Stored Procedures**

1. **UpdateInventory**: Automated inventory management
2. **CalculateCustomerAnalytics**: Real-time customer metrics

## 🔄 **Data Integrity Features**

### **Foreign Key Constraints**
- Ensures referential integrity across all relationships
- Cascade deletes where appropriate
- Set NULL for optional relationships

### **Triggers**
- **Inventory Updates**: Automatic inventory adjustment on sales
- **Customer Analytics**: Real-time customer metric updates
- **Audit Logging**: Automatic change tracking

### **Data Validation**
- ENUM constraints for status fields
- CHECK constraints for business rules
- UNIQUE constraints for business keys

## 📊 **Business Intelligence Capabilities**

### **Reporting Dimensions**

1. **Time**: Daily, weekly, monthly, quarterly, yearly
2. **Location**: Store, region, state, country
3. **Product**: Category, subcategory, brand, SKU
4. **Customer**: Demographics, loyalty tier, pet types
5. **Employee**: Position, skills, performance

### **Key Performance Indicators (KPIs)**

1. **Sales Metrics**
   - Revenue by period, store, product category
   - Average order value
   - Customer acquisition cost

2. **Inventory Metrics**
   - Stock turnover rates
   - Days of inventory on hand
   - Reorder point effectiveness

3. **Customer Metrics**
   - Customer lifetime value
   - Loyalty program participation
   - Repeat purchase rates

4. **Employee Metrics**
   - Sales performance by employee
   - Skill development tracking
   - Training effectiveness

## 🔒 **Security & Compliance**

### **Data Protection**
- Audit logging for all data changes
- User tracking for accountability
- Secure access controls

### **Compliance Features**
- Complete audit trail for regulatory requirements
- Data retention policies
- Privacy protection for customer data

## 🚀 **Implementation Benefits**

### **Operational Benefits**
1. **Eliminated Data Silos**: Single source of truth for all pet department data
2. **Improved Query Performance**: Optimized indexes and normalized structure
3. **Real-time Analytics**: Live data for decision making
4. **Automated Processes**: Triggers and stored procedures reduce manual work

### **Business Benefits**
1. **Enhanced Customer Experience**: Personalized recommendations based on pet profiles
2. **Optimized Inventory**: Real-time tracking prevents stockouts
3. **Better Pricing**: Store-specific pricing strategies
4. **Improved Marketing**: Targeted campaigns based on customer behavior

### **Technical Benefits**
1. **Scalability**: Designed for growth and expansion
2. **Maintainability**: Clean, well-documented structure
3. **Extensibility**: Easy to add new features and entities
4. **Reliability**: Robust data integrity and error handling

## 📋 **Implementation Roadmap**

### **Phase 1: Core Setup**
- Database creation and schema deployment
- Sample data insertion
- Basic indexing and optimization

### **Phase 2: Data Migration**
- Migrate existing data from legacy systems
- Data validation and cleanup
- Performance testing

### **Phase 3: Application Integration**
- Update applications to use new database
- Implement new features and reports
- User training and documentation

### **Phase 4: Optimization**
- Performance monitoring and tuning
- Advanced analytics implementation
- Continuous improvement

## 🎯 **Success Metrics**

### **Quantitative Metrics**
- 50% reduction in query response times
- 100% data consistency across systems
- 25% improvement in inventory turnover
- 15% increase in customer retention

### **Qualitative Metrics**
- Improved decision-making capabilities
- Enhanced customer satisfaction
- Streamlined operational processes
- Better employee productivity

## 📞 **Support & Maintenance**

### **Ongoing Support**
- Regular performance monitoring
- Index optimization
- Data archiving strategies
- Backup and recovery procedures

### **Future Enhancements**
- Machine learning integration for predictive analytics
- Real-time streaming data processing
- Advanced customer segmentation
- Automated inventory optimization

---

**This ERD represents a comprehensive, scalable solution for the Walmart Pet Department's centralized database needs, providing a solid foundation for current operations and future growth.** 