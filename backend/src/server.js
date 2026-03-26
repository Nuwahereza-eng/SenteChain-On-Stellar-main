/**
 * Server Entry Point
 * Starts the Express server
 */

const app = require('./app');
const config = require('./config');
const prisma = require('./config/database');

const startServer = async () => {
    try {
        // Test database connection
        await prisma.$connect();
        console.log('✓ Database connected');

        // Start server
        app.listen(config.port, () => {
            console.log(`✓ Server running on port ${config.port}`);
            console.log(`✓ Environment: ${config.nodeEnv}`);
            console.log(`✓ Stellar Network: ${config.stellar.network}`);
        });
    } catch (error) {
        console.error('✗ Failed to start server:', error.message);
        process.exit(1);
    }
};

// Graceful shutdown
process.on('SIGINT', async () => {
    console.log('\nShutting down gracefully...');
    await prisma.$disconnect();
    process.exit(0);
});

process.on('SIGTERM', async () => {
    console.log('\nShutting down gracefully...');
    await prisma.$disconnect();
    process.exit(0);
});

startServer();
