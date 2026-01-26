const express = require('express');
const router = express.Router();
const {
    getTemplates,
    getTemplateByCode,
    createOrUpdateTemplate
} = require('../controllers/templateController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
    .get(protect, getTemplates)
    .post(protect, createOrUpdateTemplate);

router.route('/:code')
    .get(protect, getTemplateByCode);

module.exports = router;
