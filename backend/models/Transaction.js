const mongoose = require('mongoose');

const transactionSchema = mongoose.Schema({
    parentId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        index: true,
        ref: 'User'
    },
    transactionId: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    customer: {
        id: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
        name: String,
        email: String
    },
    insuranceId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Insurance',
        index: true
    },
    amount: {
        type: Number,
        required: true
    },
    currency: {
        type: String,
        default: 'INR'
    },
    status: {
        type: String,
        enum: ['pending', 'success', 'failed', 'refunded'],
        default: 'pending',
        index: true
    },
    method: {
        type: String,
        enum: ['card', 'upi', 'net_banking', 'wallet', 'cash', 'other']
    },
    purpose: {
        type: String,
        enum: ['premium_payment', 'renewal', 'subscription', 'claim_payout'],
        required: true
    },
    paymentGateway: {
        name: String,
        orderId: String,
        referenceId: String,
        rawResponse: mongoose.Schema.Types.Mixed
    },
    paidAt: Date
}, {
    timestamps: true
});

// Indexes
transactionSchema.index({ parentId: 1, createdAt: -1 });

const Transaction = mongoose.model('Transaction', transactionSchema);
module.exports = Transaction;
