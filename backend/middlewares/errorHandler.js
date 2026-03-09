const ApiError = require('../utils/ApiError');

// This middleware function handles errors that occur during the request-response cycle.
// It checks the type of error and sends an appropriate response to the client.
const errorHandler = (error, req, res, next) => {
    if (res.headersSent) {
        return next(error);
    }

    if (error instanceof ApiError) {
        return res.status(error.statusCode).json({
            message: error.message,
            details: error.details,
        });
    }

    if (error.name === 'ValidationError') {
        const details = Object.values(error.errors).map((item) => item.message);
        return res.status(400).json({
            message: 'Validation failed',
            details,
        });
    }

    if (error.name === 'CastError') {
        return res.status(400).json({
            message: `Invalid ${error.path}: ${error.value}`,
        });
    }

    console.error('Unhandled error:', error);

    return res.status(500).json({
        message: 'Server error. Please try again later.',
    });
};

module.exports = errorHandler;
