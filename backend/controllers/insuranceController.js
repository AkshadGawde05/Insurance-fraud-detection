const Insurance = require('../models/Insurance');
const Policy = require('../models/Policy');
const User = require('../models/User');

// @desc    Get all insurance contracts
// @route   GET /api/insurances
// @access  Private
const getInsurances = async (req, res) => {
    try {
        const insurances = await Insurance.find({ parentId: req.tenantId })
            .sort({ createdAt: -1 });
        res.json(insurances);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get single insurance contact
// @route   GET /api/insurances/:id
// @access  Private
const getInsuranceById = async (req, res) => {
    try {
        const insurance = await Insurance.findOne({
            _id: req.params.id,
            parentId: req.tenantId
        });

        if (insurance) {
            res.json(insurance);
        } else {
            res.status(404).json({ message: 'Insurance contract not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Issue new insurance (Create Contract)
// @route   POST /api/insurances
// @access  Private
const issueInsurance = async (req, res) => {
    try {
        const {
            insuranceId,
            customerId,
            policyId,
            variantName,
            startDate,
            endDate,
            nominees,
            familyMembers
        } = req.body;

        // Verify Customer and Policy Exist
        const customer = await User.findById(customerId);
        const policyTemplate = await Policy.findById(policyId);

        if (!customer || !policyTemplate) {
            return res.status(404).json({ message: 'Customer or Policy Template not found' });
        }

        // Find specific variant details
        const selectedVariant = policyTemplate.variants.find(v => v.name === variantName);
        if (!selectedVariant) {
            return res.status(400).json({ message: 'Policy variant not found' });
        }

        const insurance = await Insurance.create({
            parentId: req.tenantId,
            insuranceId,
            customer: {
                id: customer._id,
                name: `${customer.firstName} ${customer.lastName}`,
                email: customer.email
            },
            policy: {
                id: policyTemplate._id,
                title: policyTemplate.title,
                category: policyTemplate.category
            },
            variant: {
                name: selectedVariant.name,
                sumAssured: selectedVariant.sumAssured,
                premium: selectedVariant.premium
            },
            startDate,
            endDate,
            nominees,
            familyMembers
        });

        res.status(201).json(insurance);
    } catch (error) {
        console.error(error);
        res.status(400).json({ message: 'Invalid issuance data', error: error.message });
    }
};

module.exports = {
    getInsurances,
    getInsuranceById,
    issueInsurance
};
