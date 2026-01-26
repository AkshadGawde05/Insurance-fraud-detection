const mongoose = require('mongoose');

const policyVariantSchema = mongoose.Schema({
    name: { type: String, required: true }, // e.g., 'Silver', 'Gold', 'Platinum'
    sumAssured: { type: Number, required: true },
    premium: { type: Number, required: true },
    features: [String],
    description: String
}, { _id: true });

const policySchema = mongoose.Schema({
    parentId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        index: true,
        ref: 'User'
    },
    policyId: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    title: {
        type: String,
        required: true
    },
    category: {
        type: String,
        enum: ['health', 'auto', 'travel', 'life', 'home'],
        required: true,
        index: true
    },
    description: String,
    variants: [policyVariantSchema],
    termsAndConditions: String,
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// Ensure policyId is unique per tenant
policySchema.index({ parentId: 1, policyId: 1 }, { unique: true });

const Policy = mongoose.model('Policy', policySchema);
module.exports = Policy;
