/**
 * Dynamically Reconfigurable Data Processor
 * 
 * This system implements a flexible data processing pipeline that can:
 * - Switch between different processing modes on the fly
 * - Toggle between different databases dynamically
 * - Validate data against databases when needed
 * - Extend with new modes and databases easily
 * 
 * Design Principles Applied:
 * - SOLID Principles (Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion)
 * - Strategy Pattern for processing modes
 * - Factory Pattern for database creation
 * - Observer Pattern for event handling
 * - Command Pattern for processing operations
 * - Dependency Injection for loose coupling
 * 
 * @author Walmart Data Processing Team
 */

// ============================================================================
// CORE INTERFACES AND ABSTRACTIONS
// ============================================================================

/**
 * Interface for data processing modes
 * Follows Interface Segregation Principle - clients only depend on methods they use
 */
class IProcessingMode {
    /**
     * Process the incoming data
     * @param {Object} data - The data to process
     * @param {IDatabase} database - Database instance for validation/storage
     * @returns {Promise<Object>} Processed data
     */
    async process(data, database) {
        throw new Error('process method must be implemented');
    }

    /**
     * Get the mode name for identification
     * @returns {string} Mode name
     */
    getName() {
        throw new Error('getName method must be implemented');
    }

    /**
     * Check if this mode requires database validation
     * @returns {boolean} True if validation is required
     */
    requiresValidation() {
        throw new Error('requiresValidation method must be implemented');
    }
}

/**
 * Interface for database operations
 * Follows Interface Segregation Principle
 */
class IDatabase {
    /**
     * Store data in the database
     * @param {Object} data - Data to store
     * @returns {Promise<boolean>} Success status
     */
    async store(data) {
        throw new Error('store method must be implemented');
    }

    /**
     * Validate data against existing records
     * @param {Object} data - Data to validate
     * @returns {Promise<ValidationResult>} Validation result
     */
    async validate(data) {
        throw new Error('validate method must be implemented');
    }

    /**
     * Get database name for identification
     * @returns {string} Database name
     */
    getName() {
        throw new Error('getName method must be implemented');
    }

    /**
     * Check if database is connected
     * @returns {Promise<boolean>} Connection status
     */
    async isConnected() {
        throw new Error('isConnected method must be implemented');
    }
}

/**
 * Validation result structure
 */
class ValidationResult {
    constructor(isValid, errors = [], warnings = []) {
        this.isValid = isValid;
        this.errors = errors;
        this.warnings = warnings;
        this.timestamp = new Date();
    }
}

// ============================================================================
// PROCESSING MODES IMPLEMENTATIONS
// ============================================================================

/**
 * Basic data processing mode - just stores data
 * Follows Single Responsibility Principle - only handles basic processing
 */
class BasicProcessingMode extends IProcessingMode {
    getName() {
        return 'basic';
    }

    requiresValidation() {
        return false;
    }

    async process(data, database) {
        console.log(`[${this.getName()}] Processing data:`, data);
        
        // Basic data transformation
        const processedData = {
            ...data,
            processedAt: new Date(),
            mode: this.getName()
        };

        // Store in database
        await database.store(processedData);
        
        return processedData;
    }
}

/**
 * Validation processing mode - validates data before storing
 * Follows Single Responsibility Principle - only handles validation processing
 */
class ValidationProcessingMode extends IProcessingMode {
    getName() {
        return 'validation';
    }

    requiresValidation() {
        return true;
    }

    async process(data, database) {
        console.log(`[${this.getName()}] Processing data with validation:`, data);
        
        // Validate data first
        const validationResult = await database.validate(data);
        
        if (!validationResult.isValid) {
            throw new Error(`Validation failed: ${validationResult.errors.join(', ')}`);
        }

        // Process data with validation info
        const processedData = {
            ...data,
            processedAt: new Date(),
            mode: this.getName(),
            validationResult: validationResult,
            warnings: validationResult.warnings
        };

        // Store in database
        await database.store(processedData);
        
        return processedData;
    }
}

/**
 * Aggregation processing mode - aggregates data before storing
 * Follows Single Responsibility Principle - only handles aggregation
 */
class AggregationProcessingMode extends IProcessingMode {
    constructor() {
        super();
        this.aggregationBuffer = new Map();
    }

    getName() {
        return 'aggregation';
    }

    requiresValidation() {
        return false;
    }

    async process(data, database) {
        console.log(`[${this.getName()}] Processing data with aggregation:`, data);
        
        // Aggregate data by key
        const key = data.category || 'default';
        if (!this.aggregationBuffer.has(key)) {
            this.aggregationBuffer.set(key, []);
        }
        
        this.aggregationBuffer.get(key).push(data);
        
        // Process when buffer reaches threshold
        if (this.aggregationBuffer.get(key).length >= 5) {
            const aggregatedData = this.aggregateData(key);
            await database.store(aggregatedData);
            this.aggregationBuffer.set(key, []);
            return aggregatedData;
        }
        
        return { status: 'buffered', key, count: this.aggregationBuffer.get(key).length };
    }

    aggregateData(key) {
        const items = this.aggregationBuffer.get(key);
        return {
            aggregatedAt: new Date(),
            mode: this.getName(),
            key: key,
            count: items.length,
            totalValue: items.reduce((sum, item) => sum + (item.value || 0), 0),
            averageValue: items.reduce((sum, item) => sum + (item.value || 0), 0) / items.length
        };
    }
}

/**
 * Real-time processing mode - processes data immediately with minimal latency
 * Follows Single Responsibility Principle - only handles real-time processing
 */
class RealTimeProcessingMode extends IProcessingMode {
    getName() {
        return 'realtime';
    }

    requiresValidation() {
        return true;
    }

    async process(data, database) {
        console.log(`[${this.getName()}] Processing data in real-time:`, data);
        
        // Quick validation
        const validationResult = await database.validate(data);
        
        if (!validationResult.isValid) {
            console.warn(`Real-time validation warning: ${validationResult.errors.join(', ')}`);
        }

        // Minimal processing for speed
        const processedData = {
            ...data,
            processedAt: new Date(),
            mode: this.getName(),
            latency: Date.now() - (data.timestamp || Date.now())
        };

        // Store immediately
        await database.store(processedData);
        
        return processedData;
    }
}

// ============================================================================
// DATABASE IMPLEMENTATIONS
// ============================================================================

/**
 * Abstract database class with common functionality
 * Follows Template Method Pattern
 */
class AbstractDatabase extends IDatabase {
    constructor(name, connectionString) {
        super();
        this.name = name;
        this.connectionString = connectionString;
        this.isConnectedFlag = false;
    }

    getName() {
        return this.name;
    }

    async connect() {
        console.log(`Connecting to ${this.name}...`);
        this.isConnectedFlag = true;
        return true;
    }

    async disconnect() {
        console.log(`Disconnecting from ${this.name}...`);
        this.isConnectedFlag = false;
        return true;
    }

    async isConnected() {
        return this.isConnectedFlag;
    }

    // Template method - subclasses must implement
    async _executeStore(data) {
        throw new Error('_executeStore must be implemented by subclass');
    }

    async _executeValidate(data) {
        throw new Error('_executeValidate must be implemented by subclass');
    }

    // Common store implementation
    async store(data) {
        if (!await this.isConnected()) {
            throw new Error(`Database ${this.name} is not connected`);
        }
        return await this._executeStore(data);
    }

    // Common validate implementation
    async validate(data) {
        if (!await this.isConnected()) {
            throw new Error(`Database ${this.name} is not connected`);
        }
        return await this._executeValidate(data);
    }
}

/**
 * PostgreSQL database implementation
 * Follows Liskov Substitution Principle - can be used anywhere IDatabase is expected
 */
class PostgreSQLDatabase extends AbstractDatabase {
    constructor(connectionString) {
        super('PostgreSQL', connectionString);
    }

    async _executeStore(data) {
        console.log(`[${this.name}] Storing data:`, data);
        // Simulate PostgreSQL storage
        return true;
    }

    async _executeValidate(data) {
        console.log(`[${this.name}] Validating data:`, data);
        // Simulate PostgreSQL validation
        const errors = [];
        const warnings = [];

        if (!data.id) {
            errors.push('ID is required');
        }

        if (data.value && data.value < 0) {
            warnings.push('Negative value detected');
        }

        return new ValidationResult(errors.length === 0, errors, warnings);
    }
}

/**
 * MongoDB database implementation
 * Follows Liskov Substitution Principle
 */
class MongoDBDatabase extends AbstractDatabase {
    constructor(connectionString) {
        super('MongoDB', connectionString);
    }

    async _executeStore(data) {
        console.log(`[${this.name}] Storing document:`, data);
        // Simulate MongoDB storage
        return true;
    }

    async _executeValidate(data) {
        console.log(`[${this.name}] Validating document:`, data);
        // Simulate MongoDB validation
        const errors = [];
        const warnings = [];

        if (!data._id && !data.id) {
            errors.push('Document ID is required');
        }

        if (data.tags && !Array.isArray(data.tags)) {
            warnings.push('Tags should be an array');
        }

        return new ValidationResult(errors.length === 0, errors, warnings);
    }
}

/**
 * Redis database implementation for caching
 * Follows Liskov Substitution Principle
 */
class RedisDatabase extends AbstractDatabase {
    constructor(connectionString) {
        super('Redis', connectionString);
        this.cache = new Map(); // Simulate Redis cache
    }

    async _executeStore(data) {
        console.log(`[${this.name}] Caching data:`, data);
        const key = data.id || `key_${Date.now()}`;
        this.cache.set(key, data);
        return true;
    }

    async _executeValidate(data) {
        console.log(`[${this.name}] Validating cached data:`, data);
        const errors = [];
        const warnings = [];

        // Check if data already exists in cache
        const existingKey = data.id || `key_${Date.now()}`;
        if (this.cache.has(existingKey)) {
            warnings.push('Data already exists in cache');
        }

        return new ValidationResult(errors.length === 0, errors, warnings);
    }
}

// ============================================================================
// FACTORY PATTERNS
// ============================================================================

/**
 * Database factory for creating database instances
 * Follows Factory Pattern and Open/Closed Principle
 */
class DatabaseFactory {
    static createDatabase(type, connectionString) {
        switch (type.toLowerCase()) {
            case 'postgresql':
            case 'postgres':
                return new PostgreSQLDatabase(connectionString);
            case 'mongodb':
            case 'mongo':
                return new MongoDBDatabase(connectionString);
            case 'redis':
                return new RedisDatabase(connectionString);
            default:
                throw new Error(`Unsupported database type: ${type}`);
        }
    }

    static getSupportedTypes() {
        return ['postgresql', 'mongodb', 'redis'];
    }
}

/**
 * Processing mode factory for creating mode instances
 * Follows Factory Pattern and Open/Closed Principle
 */
class ProcessingModeFactory {
    static createMode(type) {
        switch (type.toLowerCase()) {
            case 'basic':
                return new BasicProcessingMode();
            case 'validation':
                return new ValidationProcessingMode();
            case 'aggregation':
                return new AggregationProcessingMode();
            case 'realtime':
                return new RealTimeProcessingMode();
            default:
                throw new Error(`Unsupported processing mode: ${type}`);
        }
    }

    static getSupportedModes() {
        return ['basic', 'validation', 'aggregation', 'realtime'];
    }
}

// ============================================================================
// MAIN DATA PROCESSOR
// ============================================================================

/**
 * Main data processor that orchestrates the entire pipeline
 * Follows Single Responsibility Principle - orchestrates processing
 * Follows Dependency Inversion Principle - depends on abstractions
 */
class DataProcessor {
    constructor() {
        this.currentMode = null;
        this.currentDatabase = null;
        this.observers = [];
        this.processingHistory = [];
    }

    /**
     * Set the current processing mode
     * @param {string} modeType - Type of processing mode
     */
    setProcessingMode(modeType) {
        try {
            this.currentMode = ProcessingModeFactory.createMode(modeType);
            this.notifyObservers('modeChanged', { mode: modeType });
            console.log(`Processing mode changed to: ${modeType}`);
        } catch (error) {
            console.error(`Failed to set processing mode: ${error.message}`);
            throw error;
        }
    }

    /**
     * Set the current database
     * @param {string} databaseType - Type of database
     * @param {string} connectionString - Database connection string
     */
    async setDatabase(databaseType, connectionString) {
        try {
            const newDatabase = DatabaseFactory.createDatabase(databaseType, connectionString);
            await newDatabase.connect();
            
            // Disconnect previous database if exists
            if (this.currentDatabase) {
                await this.currentDatabase.disconnect();
            }
            
            this.currentDatabase = newDatabase;
            this.notifyObservers('databaseChanged', { database: databaseType });
            console.log(`Database changed to: ${databaseType}`);
        } catch (error) {
            console.error(`Failed to set database: ${error.message}`);
            throw error;
        }
    }

    /**
     * Process data using current mode and database
     * @param {Object} data - Data to process
     * @returns {Promise<Object>} Processed data
     */
    async processData(data) {
        if (!this.currentMode) {
            throw new Error('No processing mode set');
        }

        if (!this.currentDatabase) {
            throw new Error('No database set');
        }

        try {
            const startTime = Date.now();
            const result = await this.currentMode.process(data, this.currentDatabase);
            const processingTime = Date.now() - startTime;

            // Record processing history
            const historyEntry = {
                timestamp: new Date(),
                mode: this.currentMode.getName(),
                database: this.currentDatabase.getName(),
                processingTime,
                dataSize: JSON.stringify(data).length,
                success: true
            };

            this.processingHistory.push(historyEntry);
            this.notifyObservers('dataProcessed', historyEntry);

            return result;
        } catch (error) {
            const historyEntry = {
                timestamp: new Date(),
                mode: this.currentMode.getName(),
                database: this.currentDatabase.getName(),
                error: error.message,
                success: false
            };

            this.processingHistory.push(historyEntry);
            this.notifyObservers('processingError', historyEntry);
            throw error;
        }
    }

    /**
     * Get current configuration
     * @returns {Object} Current mode and database info
     */
    getCurrentConfiguration() {
        return {
            mode: this.currentMode ? this.currentMode.getName() : null,
            database: this.currentDatabase ? this.currentDatabase.getName() : null,
            modeRequiresValidation: this.currentMode ? this.currentMode.requiresValidation() : false
        };
    }

    /**
     * Get processing history
     * @returns {Array} Processing history
     */
    getProcessingHistory() {
        return [...this.processingHistory];
    }

    /**
     * Get available modes and databases
     * @returns {Object} Available options
     */
    getAvailableOptions() {
        return {
            modes: ProcessingModeFactory.getSupportedModes(),
            databases: DatabaseFactory.getSupportedTypes()
        };
    }

    // Observer Pattern implementation
    addObserver(observer) {
        this.observers.push(observer);
    }

    removeObserver(observer) {
        const index = this.observers.indexOf(observer);
        if (index > -1) {
            this.observers.splice(index, 1);
        }
    }

    notifyObservers(event, data) {
        this.observers.forEach(observer => {
            if (typeof observer.update === 'function') {
                observer.update(event, data);
            }
        });
    }
}

// ============================================================================
// OBSERVER IMPLEMENTATIONS
// ============================================================================

/**
 * Logger observer for monitoring system events
 * Follows Single Responsibility Principle - only handles logging
 */
class LoggerObserver {
    constructor() {
        this.logs = [];
    }

    update(event, data) {
        const logEntry = {
            timestamp: new Date(),
            event,
            data
        };

        this.logs.push(logEntry);
        console.log(`[LOGGER] ${event}:`, data);
    }

    getLogs() {
        return [...this.logs];
    }
}

/**
 * Metrics observer for collecting performance metrics
 * Follows Single Responsibility Principle - only handles metrics
 */
class MetricsObserver {
    constructor() {
        this.metrics = {
            totalProcessed: 0,
            totalErrors: 0,
            averageProcessingTime: 0,
            modeUsage: {},
            databaseUsage: {}
        };
    }

    update(event, data) {
        switch (event) {
            case 'dataProcessed':
                this.metrics.totalProcessed++;
                this.updateProcessingTime(data.processingTime);
                this.updateModeUsage(data.mode);
                this.updateDatabaseUsage(data.database);
                break;
            case 'processingError':
                this.metrics.totalErrors++;
                break;
        }
    }

    updateProcessingTime(processingTime) {
        const total = this.metrics.averageProcessingTime * (this.metrics.totalProcessed - 1) + processingTime;
        this.metrics.averageProcessingTime = total / this.metrics.totalProcessed;
    }

    updateModeUsage(mode) {
        this.metrics.modeUsage[mode] = (this.metrics.modeUsage[mode] || 0) + 1;
    }

    updateDatabaseUsage(database) {
        this.metrics.databaseUsage[database] = (this.metrics.databaseUsage[database] || 0) + 1;
    }

    getMetrics() {
        return { ...this.metrics };
    }
}

// ============================================================================
// EXPORT FOR USE
// ============================================================================

// Export for Node.js or browser use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        DataProcessor,
        DatabaseFactory,
        ProcessingModeFactory,
        LoggerObserver,
        MetricsObserver,
        ValidationResult,
        // Interfaces for reference
        IProcessingMode,
        IDatabase
    };
} else if (typeof window !== 'undefined') {
    window.DataProcessor = DataProcessor;
    window.DatabaseFactory = DatabaseFactory;
    window.ProcessingModeFactory = ProcessingModeFactory;
    window.LoggerObserver = LoggerObserver;
    window.MetricsObserver = MetricsObserver;
    window.ValidationResult = ValidationResult;
} 