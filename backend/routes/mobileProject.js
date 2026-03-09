const express = require('express');
const validateRequest = require('../middlewares/validateRequest');
const {
    createMobileProject,
    getAllMobileProjects,
    getMobileProjectById,
    createMobileProjectDraft,
    updateMobileProject,
    finalizeMobileProject,
} = require('../controllers/mobileProjectController');
const { validateMobileProjectPayload } = require('../validators/mobileProjectValidator');

const router = express.Router();

// GET routes
router.get('/', getAllMobileProjects);
router.get('/:id', getMobileProjectById);

// Step-by-step save routes (must be defined before /:id)
router.post('/draft', createMobileProjectDraft);
router.patch('/:id/finalize', finalizeMobileProject);
router.patch('/:id', updateMobileProject);

// Legacy single-submit route (used by MobileQuestionnarie.jsx)
router.post('/', validateRequest(validateMobileProjectPayload), createMobileProject);

module.exports = router;
