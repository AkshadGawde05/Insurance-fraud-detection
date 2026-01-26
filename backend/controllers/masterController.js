const Master = require('../models/Master');

// @desc    Get all masters by type
// @route   GET /api/masters/:type
// @access  Private
const getMastersByType = async (req, res) => {
    try {
        const { type } = req.params;
        const masters = await Master.find({
            parentId: req.tenantId,
            type: type.toUpperCase(),
            isActive: true
        });
        res.json(masters);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Create or Update Master
// @route   POST /api/masters
// @access  Private
const createOrUpdateMaster = async (req, res) => {
    try {
        const { type, code, name, value, description, isActive } = req.body;

        // Check if exists
        let master = await Master.findOne({
            parentId: req.tenantId,
            type: type.toUpperCase(),
            code
        });

        if (master) {
            // Update
            master.name = name || master.name;
            master.value = value || master.value;
            master.description = description || master.description;
            if (isActive !== undefined) master.isActive = isActive;
            await master.save();
            res.json(master);
        } else {
            // Create
            master = await Master.create({
                parentId: req.tenantId,
                type: type.toUpperCase(),
                code,
                name,
                value,
                description,
                isActive: isActive !== undefined ? isActive : true
            });
            res.status(201).json(master);
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Delete Master
// @route   DELETE /api/masters/:id
// @access  Private
const deleteMaster = async (req, res) => {
    try {
        const master = await Master.findOneAndDelete({
            _id: req.params.id,
            parentId: req.tenantId
        });

        if (master) {
            res.json({ message: 'Master removed' });
        } else {
            res.status(404).json({ message: 'Master not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = {
    getMastersByType,
    createOrUpdateMaster,
    deleteMaster
};
