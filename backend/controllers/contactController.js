const Contact = require('../models/Contact');
const asyncHandler = require('../utils/asyncHandler');
const { createSubmission } = require('../services/submissionService');

const createContact = asyncHandler(async (req, res) => {
    const payload = req.validatedBody;

    const contact = await createSubmission({
        model: Contact,
        payload,
        emailSubject: `New Contact Message from ${payload.name}`,
        formType: 'Contact',
    });

    res.status(201).json({
        message: 'Message sent successfully',
        data: contact,
    });
});

const getAllContacts = asyncHandler(async (req, res) => {
    const contacts = await Contact.find().sort({ createdAt: -1 });
    res.status(200).json({ count: contacts.length, data: contacts });
});

module.exports = {
    createContact,
    getAllContacts,
};
