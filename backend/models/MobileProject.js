const mongoose = require('mongoose');

const mobileProjectSchema = new mongoose.Schema({
    // Step 1: Contact & Budget
    name: { type: String, required: true, trim: true },
    company: { type: String, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    mobile: { type: String, required: true, trim: true },
    budget: { type: String, trim: true },
    deadline: { type: String, trim: true },
    // Step 2: App Core
    summary: { type: String, trim: true },
    parts: { type: [String], default: [] },
    platforms: { type: String, trim: true },
    orientation: { type: String, trim: true },
    // Step 3: Strategy
    targetUsers: { type: String, trim: true },
    objectives: { type: String, trim: true },
    phases: { type: String, trim: true },
    freePaid: { type: String, trim: true },
    // Step 4: Technical
    backend: { type: String, trim: true },
    tech: { type: String, trim: true },
    host: { type: String, trim: true },
    hostProvider: { type: String, trim: true },
    payment: { type: String, trim: true },
    thirdParty: { type: [String], default: [] },
    // Step 5: Final
    appStoreLaunch: { type: String, trim: true },
    maintenance: { type: String, trim: true },
    extra: { type: String, trim: true },
    // Submission status
    status: { type: String, enum: ['draft', 'submitted'], default: 'draft' },
}, {
    timestamps: true,
    strict: true,
});

module.exports = mongoose.model('MobileProject', mobileProjectSchema);
