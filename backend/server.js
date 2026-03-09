// explain every line of this code in detail in very simple language

// This code is responsible for starting a server and connecting it to a MongoDB database. It also handles graceful shutdown of the server when certain signals are received.


// Importing the mongoose library, which is used to interact with MongoDB databases.
const mongoose = require('mongoose');
// Importing the app module, which contains the Express application that defines the server's routes and middleware.
const app = require('./app');
// Importing the env module, which contains environment variables such as the MongoDB URI and the port number for the server.
const env = require('./config/env');
// Importing the connectDatabase function from the database configuration file, which is used to establish a connection to the MongoDB database.
const { connectDatabase } = require('./config/database');


// Declaring a variable to hold the server instance, which will be used later for shutting down the server.
let server;
    
// Function to start the server and connect to the database. 
// It is an asynchronous function because it involves waiting for the database connection to be established before starting the server.   
const startServer = async () => {

    // Attempting to connect to the MongoDB database using the connectDatabase function 
    // and the URI from the environment variables.
    await connectDatabase(env.mongodbUri);
    console.log('✅ MongoDB connected');
    
    // Starting the server and listening on the port specified in the environment variables.
    server = app.listen(env.port, () => {
        console.log(`🚀 Server running on port ${env.port}`);
    });

    server.on('error', (err) => {
        if (err.code === 'EADDRINUSE') {
            console.error(`❌ Port ${env.port} is already in use. Please stop the other process and try again.`);
            process.exit(1);
        } else {
            throw err;
        }
    });
};

// The 'connected' event is emitted when the connection to the MongoDB database is successfully established. 
// When this event occurs, the callback function is executed, which logs a message indicating that MongoDB is connected.
mongoose.connection.on('connected', () => {
    console.log('✅ MongoDB connected');
});

// The 'disconnected' event is emitted when the connection to the MongoDB database is lost. 
// When this event occurs, the callback function is executed, which logs a message indicating that MongoDB is disconnected.
mongoose.connection.on('disconnected', () => {
    console.log('⚠️ MongoDB disconnected');
});

// The 'error' event is emitted when there is an error with the MongoDB connection. 
// When this event occurs, the callback function is executed, which logs an error message with the details of the error.
mongoose.connection.on('error', (err) => {
    console.error('❌ MongoDB error:', err.message);
});

// The shutdown function is defined to handle graceful shutdown of the server when certain signals (like SIGINT or SIGTERM) are received.
const shutdown = async (signal) => {
    // Logging a message indicating that the shutdown signal has been received and that the server is closing.
    console.log(`\n${signal} received. Closing server...`);

    // If the server is running, it will be closed. Once the server is closed, the MongoDB connection will also be closed, and the process will exit with a status code of 0 (indicating a successful shutdown).
    if (server) {
        server.close(async () => {
            await mongoose.connection.close();
            // Logging a message indicating that the server has been closed and MongoDB has been disconnected, and then exiting the process with a status code of 0.
            console.log('✅ Server closed and MongoDB disconnected');
            process.exit(0);
        });
        return;
    }
// If the server is not running, the MongoDB connection will still be closed, and the process will exit with a status code of 0.
    await mongoose.connection.close();
    process.exit(0);
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer().catch((error) => {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
});
