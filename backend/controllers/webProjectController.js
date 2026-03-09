const mongoose = require('mongoose');
const WebProject = require('../models/WebProject');
const asyncHandler = require('../utils/asyncHandler');
const { createSubmission } = require('../services/submissionService');
const sendEmail = require('../utils/sendEmail');
const { appendToExcel } = require('../utils/excelStorage');

const createWebProject = asyncHandler(async (req, res) => {
    const payload = req.validatedBody;

    const project = await createSubmission({
        model: WebProject,
        payload,
        emailSubject: `New Web Project Inquiry from ${payload.name}`,
        formType: 'Web Project',
    });

    res.status(201).json({
        message: 'Web project submitted successfully',
        data: project,
    });
});

const getAllWebProjects = asyncHandler(async (req, res) => {
    const showAll = req.query.all === 'true';
    const filter = showAll ? {} : { status: 'submitted' };
    const projects = await WebProject.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ count: projects.length, data: projects });
});

const getWebProjectById = asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({ message: 'Invalid project ID' });
    }
    const project = await WebProject.findById(id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    res.status(200).json({ data: project });
});

// Creates a new draft from Step 1 data — no email sent yet
const createWebProjectDraft = asyncHandler(async (req, res) => {
    const { name, company, email, mobile, address, budget, deadline } = req.body;

    if (!name || !email || !mobile) {
        return res.status(400).json({ message: 'Name, email, and mobile are required' });
    }

    const project = new WebProject({ name, company, email, mobile, address, budget, deadline, status: 'draft' });
    await project.save();

    res.status(201).json({ message: 'Draft created', data: project });
});

// Updates an existing draft with partial step data
const updateWebProject = asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({ message: 'Invalid project ID' });
    }

    const { _id, __v, ...updateData } = req.body;

    const project = await WebProject.findByIdAndUpdate(
        id,
        { $set: updateData },
        { new: true }
    );

    if (!project) return res.status(404).json({ message: 'Project not found' });

    res.status(200).json({ message: 'Project updated', data: project });
});

// Finalizes the submission — sends email notification to admin
const finalizeWebProject = asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({ message: 'Invalid project ID' });
    }

    const project = await WebProject.findById(id);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    project.status = 'submitted';
    await project.save();

    try {
        await sendEmail(
            `New Web Project Inquiry from ${project.name}`,
            project.toObject(),
            'Web Project'
        );
    } catch (emailError) {
        console.error('Email notification failed:', emailError.message);
    }

    try {
        await appendToExcel('Web Project', project.toObject());
    } catch (excelError) {
        console.error('Excel storage failed:', excelError.message);
    }

    res.status(200).json({ message: 'Web project submitted successfully', data: project });
});

module.exports = {
    createWebProject,
    getAllWebProjects,
    getWebProjectById,
    createWebProjectDraft,
    updateWebProject,
    finalizeWebProject,
};
