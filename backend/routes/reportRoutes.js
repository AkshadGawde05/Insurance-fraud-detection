/**
 * Report Routes
 * Handles report generation endpoints
 */

const express = require('express');
const router = express.Router();
const {
    previewReport,
    downloadReport,
    generateAndSaveReport
} = require('../controllers/reportController');

// Middleware (if authentication is required)
// const { protect } = require('../middleware/auth');

/**
 * @route   GET /api/reports/preview/:claimId
 * @desc    Preview report in HTML format in browser
 * @access  Private
 */
router.get('/preview/:claimId', previewReport);

/**
 * @route   GET /api/reports/download/:claimId
 * @desc    Download report as PDF
 * @access  Private
 */
router.get('/download/:claimId', downloadReport);

/**
 * @route   POST /api/reports/generate/:claimId
 * @desc    Generate and save report to file system
 * @access  Private
 */
router.post('/generate/:claimId', generateAndSaveReport);

module.exports = router;
