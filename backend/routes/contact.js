const express = require('express');
const validateRequest = require('../middlewares/validateRequest');
const { createContact, getAllContacts } = require('../controllers/contactController');
const { validateContactPayload } = require('../validators/contactValidator');

const router = express.Router();

router.get('/', getAllContacts);
router.post('/', validateRequest(validateContactPayload), createContact);

module.exports = router;
