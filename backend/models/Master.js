const mongoose = require('mongoose');

const masterSchema = mongoose.Schema({
    parentId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        index: true,
        ref: 'User'
    },
    type: {
        type: String,
        required: true,
        index: true,
        // e.g., 'TAX_SETTINGS', 'VEHICLE_MAKES', 'ROLES', 'LOCATIONS', 'INSURANCE_COMPANIES'
    },
    code: {
        type: String,
        required: true
        // e.g., 'GST_2024', 'TOYOTA_MODELS'
    },
    name: {
        type: String,
        required: true
    },
    value: {
        type: mongoose.Schema.Types.Mixed,
        required: true
    },
    isActive: {
        type: Boolean,
        default: true
    },
    description: String
}, {
    timestamps: true
});

// Ensure code is unique per tenant and type
masterSchema.index({ parentId: 1, type: 1, code: 1 }, { unique: true });

const Master = mongoose.model('Master', masterSchema);
module.exports = Master;
