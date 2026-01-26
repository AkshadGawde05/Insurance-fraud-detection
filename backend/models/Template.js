const mongoose = require('mongoose');

const templateSchema = mongoose.Schema({
    parentId: {
        type: mongoose.Schema.Types.ObjectId,
        index: true,
        ref: 'User'
        // null means global template
    },
    name: {
        type: String,
        required: true
    },
    code: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    category: {
        type: String,
        enum: ['claim', 'insurance', 'policy', 'payment', 'user', 'system'],
        required: true
    },
    subject: {
        type: String,
        required: true
    },
    body: {
        type: String,
        required: true // HTML content
    },
    variables: [{
        name: String,
        required: { type: Boolean, default: true },
        description: String
    }],
    recipients: {
        to: String, // Can contain placeholder like {{customerEmail}}
        cc: [String],
        bcc: [String]
    },
    status: {
        type: String,
        enum: ['active', 'inactive', 'draft'],
        default: 'active'
    },
    version: {
        type: Number,
        default: 1
    }
}, {
    timestamps: true
});

const Template = mongoose.model('Template', templateSchema);
module.exports = Template;
