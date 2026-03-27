const mongoose = require('mongoose');

const ComplaintSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    citizenName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    location: { type: String, default: 'Not Provided' },
    category: { type: String, required: true },
    description: { type: String, required: true },
    status: { type: String, default: 'Pending', enum: ['Pending', 'In Progress', 'Escalated', 'Resolved'] },
    date: { type: Date, default: Date.now },
    department: { type: String, required: true },
    evidence: [{
        name: String,
        mimeType: String,
        data: String // Base64 for simplicity in demo
    }]
});

module.exports = mongoose.model('Complaint', ComplaintSchema);
