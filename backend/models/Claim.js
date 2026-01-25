const mongoose = require('mongoose');

const partsReplacedSchema = mongoose.Schema({
    partName: { type: String, required: true },
    partCode: { type: String, required: true },
    make: String,
    model: String,
    year: Number,
    unitPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    labourCost: { type: Number, default: 0, min: 0 },
    paintCost: { type: Number, default: 0, min: 0 },
    gst: {
        rate: { type: Number, default: 28 },
        amount: { type: Number, required: true }
    },
    depreciationAmount: Number,
    netPartPrice: Number,
    netPaintCost: Number,
    totalCost: { type: Number, required: true },
    status: { type: String, enum: ['approved', 'rejected', 'pending'], default: 'pending' },
    notes: String
}, { _id: false });

const claimSchema = mongoose.Schema({
    parentId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        index: true,
        ref: 'User' // Assuming User model can be a tenant/parent
    },
    claimId: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    // DENORMALIZED: Customer
    customer: {
        id: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
        firstName: { type: String, required: true },
        email: { type: String, required: true },
        phone: String
    },
    // DENORMALIZED: Insurance
    insurance: {
        id: { type: mongoose.Schema.Types.ObjectId, required: true }, // ref: 'Insurance'
        insuranceId: String,
        policyTitle: String,
        sumAssured: Number,
        insuredPerson: String
    },
    insuranceCompany: {
        id: mongoose.Schema.Types.ObjectId,
        name: String
    },
    incident: {
        date: Date,
        location: {
            city: String,
            state: String,
            address: String
        },
        reason: String,
        claimAmount: Number,
        description: String
    },
    timeline: [{
        status: String,
        changedAt: { type: Date, default: Date.now },
        changedBy: {
            userId: mongoose.Schema.Types.ObjectId,
            name: String
        },
        notes: String,
        attachments: [String]
    }],
    currentStatus: {
        type: String,
        default: 'claim_intimated',
        index: true
    },
    documents: [{
        type: { type: String }, // FIR, Medical Bills, etc.
        fileName: String,
        fileUrl: String,
        status: { type: String, enum: ['verified', 'pending', 'rejected'], default: 'pending' },
        uploadedAt: { type: Date, default: Date.now },
        uploadedBy: String,
        verifiedAt: Date,
        verifiedBy: String
    }],
    surveyorAssessment: {
        surveyorId: String,
        surveyorName: String,
        surveyDate: Date,
        assessmentNotes: String,
        fees: {
            professional: Number,
            conveyance: Number,
            halting: Number,
            photos: Number,
            tollTax: Number,
            subtotal: Number
        },
        taxes: {
            cgst: { rate: Number, amount: Number },
            sgst: { rate: Number, amount: Number },
            igst: { rate: Number, amount: Number },
            total: Number
        },
        partsReplaced: [partsReplacedSchema],
        costBreakdown: {
            partsTotal: Number,
            labourTotal: Number,
            paintTotal: Number,
            gstTotal: Number,
            subtotal: Number
        },
        grandTotal: {
            netPayable: Number
        },
        bankDetails: {
            accountNumber: String,
            ifscCode: String,
            bankName: String
        }
    },
    settlement: {
        approvedAmount: Number,
        approvedDate: Date,
        approvedBy: { userId: mongoose.Schema.Types.ObjectId, name: String },
        billDate: Date,
        billAmount: Number, // Should match approvedAmount usually
        billNumber: String,
        paidDate: Date,
        paymentMethod: String,
        paymentReference: String,
        bankDetails: {
            accountNumber: String,
            ifscCode: String,
            accountHolder: String
        }
    },
    finalReport: {
        reportDate: Date,
        reportFile: String,
        reportStatus: String
    },
    notes: String
}, {
    timestamps: true
});

// Indexes
claimSchema.index({ parentId: 1, currentStatus: 1 });
claimSchema.index({ "customer.id": 1, parentId: 1 });
claimSchema.index({ "incident.date": -1 });

// Text Search
claimSchema.index({
    claimId: "text",
    "customer.firstName": "text",
    "insurance.insuranceId": "text"
});

const Claim = mongoose.model('Claim', claimSchema);
module.exports = Claim;
