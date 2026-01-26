const Template = require('../models/Template');

// @desc    Get all templates
// @route   GET /api/templates
// @access  Private
const getTemplates = async (req, res) => {
    try {
        const templates = await Template.find({
            $or: [
                { parentId: req.tenantId },
                { parentId: null }
            ]
        }).sort({ category: 1, name: 1 });
        res.json(templates);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get single template by code
// @route   GET /api/templates/:code
// @access  Private
const getTemplateByCode = async (req, res) => {
    try {
        const template = await Template.findOne({
            code: req.params.code,
            $or: [
                { parentId: req.tenantId },
                { parentId: null }
            ]
        });

        if (template) {
            res.json(template);
        } else {
            res.status(404).json({ message: 'Template not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Create/Update template
// @route   POST /api/templates
// @access  Private
const createOrUpdateTemplate = async (req, res) => {
    try {
        const { code, name, category, subject, body, variables, recipients, status } = req.body;

        let template = await Template.findOne({ code, parentId: req.tenantId });

        if (template) {
            template.name = name || template.name;
            template.category = category || template.category;
            template.subject = subject || template.subject;
            template.body = body || template.body;
            template.variables = variables || template.variables;
            template.recipients = recipients || template.recipients;
            template.status = status || template.status;
            template.version += 1;

            await template.save();
            res.json(template);
        } else {
            template = await Template.create({
                parentId: req.tenantId,
                code,
                name,
                category,
                subject,
                body,
                variables,
                recipients,
                status: status || 'active'
            });
            res.status(201).json(template);
        }
    } catch (error) {
        console.error(error);
        res.status(400).json({ message: 'Invalid template data', error: error.message });
    }
};

module.exports = {
    getTemplates,
    getTemplateByCode,
    createOrUpdateTemplate
};
