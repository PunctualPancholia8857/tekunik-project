const express = require('express');
const validateRequest = require('../middlewares/validateRequest');
const {
    createWebProject,
    getAllWebProjects,
    getWebProjectById,
    createWebProjectDraft,
    updateWebProject,
    finalizeWebProject,
} = require('../controllers/webProjectController');
const { validateWebProjectPayload } = require('../validators/webProjectValidator');

const router = express.Router();

// GET routes
router.get('/', getAllWebProjects);
router.get('/:id', getWebProjectById);

// Step-by-step save routes (must be defined before /:id)
router.post('/draft', createWebProjectDraft);
router.patch('/:id/finalize', finalizeWebProject);
router.patch('/:id', updateWebProject);

// Legacy single-submit route (used by WebQuestionnaire.jsx)
router.post('/', validateRequest(validateWebProjectPayload), createWebProject);

module.exports = router;
