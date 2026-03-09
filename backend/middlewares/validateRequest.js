const ApiError = require('../utils/ApiError');

const validateRequest = (validator) => (req, res, next) => {
    const result = validator(req.body || {});

    if (!result.isValid) {
        return next(new ApiError(400, result.message, result.errors));
    }

    req.validatedBody = result.value;
    return next();
};

module.exports = validateRequest;
