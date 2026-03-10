const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const Complaint = require('./models/Complaint');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// SSE setup
let clients = [];
const sendEventToAll = (data) => {
    clients.forEach(client => {
        try {
            client.res.write(`data: ${JSON.stringify(data)}\n\n`);
        } catch (err) {
            console.error('SSE Write Error:', err);
        }
    });
};

app.get('/api/events', (req, res) => {
    res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'Access-Control-Allow-Origin': '*'
    });

    const clientId = Date.now();
    const newClient = { id: clientId, res };
    clients.push(newClient);

    // Heartbeat to keep connection alive
    const heartbeat = setInterval(() => {
        res.write(': keep-alive\n\n');
    }, 30000);

    req.on('close', () => {
        clearInterval(heartbeat);
        clients = clients.filter(c => c.id !== clientId);
    });
});

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/civicsync_db';

mongoose.connect(MONGODB_URI)
    .then(() => console.log('MongoDB connected successfully'))
    .catch(err => console.error('MongoDB connection error:', err));

// Routes
app.get('/api/complaints', async (req, res) => {
    try {
        const { category } = req.query;
        const filter = category ? { category } : {};
        const complaints = await Complaint.find(filter).sort({ date: -1 });
        res.json(complaints);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.post('/api/complaints', async (req, res) => {
    try {
        // Find the last complaint to generate ID
        const lastComplaint = await Complaint.findOne().sort({ id: -1 });
        let nextIndex = 1;
        if (lastComplaint && lastComplaint.id) {
            const lastIdParts = lastComplaint.id.split('-');
            const lastNum = parseInt(lastIdParts[lastIdParts.length - 1]);
            if (!isNaN(lastNum)) nextIndex = lastNum + 1;
        }

        const newId = `TRS-2026-${String(nextIndex).padStart(3, '0')}`;

        // Auto-assign department based on category
        let dept = 'General Dept';
        const { category } = req.body;
        if (category === 'Road/Infrastructure') dept = 'Public Works';
        else if (category === 'Water Supply') dept = 'Water Board';
        else if (category === 'Electricity') dept = 'Power Board';
        else if (category === 'Sanitation') dept = 'Sanitation Dept.';
        else if (category === 'Public Security') dept = 'Local Police';

        const complaint = new Complaint({
            ...req.body,
            id: newId,
            department: dept,
            date: new Date()
        });

        const savedComplaint = await complaint.save();

        // Notify all clients about the new complaint
        sendEventToAll({ type: 'NEW_COMPLAINT', complaint: savedComplaint });

        res.status(201).json(savedComplaint);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

app.patch('/api/complaints/status', async (req, res) => {
    try {
        const { ids, status } = req.body;
        await Complaint.updateMany(
            { id: { $in: ids } },
            { $set: { status: status } }
        );

        // Notify all clients about the status update
        sendEventToAll({ type: 'STATUS_UPDATE', ids, status });

        res.json({ message: 'Statuses updated successfully' });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

app.get('/api/stats', async (req, res) => {
    try {
        const [total, pending, inProgress, resolved] = await Promise.all([
            Complaint.countDocuments(),
            Complaint.countDocuments({ status: 'Pending' }),
            Complaint.countDocuments({ status: 'In Progress' }),
            Complaint.countDocuments({ status: 'Resolved' })
        ]);

        res.json({
            total,
            pending,
            inProgress,
            resolved,
            avgResolution: '24 hrs' // Mock stat
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
