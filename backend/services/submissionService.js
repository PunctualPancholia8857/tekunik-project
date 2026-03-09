const sendEmail = require('../utils/sendEmail');
const { appendToExcel } = require('../utils/excelStorage');

const createSubmission = async ({
    model,
    payload,
    emailSubject,
    formType,
}) => {
    const record = await model.create(payload);

    try {
        await sendEmail(emailSubject, record.toObject(), formType);
    } catch (emailError) {
        console.error('Email notification failed:', emailError.message);
    }

    try {
        await appendToExcel(formType, record.toObject());
    } catch (excelError) {
        console.error('Excel storage failed:', excelError.message);
    }

    return record;
};

module.exports = {
    createSubmission,
};
