const mongoose = require('mongoose');

const insuranceSchema = mongoose.Schema({
    parentId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        index: true,
        ref: 'User'
    },
    insuranceId: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    // The Person Insured
    customer: {
        id: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
        name: String,
        email: String
    },
    // The Policy Template
    policy: {
        id: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'Policy' },
        title: String,
        category: String
    },
    variant: {
        name: String,
        sumAssured: Number,
        premium: Number
    },
    startDate: {
        type: Date,
        required: true
    },
    endDate: {
        type: Date,
        required: true
    },
    status: {
        type: String,
        enum: ['active', 'expired', 'cancelled', 'pending'],
        default: 'active',
        index: true
    },
    nominees: [{
        name: String,
        relation: String,
        dob: Date
    }],
    familyMembers: [{
        name: String,
        relation: String,
        dob: Date,
        sumAssured: Number
    }],
    documents: [{
        fileName: String,
        fileUrl: String,
        uploadedAt: { type: Date, default: Date.now }
    }]
}, {
    timestamps: true
});

// Indexes
insuranceSchema.index({ "customer.id": 1, parentId: 1 });
insuranceSchema.index({ status: 1, endDate: 1 });

const Insurance = mongoose.model('Insurance', insuranceSchema);
module.exports = Insurance;
