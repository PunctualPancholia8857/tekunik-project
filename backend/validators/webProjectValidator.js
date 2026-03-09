const {
    isNonEmptyString,
    normalizeString,
    normalizeArray,
    isValidEmail,
    createValidationResult,
} = require('./common');

const validateWebProjectPayload = (payload) => {
    const value = {
        name: normalizeString(payload.name),
        company: normalizeString(payload.company),
        email: normalizeString(payload.email)?.toLowerCase(),
        mobile: normalizeString(payload.mobile),
        address: normalizeString(payload.address),
        budget: normalizeString(payload.budget),
        deadline: normalizeString(payload.deadline),
        urlIdea: normalizeString(payload.urlIdea),
        hosting: normalizeString(payload.hosting),
        hostingProvider: normalizeString(payload.hostingProvider),
        buyDomain: normalizeString(payload.buyDomain),
        domainName: normalizeString(payload.domainName),
        reasons: normalizeArray(payload.reasons),
        otherReason: normalizeString(payload.otherReason),
        ecommerce: normalizeString(payload.ecommerce),
        productCount: normalizeString(payload.productCount),
        paymentGateways: normalizeArray(payload.paymentGateways),
        training: normalizeString(payload.training),
        trainingType: normalizeString(payload.trainingType),
        extra: normalizeString(payload.extra),
    };

    const errors = [];

    if (!isNonEmptyString(value.name)) {
        errors.push('Name is required');
    }

    if (!isValidEmail(value.email)) {
        errors.push('Valid email is required');
    }

    if (!isNonEmptyString(value.mobile)) {
        errors.push('Mobile number is required');
    }

    return createValidationResult(value, errors);
};

module.exports = {
    validateWebProjectPayload,
};
