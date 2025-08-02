/**
 * Demonstration of the Dynamically Reconfigurable Data Processor
 * 
 * This demo showcases:
 * - Dynamic mode switching
 * - Database toggling
 * - Data validation
 * - Observer pattern usage
 * - Performance monitoring
 * - Error handling
 * 
 * @author Walmart Data Processing Team
 */

const {
    DataProcessor,
    DatabaseFactory,
    ProcessingModeFactory,
    LoggerObserver,
    MetricsObserver
} = require('./DataProcessor.js');

class DataProcessorDemo {
    constructor() {
        this.processor = new DataProcessor();
        this.logger = new LoggerObserver();
        this.metrics = new MetricsObserver();
        
        // Set up observers
        this.processor.addObserver(this.logger);
        this.processor.addObserver(this.metrics);
    }

    async runDemo() {
        console.log("🚀 Dynamically Reconfigurable Data Processor Demo");
        console.log("=" .repeat(60));
        
        try {
            await this.setupInitialConfiguration();
            await this.demonstrateModeSwitching();
            await this.demonstrateDatabaseToggling();
            await this.demonstrateValidationModes();
            await this.demonstrateAggregationMode();
            await this.demonstrateRealTimeMode();
            await this.demonstrateErrorHandling();
            await this.showMetricsAndLogs();
            await this.demonstrateExtensibility();
            
            console.log("\n✅ Demo completed successfully!");
        } catch (error) {
            console.error("❌ Demo failed:", error.message);
        }
    }

    async setupInitialConfiguration() {
        console.log("\n📋 1. Setting up initial configuration...");
        
        // Set initial processing mode
        this.processor.setProcessingMode('basic');
        
        // Set initial database
        await this.processor.setDatabase('postgresql', 'postgresql://localhost:5432/walmart');
        
        console.log("Current configuration:", this.processor.getCurrentConfiguration());
        console.log("Available options:", this.processor.getAvailableOptions());
    }

    async demonstrateModeSwitching() {
        console.log("\n🔄 2. Demonstrating dynamic mode switching...");
        
        const testData = { id: 1, value: 100, category: 'electronics' };
        
        // Process with basic mode
        console.log("\n--- Basic Mode ---");
        this.processor.setProcessingMode('basic');
        let result = await this.processor.processData(testData);
        console.log("Result:", result);
        
        // Switch to validation mode
        console.log("\n--- Validation Mode ---");
        this.processor.setProcessingMode('validation');
        result = await this.processor.processData(testData);
        console.log("Result:", result);
        
        // Switch to real-time mode
        console.log("\n--- Real-time Mode ---");
        this.processor.setProcessingMode('realtime');
        result = await this.processor.processData({ ...testData, timestamp: Date.now() });
        console.log("Result:", result);
    }

    async demonstrateDatabaseToggling() {
        console.log("\n🗄️  3. Demonstrating database toggling...");
        
        const testData = { id: 2, value: 200, category: 'clothing' };
        
        // Process with PostgreSQL
        console.log("\n--- PostgreSQL Database ---");
        await this.processor.setDatabase('postgresql', 'postgresql://localhost:5432/walmart');
        let result = await this.processor.processData(testData);
        console.log("Result:", result);
        
        // Switch to MongoDB
        console.log("\n--- MongoDB Database ---");
        await this.processor.setDatabase('mongodb', 'mongodb://localhost:27017/walmart');
        result = await this.processor.processData({ _id: 'doc2', ...testData });
        console.log("Result:", result);
        
        // Switch to Redis
        console.log("\n--- Redis Database ---");
        await this.processor.setDatabase('redis', 'redis://localhost:6379');
        result = await this.processor.processData(testData);
        console.log("Result:", result);
    }

    async demonstrateValidationModes() {
        console.log("\n✅ 4. Demonstrating validation modes...");
        
        // Test with valid data
        console.log("\n--- Valid Data ---");
        const validData = { id: 3, value: 300, category: 'books' };
        this.processor.setProcessingMode('validation');
        let result = await this.processor.processData(validData);
        console.log("Result:", result);
        
        // Test with invalid data (missing ID)
        console.log("\n--- Invalid Data (Missing ID) ---");
        const invalidData = { value: 400, category: 'books' };
        try {
            result = await this.processor.processData(invalidData);
            console.log("Result:", result);
        } catch (error) {
            console.log("Validation error caught:", error.message);
        }
        
        // Test with data that triggers warnings
        console.log("\n--- Data with Warnings ---");
        const warningData = { id: 4, value: -50, category: 'electronics' };
        result = await this.processor.processData(warningData);
        console.log("Result:", result);
    }

    async demonstrateAggregationMode() {
        console.log("\n📊 5. Demonstrating aggregation mode...");
        
        this.processor.setProcessingMode('aggregation');
        
        // Send multiple data points for aggregation
        const categories = ['electronics', 'clothing', 'books'];
        
        for (let i = 0; i < 15; i++) {
            const data = {
                id: 100 + i,
                value: Math.floor(Math.random() * 1000),
                category: categories[i % categories.length]
            };
            
            const result = await this.processor.processData(data);
            console.log(`Data point ${i + 1}:`, result);
            
            // Small delay to see the aggregation in action
            await new Promise(resolve => setTimeout(resolve, 100));
        }
    }

    async demonstrateRealTimeMode() {
        console.log("\n⚡ 6. Demonstrating real-time mode...");
        
        this.processor.setProcessingMode('realtime');
        
        // Process multiple data points quickly
        for (let i = 0; i < 5; i++) {
            const data = {
                id: 200 + i,
                value: Math.floor(Math.random() * 500),
                timestamp: Date.now(),
                category: 'realtime'
            };
            
            const startTime = Date.now();
            const result = await this.processor.processData(data);
            const endTime = Date.now();
            
            console.log(`Real-time processing ${i + 1}:`, {
                ...result,
                actualLatency: endTime - startTime
            });
        }
    }

    async demonstrateErrorHandling() {
        console.log("\n⚠️  7. Demonstrating error handling...");
        
        // Test with no mode set
        console.log("\n--- No Mode Set ---");
        this.processor.currentMode = null;
        try {
            await this.processor.processData({ id: 999, value: 999 });
        } catch (error) {
            console.log("Error caught:", error.message);
        }
        
        // Test with no database set
        console.log("\n--- No Database Set ---");
        this.processor.setProcessingMode('basic');
        this.processor.currentDatabase = null;
        try {
            await this.processor.processData({ id: 999, value: 999 });
        } catch (error) {
            console.log("Error caught:", error.message);
        }
        
        // Restore configuration
        await this.processor.setDatabase('postgresql', 'postgresql://localhost:5432/walmart');
    }

    async showMetricsAndLogs() {
        console.log("\n📈 8. Showing metrics and logs...");
        
        // Show processing history
        console.log("\n--- Processing History ---");
        const history = this.processor.getProcessingHistory();
        console.log(`Total processing events: ${history.length}`);
        
        // Show recent events
        const recentEvents = history.slice(-5);
        recentEvents.forEach((event, index) => {
            console.log(`${index + 1}. ${event.timestamp.toISOString()} - ${event.mode} mode, ${event.database} DB, ${event.success ? 'SUCCESS' : 'ERROR'}`);
        });
        
        // Show metrics
        console.log("\n--- Performance Metrics ---");
        const metrics = this.metrics.getMetrics();
        console.log("Total processed:", metrics.totalProcessed);
        console.log("Total errors:", metrics.totalErrors);
        console.log("Average processing time:", metrics.averageProcessingTime.toFixed(2), "ms");
        console.log("Mode usage:", metrics.modeUsage);
        console.log("Database usage:", metrics.databaseUsage);
        
        // Show recent logs
        console.log("\n--- Recent Logs ---");
        const logs = this.logger.getLogs().slice(-5);
        logs.forEach((log, index) => {
            console.log(`${index + 1}. ${log.timestamp.toISOString()} - ${log.event}:`, log.data);
        });
    }

    async demonstrateExtensibility() {
        console.log("\n🔧 9. Demonstrating extensibility...");
        
        // Show how easy it is to add new processing modes
        console.log("\n--- Adding Custom Processing Mode ---");
        
        // Example of how to extend the system with a new mode
        class CustomProcessingMode extends require('./DataProcessor.js').IProcessingMode {
            getName() {
                return 'custom';
            }
            
            requiresValidation() {
                return true;
            }
            
            async process(data, database) {
                console.log(`[${this.getName()}] Custom processing:`, data);
                
                // Custom business logic
                const processedData = {
                    ...data,
                    processedAt: new Date(),
                    mode: this.getName(),
                    customField: 'Custom processing applied',
                    enhancedValue: (data.value || 0) * 1.5
                };
                
                // Validate and store
                const validationResult = await database.validate(processedData);
                if (!validationResult.isValid) {
                    throw new Error(`Custom validation failed: ${validationResult.errors.join(', ')}`);
                }
                
                await database.store(processedData);
                return processedData;
            }
        }
        
        // Show how to add new database types
        console.log("\n--- Adding Custom Database ---");
        
        class CustomDatabase extends require('./DataProcessor.js').AbstractDatabase {
            constructor(connectionString) {
                super('CustomDB', connectionString);
            }
            
            async _executeStore(data) {
                console.log(`[${this.name}] Custom storage:`, data);
                return true;
            }
            
            async _executeValidate(data) {
                console.log(`[${this.name}] Custom validation:`, data);
                return new require('./DataProcessor.js').ValidationResult(true, [], ['Custom validation applied']);
            }
        }
        
        console.log("✅ Extensibility demonstrated - new modes and databases can be easily added!");
    }
}

// Run the demo if this file is executed directly
if (require.main === module) {
    const demo = new DataProcessorDemo();
    demo.runDemo().catch(console.error);
}

module.exports = DataProcessorDemo; 