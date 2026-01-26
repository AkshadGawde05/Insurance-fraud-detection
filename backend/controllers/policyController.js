const Policy = require('../models/Policy');

// @desc    Get all policies
// @route   GET /api/policies
// @access  Private
const getPolicies = async (req, res) => {
    try {
        const policies = await Policy.find({
            parentId: req.tenantId,
            isActive: true
        });
        res.json(policies);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get single policy
// @route   GET /api/policies/:id
// @access  Private
const getPolicyById = async (req, res) => {
    try {
        const policy = await Policy.findOne({
            _id: req.params.id,
            parentId: req.tenantId
        });

        if (policy) {
            res.json(policy);
        } else {
            res.status(404).json({ message: 'Policy not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Create/Update common policy catalog
// @route   POST /api/policies
// @access  Private (Admin)
const createOrUpdatePolicy = async (req, res) => {
    try {
        const { policyId, title, category, description, variants, termsAndConditions, isActive } = req.body;

        let policy = await Policy.findOne({
            parentId: req.tenantId,
            policyId
        });

        if (policy) {
            policy.title = title || policy.title;
            policy.category = category || policy.category;
            policy.description = description || policy.description;
            policy.variants = variants || policy.variants;
            policy.termsAndConditions = termsAndConditions || policy.termsAndConditions;
            if (isActive !== undefined) policy.isActive = isActive;

            await policy.save();
            res.json(policy);
        } else {
            policy = await Policy.create({
                parentId: req.tenantId,
                policyId,
                title,
                category,
                description,
                variants,
                termsAndConditions,
                isActive: isActive !== undefined ? isActive : true
            });
            res.status(201).json(policy);
        }
    } catch (error) {
        console.error(error);
        res.status(400).json({ message: 'Invalid data', error: error.message });
    }
};

module.exports = {
    getPolicies,
    getPolicyById,
    createOrUpdatePolicy
};
