const isNonEmptyString = (value) => typeof value === 'string' && value.trim().length > 0;

const normalizeString = (value) => (typeof value === 'string' ? value.trim() : value);

const normalizeArray = (value) => {
    if (!Array.isArray(value)) {
        return [];
    }

    return value
        .map((item) => (typeof item === 'string' ? item.trim() : item))
        .filter((item) => typeof item === 'string' && item.length > 0);
};

const isValidEmail = (value) => {
    if (!isNonEmptyString(value)) {
        return false;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailPattern.test(value.trim().toLowerCase());
};

const createValidationResult = (value, errors) => ({
    isValid: errors.length === 0,
    message: errors.length ? 'Validation failed' : 'Validation successful',
    value,
    errors,
});

module.exports = {
    isNonEmptyString,
    normalizeString,
    normalizeArray,
    isValidEmail,
    createValidationResult,
};
