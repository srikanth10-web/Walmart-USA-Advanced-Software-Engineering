/**
 * UML Class Diagram for Data Processor Pipeline
 * 
 * This file represents the class structure and relationships for the data processor
 * that can switch between different modes and databases dynamically.
 * 
 * Requirements:
 * - Configure method with ModeIdentifier and DatabaseIdentifier
 * - Three modes: Dump, Passthrough, Validate
 * - Three databases: Postgres, Redis, Elastic
 * - Process method that accepts DataPoint
 * - Abstract design focusing on structure, not implementation
 */

// ============================================================================
// ENUMS (Already exist according to requirements)
// ============================================================================

/**
 * ModeIdentifier - Enum for processor modes
 */
class ModeIdentifier {
    static DUMP = 'DUMP';
    static PASSTHROUGH = 'PASSTHROUGH';
    static VALIDATE = 'VALIDATE';
}

/**
 * DatabaseIdentifier - Enum for database types
 */
class DatabaseIdentifier {
    static POSTGRES = 'POSTGRES';
    static REDIS = 'REDIS';
    static ELASTIC = 'ELASTIC';
}

// ============================================================================
// DATA ABSTRACTION (Already exists according to requirements)
// ============================================================================

/**
 * DataPoint - Represents both raw and processed data points
 * (This class already exists and is used for data movement between methods)
 */
class DataPoint {
    constructor(data) {
        this.data = data;
        this.timestamp = new Date();
    }
}

// ============================================================================
// CORE PROCESSOR ARCHITECTURE
// ============================================================================

/**
 * Abstract Database Interface
 * Defines the contract that all database implementations must follow
 */
class IDatabase {
    /**
     * Connect to the database
     */
    connect() {
        throw new Error('connect method must be implemented');
    }

    /**
     * Insert data into the database
     * @param {DataPoint} dataPoint - The data to insert
     */
    insert(dataPoint) {
        throw new Error('insert method must be implemented');
    }

    /**
     * Validate data against the database
     * @param {DataPoint} dataPoint - The data to validate
     */
    validate(dataPoint) {
        throw new Error('validate method must be implemented');
    }

    /**
     * Get database identifier
     */
    getIdentifier() {
        throw new Error('getIdentifier method must be implemented');
    }
}

/**
 * Abstract Processing Mode Interface
 * Defines the contract that all processing modes must follow
 */
class IProcessingMode {
    /**
     * Process the data point
     * @param {DataPoint} dataPoint - The data to process
     * @param {IDatabase} database - The current database
     */
    process(dataPoint, database) {
        throw new Error('process method must be implemented');
    }

    /**
     * Get mode identifier
     */
    getIdentifier() {
        throw new Error('getIdentifier method must be implemented');
    }
}

// ============================================================================
// DATABASE IMPLEMENTATIONS
// ============================================================================

/**
 * Postgres Database Implementation
 */
class PostgresDatabase extends IDatabase {
    connect() {
        // Connect to Postgres database
    }

    insert(dataPoint) {
        // Insert data into Postgres
    }

    validate(dataPoint) {
        // Validate data against Postgres
    }

    getIdentifier() {
        return DatabaseIdentifier.POSTGRES;
    }
}

/**
 * Redis Database Implementation
 */
class RedisDatabase extends IDatabase {
    connect() {
        // Connect to Redis database
    }

    insert(dataPoint) {
        // Insert data into Redis
    }

    validate(dataPoint) {
        // Validate data against Redis
    }

    getIdentifier() {
        return DatabaseIdentifier.REDIS;
    }
}

/**
 * Elastic Database Implementation
 */
class ElasticDatabase extends IDatabase {
    connect() {
        // Connect to Elastic database
    }

    insert(dataPoint) {
        // Insert data into Elastic
    }

    validate(dataPoint) {
        // Validate data against Elastic
    }

    getIdentifier() {
        return DatabaseIdentifier.ELASTIC;
    }
}

// ============================================================================
// PROCESSING MODE IMPLEMENTATIONS
// ============================================================================

/**
 * Dump Mode - Simply drops the data
 */
class DumpMode extends IProcessingMode {
    process(dataPoint, database) {
        // Drop the data (no operation)
        return null;
    }

    getIdentifier() {
        return ModeIdentifier.DUMP;
    }
}

/**
 * Passthrough Mode - Inserts data into the current database
 */
class PassthroughMode extends IProcessingMode {
    process(dataPoint, database) {
        // Insert data directly into database
        return database.insert(dataPoint);
    }

    getIdentifier() {
        return ModeIdentifier.PASSTHROUGH;
    }
}

/**
 * Validate Mode - Validates data, then inserts it
 */
class ValidateMode extends IProcessingMode {
    process(dataPoint, database) {
        // First validate the data
        const validationResult = database.validate(dataPoint);
        
        // If validation passes, insert the data
        if (validationResult.isValid) {
            return database.insert(dataPoint);
        } else {
            throw new Error('Validation failed: ' + validationResult.errors.join(', '));
        }
    }

    getIdentifier() {
        return ModeIdentifier.VALIDATE;
    }
}

// ============================================================================
// FACTORY CLASSES
// ============================================================================

/**
 * Database Factory - Creates database instances based on identifier
 */
class DatabaseFactory {
    static createDatabase(databaseIdentifier) {
        switch (databaseIdentifier) {
            case DatabaseIdentifier.POSTGRES:
                return new PostgresDatabase();
            case DatabaseIdentifier.REDIS:
                return new RedisDatabase();
            case DatabaseIdentifier.ELASTIC:
                return new ElasticDatabase();
            default:
                throw new Error(`Unsupported database: ${databaseIdentifier}`);
        }
    }
}

/**
 * Processing Mode Factory - Creates mode instances based on identifier
 */
class ProcessingModeFactory {
    static createMode(modeIdentifier) {
        switch (modeIdentifier) {
            case ModeIdentifier.DUMP:
                return new DumpMode();
            case ModeIdentifier.PASSTHROUGH:
                return new PassthroughMode();
            case ModeIdentifier.VALIDATE:
                return new ValidateMode();
            default:
                throw new Error(`Unsupported mode: ${modeIdentifier}`);
        }
    }
}

// ============================================================================
// MAIN DATA PROCESSOR
// ============================================================================

/**
 * DataProcessor - Main orchestrator class
 * Implements the configure and process methods as required
 */
class DataProcessor {
    constructor() {
        this.currentMode = null;
        this.currentDatabase = null;
    }

    /**
     * Configure the processor with a specific mode and database
     * @param {ModeIdentifier} modeIdentifier - The processing mode to use
     * @param {DatabaseIdentifier} databaseIdentifier - The database to use
     */
    configure(modeIdentifier, databaseIdentifier) {
        // Create new mode and database instances
        this.currentMode = ProcessingModeFactory.createMode(modeIdentifier);
        this.currentDatabase = DatabaseFactory.createDatabase(databaseIdentifier);
        
        // Connect to the database
        this.currentDatabase.connect();
    }

    /**
     * Process a data point using the currently configured mode and database
     * @param {DataPoint} dataPoint - The data point to process
     */
    process(dataPoint) {
        if (!this.currentMode || !this.currentDatabase) {
            throw new Error('Processor not configured. Call configure() first.');
        }

        return this.currentMode.process(dataPoint, this.currentDatabase);
    }

    /**
     * Get current configuration information
     */
    getCurrentConfiguration() {
        return {
            mode: this.currentMode ? this.currentMode.getIdentifier() : null,
            database: this.currentDatabase ? this.currentDatabase.getIdentifier() : null
        };
    }
}

// ============================================================================
// UML CLASS DIAGRAM STRUCTURE
// ============================================================================

/**
 * This section represents the UML Class Diagram structure:
 * 
 * +------------------------+     +------------------------+     +------------------------+
 * |     DataProcessor      |     |    IProcessingMode     |     |       IDatabase        |
 * +------------------------+     +------------------------+     +------------------------+
 * | - currentMode          |     | + process()            |     | + connect()            |
 * | - currentDatabase      |     | + getIdentifier()      |     | + insert()             |
 * +------------------------+     +------------------------+     +------------------------+
 * | + configure()          |     |                        |     | + validate()           |
 * | + process()            |     |                        |     | + getIdentifier()      |
 * | + getCurrentConfig()   |     |                        |     |                        |
 * +------------------------+     +------------------------+     +------------------------+
 *           |                              |                              |
 *           |                              |                              |
 *           |                              |                              |
 * +------------------------+     +------------------------+     +------------------------+
 * |   ProcessingModeFactory|     |      DumpMode          |     |   PostgresDatabase     |
 * +------------------------+     +------------------------+     +------------------------+
 * | + createMode()         |     | + process()            |     | + connect()            |
 * +------------------------+     +------------------------+     | + insert()             |
 *           |                              |                     | + validate()           |
 *           |                              |                     | + getIdentifier()      |
 *           |                              |                     +------------------------+
 * +------------------------+     +------------------------+     +------------------------+
 * |    DatabaseFactory     |     |   PassthroughMode      |     |    RedisDatabase       |
 * +------------------------+     +------------------------+     +------------------------+
 * | + createDatabase()     |     | + process()            |     | + connect()            |
 * +------------------------+     +------------------------+     | + insert()             |
 *           |                              |                     | + validate()           |
 *           |                              |                     | + getIdentifier()      |
 *           |                              |                     +------------------------+
 *           |                              |                     +------------------------+
 *           |                              |                     |   ElasticDatabase      |
 *           |                              |                     +------------------------+
 *           |                              |                     | + connect()            |
 *           |                              |                     | + insert()             |
 *           |                              |                     | + validate()           |
 *           |                              |                     | + getIdentifier()      |
 *           |                              |                     +------------------------+
 *           |                              |                     +------------------------+
 *           |                              |                     |      DataPoint         |
 *           |                              |                     +------------------------+
 *           |                              |                     | + data                 |
 *           |                              |                     | + timestamp            |
 *           |                              |                     +------------------------+
 *           |                              |                     +------------------------+
 *           |                              |                     |   ModeIdentifier       |
 *           |                              |                     +------------------------+
 *           |                              |                     | + DUMP                 |
 *           |                              |                     | + PASSTHROUGH          |
 *           |                              |                     | + VALIDATE             |
 *           |                              |                     +------------------------+
 *           |                              |                     +------------------------+
 *           |                              |                     | DatabaseIdentifier     |
 *           |                              |                     +------------------------+
 *           |                              |                     | + POSTGRES             |
 *           |                              |                     | + REDIS                |
 *           |                              |                     | + ELASTIC              |
 *           |                              |                     +------------------------+
 * 
 * Relationships:
 * - DataProcessor uses IProcessingMode (composition)
 * - DataProcessor uses IDatabase (composition)
 * - DataProcessor uses ProcessingModeFactory (dependency)
 * - DataProcessor uses DatabaseFactory (dependency)
 * - ProcessingModeFactory creates IProcessingMode implementations (factory)
 * - DatabaseFactory creates IDatabase implementations (factory)
 * - DumpMode, PassthroughMode, ValidateMode implement IProcessingMode (inheritance)
 * - PostgresDatabase, RedisDatabase, ElasticDatabase implement IDatabase (inheritance)
 * - DataProcessor processes DataPoint (dependency)
 * - ModeIdentifier and DatabaseIdentifier are used by DataProcessor (dependency)
 */

// Export for use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        DataProcessor,
        IDatabase,
        IProcessingMode,
        DatabaseFactory,
        ProcessingModeFactory,
        PostgresDatabase,
        RedisDatabase,
        ElasticDatabase,
        DumpMode,
        PassthroughMode,
        ValidateMode,
        DataPoint,
        ModeIdentifier,
        DatabaseIdentifier
    };
} 