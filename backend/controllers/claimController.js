const Claim = require('../models/Claim');

const User = require('../models/User');
const emailService = require('../services/emailService');
const smsService = require('../services/smsService');
const damageCalculator = require('../utils/damageCalculator');
const pdfService = require('../services/pdfService');

// @desc    Create a new claim
// @route   POST /api/claims
// @access  Private
const createClaim = async (req, res) => {
    try {
        const {
            claimId,
            customer, // Object with firstName, email, phone
            insurance, // Object with insuranceId, policyTitle
            incident // Object with date, reason, claimAmount
        } = req.body;

        // Ensure user exists or find them
        // In a real flow, we might lookup customer by email
        let customerId = req.body.customer.id;

        // Create the claim
        const claim = await Claim.create({
            parentId: req.tenantId,
            claimId,
            customer: {
                ...customer,
                id: customerId || req.user._id // Fallback for dev
            },
            insurance,
            incident,
            currentStatus: 'claim_intimated',
            timeline: [{
                status: 'claim_intimated',
                changedBy: {
                    userId: req.user._id,
                    name: req.user.firstName
                },
                notes: 'Claim created via API'
            }]
        });

        // Send Notifications (Async - don't wait)
        emailService.sendClaimCreatedEmail({ firstName: customer.firstName, email: customer.email }, claim);
        smsService.sendClaimCreatedSMS({ firstName: customer.firstName, phone: customer.phone }, claim);

        res.status(201).json(claim);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Get all claims (filtered by tenant)
// @route   GET /api/claims
// @access  Private
const getClaims = async (req, res) => {
    try {
        const claims = await Claim.find({ parentId: req.tenantId })
            .sort({ createdAt: -1 });
        res.json(claims);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get single claim
// @route   GET /api/claims/:id
// @access  Private
const getClaimById = async (req, res) => {
    try {
        const claim = await Claim.findOne({
            _id: req.params.id,
            parentId: req.tenantId
        });

        if (claim) {
            res.json(claim);
        } else {
            res.status(404).json({ message: 'Claim not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Update claim status
// @route   PUT /api/claims/:id/status
// @access  Private
const updateClaimStatus = async (req, res) => {
    try {
        const { status, notes } = req.body;
        const claim = await Claim.findOne({
            _id: req.params.id,
            parentId: req.tenantId
        });

        if (claim) {
            claim.currentStatus = status;
            claim.timeline.push({
                status,
                changedBy: {
                    userId: req.user._id,
                    name: req.user.firstName
                },
                notes
            });

            await claim.save();

            // Send Update Notification (Simplified)
            // emailService.sendEmail({ to: claim.customer.email, subject: 'Claim Updated', html: `Status updated to ${status}` });

            res.json(claim);
        } else {
            res.status(404).json({ message: 'Claim not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};



// @desc    Add Part to Assessment
// @route   POST /api/claims/:id/parts
// @access  Private
const addPart = async (req, res) => {
    try {
        const { part } = req.body; // Expects { partName, unitPrice, gst: { rate }, ... }
        const claim = await Claim.findOne({ _id: req.params.id, parentId: req.tenantId });

        if (!claim) {
            return res.status(404).json({ message: 'Claim not found' });
        }

        // Initialize surveyorAssessment if null
        if (!claim.surveyorAssessment) claim.surveyorAssessment = { partsReplaced: [] };

        // Calculate part totals (using default 1 year age, 0 paint dep for now)
        const calculatedPart = damageCalculator.calculatePartTotal(part, 1, false, 0);

        claim.surveyorAssessment.partsReplaced.push(calculatedPart);

        // Recalculate Grand Totals
        const totals = damageCalculator.recalculateClaimTotals(claim);
        claim.surveyorAssessment.costBreakdown = totals.costBreakdown;
        claim.surveyorAssessment.grandTotal = totals.grandTotal;

        await claim.save();
        res.json(claim);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Generate PDF Report
// @route   POST /api/claims/:id/report
// @access  Private
const generateReport = async (req, res) => {
    try {
        const claim = await Claim.findOne({ _id: req.params.id, parentId: req.tenantId });

        if (!claim) {
            return res.status(404).json({ message: 'Claim not found' });
        }

        const reportPath = await pdfService.generateClaimReport(claim);

        claim.finalReport = {
            reportDate: new Date(),
            reportFile: reportPath,
            reportStatus: 'generated'
        };

        await claim.save();

        res.json({ reportUrl: reportPath });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

module.exports = {
    createClaim,
    getClaims,
    getClaimById,
    updateClaimStatus,
    addPart,
    generateReport
};
