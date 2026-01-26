const express = require('express');
const router = express.Router();
const {
    getMastersByType,
    createOrUpdateMaster,
    deleteMaster
} = require('../controllers/masterController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
    .post(protect, createOrUpdateMaster);

router.route('/:type')
    .get(protect, getMastersByType);

router.route('/:id')
    .delete(protect, deleteMaster);

module.exports = router;
