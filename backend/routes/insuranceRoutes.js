const express = require('express');
const router = express.Router();
const {
    getInsurances,
    getInsuranceById,
    issueInsurance
} = require('../controllers/insuranceController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
    .get(protect, getInsurances)
    .post(protect, issueInsurance);

router.route('/:id')
    .get(protect, getInsuranceById);

module.exports = router;
