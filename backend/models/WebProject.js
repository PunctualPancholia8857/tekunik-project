const mongoose = require('mongoose');

const webProjectSchema = new mongoose.Schema({
    // Step 1: Basic Info
    name: { type: String, required: true, trim: true },
    company: { type: String, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    mobile: { type: String, required: true, trim: true },
    address: { type: String, trim: true },
    budget: { type: String, trim: true },
    deadline: { type: String, trim: true },
    // Step 2: Domain & Hosting
    urlIdea: { type: String, trim: true },
    hosting: { type: String, trim: true },
    hostingProvider: { type: String, trim: true },
    buyDomain: { type: String, trim: true },
    domainName: { type: String, trim: true },
    // Step 3: Goals
    reasons: { type: [String], default: [] },
    otherReason: { type: String, trim: true },
    // Step 4: E-commerce
    ecommerce: { type: String, trim: true },
    productCount: { type: String, trim: true },
    paymentGateways: { type: [String], default: [] },
    // Step 5: Training & Extra
    training: { type: String, trim: true },
    trainingType: { type: String, trim: true },
    extra: { type: String, trim: true },
    // Submission status
    status: { type: String, enum: ['draft', 'submitted'], default: 'draft' },
}, {
    timestamps: true,
    strict: true,
});

module.exports = mongoose.model('WebProject', webProjectSchema);
