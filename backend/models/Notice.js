const mongoose = require('mongoose');

const NoticeSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    employeeId: {
        type: String,
        required: true,
    },
    employeeName: {
        type: String,
        required: true,
    },
    position: {
        type: String,
        required: true,
    },
    noticeType: {
        type: String,
        required: true,
    },
    publishDate: {
        type: Date,
        required: true,
    },
    target: {
        type: [String], // Array of departments or "Individual"
        required: true,
    },
    attachments: {
        type: [String], // Array of file paths
        default: [],
    },
    body: {
        type: String,
    },
    status: {
        type: String,
        enum: ['Published', 'Unpublished', 'Draft'],
        default: 'Draft',
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model('Notice', NoticeSchema);
