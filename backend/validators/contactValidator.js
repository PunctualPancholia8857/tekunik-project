const {
    isNonEmptyString,
    normalizeString,
    isValidEmail,
    createValidationResult,
} = require('./common');

const validateContactPayload = (payload) => {
    const value = {
        name: normalizeString(payload.name),
        email: normalizeString(payload.email)?.toLowerCase(),
        subject: normalizeString(payload.subject),
        message: normalizeString(payload.message),
    };

    const errors = [];

    if (!isNonEmptyString(value.name)) {
        errors.push('Name is required');
    }

    if (!isValidEmail(value.email)) {
        errors.push('Valid email is required');
    }

    if (!isNonEmptyString(value.subject)) {
        errors.push('Subject is required');
    }

    if (!isNonEmptyString(value.message)) {
        errors.push('Message is required');
    }

    return createValidationResult(value, errors);
};

module.exports = {
    validateContactPayload,
};
