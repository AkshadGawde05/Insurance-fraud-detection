const Transaction = require('../models/Transaction');
const Insurance = require('../models/Insurance');
const User = require('../models/User');

// @desc    Get all transactions
// @route   GET /api/transactions
// @access  Private
const getTransactions = async (req, res) => {
    try {
        const transactions = await Transaction.find({ parentId: req.tenantId })
            .sort({ createdAt: -1 });
        res.json(transactions);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get single transaction
// @route   GET /api/transactions/:id
// @access  Private
const getTransactionById = async (req, res) => {
    try {
        const transaction = await Transaction.findOne({
            _id: req.params.id,
            parentId: req.tenantId
        });

        if (transaction) {
            res.json(transaction);
        } else {
            res.status(404).json({ message: 'Transaction not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Log new transaction (Simulated Gateway Callback)
// @route   POST /api/transactions
// @access  Private
const createTransaction = async (req, res) => {
    try {
        const {
            transactionId,
            customerId,
            insuranceId,
            amount,
            method,
            purpose,
            paymentGateway
        } = req.body;

        const customer = await User.findById(customerId);
        if (!customer) {
            return res.status(404).json({ message: 'Customer not found' });
        }

        const transaction = await Transaction.create({
            parentId: req.tenantId,
            transactionId,
            customer: {
                id: customer._id,
                name: `${customer.firstName} ${customer.lastName}`,
                email: customer.email
            },
            insuranceId,
            amount,
            method,
            purpose,
            paymentGateway,
            status: 'success', // Assuming success for now
            paidAt: new Date()
        });

        // If it's a premium payment, update insurance status if pending
        if (purpose === 'premium_payment' && insuranceId) {
            await Insurance.findByIdAndUpdate(insuranceId, { status: 'active' });
        }

        res.status(201).json(transaction);
    } catch (error) {
        console.error(error);
        res.status(400).json({ message: 'Invalid transaction data', error: error.message });
    }
};

module.exports = {
    getTransactions,
    getTransactionById,
    createTransaction
};
