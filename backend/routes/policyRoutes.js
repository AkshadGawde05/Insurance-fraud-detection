const express = require('express');
const router = express.Router();
const {
    getPolicies,
    getPolicyById,
    createOrUpdatePolicy
} = require('../controllers/policyController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
    .get(protect, getPolicies)
    .post(protect, createOrUpdatePolicy);

router.route('/:id')
    .get(protect, getPolicyById);

module.exports = router;
