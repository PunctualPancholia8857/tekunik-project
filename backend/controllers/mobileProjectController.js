const mongoose = require('mongoose');
const MobileProject = require('../models/MobileProject');
const asyncHandler = require('../utils/asyncHandler');
const { createSubmission } = require('../services/submissionService');
const sendEmail = require('../utils/sendEmail');
const { appendToExcel } = require('../utils/excelStorage');

const createMobileProject = asyncHandler(async (req, res) => {
    const payload = req.validatedBody;

    const project = await createSubmission({
        model: MobileProject,
        payload,
        emailSubject: `New Mobile App Project Inquiry from ${payload.name}`,
        formType: 'Mobile App Project',
    });

    res.status(201).json({
        message: 'Mobile project submitted successfully',
        data: project,
    });
});

const getAllMobileProjects = asyncHandler(async (req, res) => {
    const showAll = req.query.all === 'true';
    const filter = showAll ? {} : { status: 'submitted' };
    const projects = await MobileProject.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ count: projects.length, data: projects });
});

const getMobileProjectById = asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({ message: 'Invalid project ID' });
    }
    const project = await MobileProject.findById(id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    res.status(200).json({ data: project });
});

// Creates a new draft from Step 1 data — no email sent yet
const createMobileProjectDraft = asyncHandler(async (req, res) => {
    const { name, company, email, mobile, budget, deadline } = req.body;

    if (!name || !email || !mobile) {
        return res.status(400).json({ message: 'Name, email, and mobile are required' });
    }

    const project = new MobileProject({ name, company, email, mobile, budget, deadline, status: 'draft' });
    await project.save();

    res.status(201).json({ message: 'Draft created', data: project });
});

// Updates an existing draft with partial step data
const updateMobileProject = asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({ message: 'Invalid project ID' });
    }

    const { _id, __v, ...updateData } = req.body;

    const project = await MobileProject.findByIdAndUpdate(
        id,
        { $set: updateData },
        { new: true }
    );

    if (!project) return res.status(404).json({ message: 'Project not found' });

    res.status(200).json({ message: 'Project updated', data: project });
});

// Finalizes the submission — sends email notification to admin
const finalizeMobileProject = asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({ message: 'Invalid project ID' });
    }

    const project = await MobileProject.findById(id);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    project.status = 'submitted';
    await project.save();

    try {
        await sendEmail(
            `New Mobile App Project Inquiry from ${project.name}`,
            project.toObject(),
            'Mobile App Project'
        );
    } catch (emailError) {
        console.error('Email notification failed:', emailError.message);
    }

    try {
        await appendToExcel('Mobile App Project', project.toObject());
    } catch (excelError) {
        console.error('Excel storage failed:', excelError.message);
    }

    res.status(200).json({ message: 'Mobile project submitted successfully', data: project });
});

module.exports = {
    createMobileProject,
    getAllMobileProjects,
    getMobileProjectById,
    createMobileProjectDraft,
    updateMobileProject,
    finalizeMobileProject,
};
