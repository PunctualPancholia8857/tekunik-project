const {
    isNonEmptyString,
    normalizeString,
    normalizeArray,
    isValidEmail,
    createValidationResult,
} = require('./common');

const validateMobileProjectPayload = (payload) => {
    const value = {
        name: normalizeString(payload.name),
        company: normalizeString(payload.company),
        email: normalizeString(payload.email)?.toLowerCase(),
        mobile: normalizeString(payload.mobile),
        budget: normalizeString(payload.budget),
        deadline: normalizeString(payload.deadline),
        summary: normalizeString(payload.summary),
        parts: normalizeArray(payload.parts),
        platforms: normalizeString(payload.platforms),
        orientation: normalizeString(payload.orientation),
        targetUsers: normalizeString(payload.targetUsers),
        objectives: normalizeString(payload.objectives),
        phases: normalizeString(payload.phases),
        freePaid: normalizeString(payload.freePaid),
        backend: normalizeString(payload.backend),
        tech: normalizeString(payload.tech),
        host: normalizeString(payload.host),
        hostProvider: normalizeString(payload.hostProvider),
        payment: normalizeString(payload.payment),
        thirdParty: normalizeArray(payload.thirdParty),
        appStoreLaunch: normalizeString(payload.appStoreLaunch),
        maintenance: normalizeString(payload.maintenance),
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
    validateMobileProjectPayload,
};
