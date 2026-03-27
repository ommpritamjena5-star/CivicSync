const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.GMAIL_USER || 'civicsync157@gmail.com',
        pass: process.env.GMAIL_PASS || 'jgjliwgkpizrgbny'
    }
});
const axios = require('axios');

const sendEmail = async (to, subject, htmlBody, requestOrigin = null) => {
    try {
        // Dynamically tracks the frontend origin to support infinite varied deployment links
        let VERCEL_URL = process.env.VERCEL_FRONTEND_URL;
        if (!VERCEL_URL && process.env.NODE_ENV === 'production') {
            VERCEL_URL = requestOrigin && requestOrigin.includes('vercel.app') ? requestOrigin : 'https://civicsync.vercel.app';
        }
        
        // Define Logo URL based on detected environment (defaults to vercel frontend route)
        const absoluteLogoUrl = `${VERCEL_URL || requestOrigin || 'https://civicsync.vercel.app'}/logo.png`;

        const fullHtml = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
                <div style="text-align: center; padding: 25px 20px; background-color: #f7f9fa; border-bottom: 3px solid #00f0ff; margin-bottom: 20px; border-radius: 8px 8px 0 0;">
                    <div style="margin-bottom: 15px;">
                        <img src="${absoluteLogoUrl}" alt="CivicSync Logo" style="height: 65px; width: auto; object-fit: contain;" />
                    </div>
                </div>
                <div style="padding: 0 20px;">
                    ${htmlBody}
                </div>
                <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; font-size: 12px; color: #888;">
                    <p>This is an automated notification from the CivicSync Community Platform.</p>
                </div>
            </div>
        `;

        if (VERCEL_URL) {
            try {
                const response = await axios.post(`${VERCEL_URL}/api/send-mail`, {
                    to, 
                    subject, 
                    htmlBody: fullHtml 
                }, {
                    headers: {
                        'Content-Type': 'application/json',
                        'x-email-api-key': process.env.EMAIL_API_KEY || 'civic-sync-secret-2026'
                    }
                });

                console.log(`Email successfully routed via Vercel to ${to}`);
                return true;
            } catch (proxyErr) {
                console.error(`Vercel Proxy Error for email ${to}:`, proxyErr.message);
                throw new Error(`Vercel Proxy Error: ${proxyErr.message}`);
            }
        }

        // Local fallback if VERCEL_FRONTEND_URL is null (e.g., local development without proxy)
        await transporter.sendMail({
            from: `"CivicSync Alerts" <${process.env.GMAIL_USER || 'civicsync157@gmail.com'}>`,
            to,
            subject,
            html: fullHtml
        });
        console.log(`Email successfully sent natively to ${to}`);
        return true;
    } catch (err) {
        console.error(`Failed to send email to ${to}:`, err);
        return false;
    }
};

const Complaint = require('./models/Complaint');
const Citizen = require('./models/Citizen');

const app = express();
const PORT = process.env.PORT || 5001;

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

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
    try {
        const { email } = req.body;
        const existingCitizen = await Citizen.findOne({ email });
        if (existingCitizen) {
            return res.status(400).json({ message: 'Email is already registered.' });
        }
        const citizen = new Citizen(req.body);
        const savedCitizen = await citizen.save();

        // Send Welcome Email
        if (email) {
            const welcomeHtml = `
                <div style="font-family: Arial, sans-serif; color: #333; line-height: 1.6;">
                    <h2>Welcome to CivicSync, ${req.body.name || 'Citizen'}!</h2>
                    <p>Your registration was successful. You can now use your account to file complaints and track their status in real time.</p>
                    <p>As a reminder, you also have access to the Emergency SOS feature which will automatically notify your Emergency Contact (<b>${req.body.emergencyName || 'Not Set'}</b>) with your location in case of an emergency.</p>
                    <br/>
                    <p>Thank you for participating in making our community a better place!</p>
                    <p>— The CivicSync Integration Team</p>
                </div>
            `;
            sendEmail(email, 'Welcome to CivicSync! Registration Successful', welcomeHtml, req.headers.origin);
        }

        res.status(201).json(savedCitizen);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const citizen = await Citizen.findOne({ email });
        if (!citizen) return res.status(404).json({ message: 'No registered account found with that email.' });
        
        // In a real app, use bcrypt to compare hashed passwords. Keeping it plain for this mock.
        if (citizen.password !== password) {
            return res.status(401).json({ message: 'Invalid email or password.' });
        }
        
        res.status(200).json(citizen);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.post('/api/auth/reset-password', async (req, res) => {
    try {
        const { email, phone } = req.body;
        const citizen = await Citizen.findOne({ email, phone });
        
        if (!citizen) {
            return res.status(404).json({ message: 'No matching account found with that email and phone number.' });
        }
        res.status(200).json({ message: 'Account verified.' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.post('/api/auth/set-password', async (req, res) => {
    try {
        const { email, password } = req.body;
        const citizen = await Citizen.findOneAndUpdate({ email }, { password }, { new: true });
        if (!citizen) {
            return res.status(404).json({ message: 'Account not found.' });
        }
        res.status(200).json(citizen);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Routes
app.get('/api/complaints', async (req, res) => {
    try {
        const { category } = req.query;
        let filter = category ? { category } : {};
        
        // Intercept Higher Department requests
        if (category === 'Higher Department') {
            filter = { department: { $regex: '^Higher Authority' } };
        }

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

        // Send Registration Email
        if (req.body.email) {
            const emailHtml = `
                <h3>Complaint Registered Successfully</h3>
                <p>Hello ${req.body.citizenName || 'Citizen'},</p>
                <p>Your complaint has been successfully registered with CivicSync.</p>
                <p><strong>Complaint ID:</strong> ${newId}</p>
                <p><strong>Category:</strong> ${category}</p>
                <p><strong>Location:</strong> ${req.body.location || 'Not provided'}</p>
                <br/>
                <p>We will notify you upon any status updates.</p>
                <p>Thank you for helping improve our community!</p>
            `;
            sendEmail(req.body.email, `CivicSync - Complaint Registered (#${newId})`, emailHtml, req.headers.origin);
        }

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

        // Send Status Update Emails
        const updatedComplaints = await Complaint.find({ id: { $in: ids } });
        updatedComplaints.forEach(complaint => {
            if (complaint.email) {
                const emailHtml = `
                    <h3>Complaint Status Update</h3>
                    <p>Hello ${complaint.citizenName || 'Citizen'},</p>
                    <p>The status of your CivicSync complaint has been updated.</p>
                    <p><strong>Complaint ID:</strong> ${complaint.id}</p>
                    <p><strong>New Status:</strong> ${status}</p>
                    <p><strong>Department Assigned:</strong> ${complaint.department}</p>
                    <br/>
                    <p>Thank you for using CivicSync.</p>
                `;
                sendEmail(complaint.email, `CivicSync - Complaint Status Updated (#${complaint.id})`, emailHtml, req.headers.origin);
            }
        });

        res.json({ message: 'Statuses updated successfully' });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

app.patch('/api/complaints/escalate', async (req, res) => {
    try {
        const { id } = req.body;
        const complaint = await Complaint.findOne({ id });
        if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

        // Ensure we don't duplicate the prefix
        if (!complaint.department.includes('Higher Authority')) {
            complaint.department = `Higher Authority - ${complaint.department}`;
        }
        
        complaint.status = 'Escalated';
        await complaint.save();

        // Notify UI channels
        sendEventToAll({ type: 'STATUS_UPDATE', ids: [id], status: 'Escalated' });

        // Email Citizen
        if (complaint.email) {
            const emailHtml = `
                <div style="font-family: Arial, sans-serif; padding: 20px; border: 2px solid #ff3b30; border-radius: 8px;">
                    <h2 style="color: #ff3b30;">🚨 Complaint Escalated 🚨</h2>
                    <p>Hello ${complaint.citizenName || 'Citizen'},</p>
                    <p>Because your complaint (<strong>${complaint.id}</strong>) was not resolved within the standard 24-48 hour window by the initial team, our administration has officially <strong>Escalated</strong> it to the <strong>Higher Authority</strong> of the ${complaint.department.replace('Higher Authority - ', '')}.</p>
                    <p>We are prioritizing this case to ensure immediate action.</p>
                    <br/>
                    <p>Thank you for your patience,<br/>The CivicSync Administration</p>
                </div>
            `;
            sendEmail(complaint.email, `CivicSync - Complaint ESCALATED (#${complaint.id})`, emailHtml, req.headers.origin);
        }

        res.json({ message: 'Complaint escalated successfully', complaint });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.post('/api/sos', async (req, res) => {
    try {
        const { location, citizenName, emergencyEmail, emergencyName, replyTo } = req.body;
        
        if (!emergencyEmail) {
            return res.status(400).json({ message: 'No emergency email configured.' });
        }

        const isKnownLocation = location && !location.includes('Unknown');
        const mapsLinkHtml = isKnownLocation 
            ? `<p><a href="https://www.google.com/maps?q=${encodeURIComponent(location)}" style="display: inline-block; padding: 12px 20px; background-color: #ff0000; color: white; text-decoration: none; font-weight: bold; border-radius: 6px; margin-top: 15px;">📍 View Live Location on Map</a></p>` 
            : '';

        const emailHtml = `
            <div style="background-color: #ffebf0; padding: 20px; border: 2px solid #ff0000; border-radius: 8px; font-family: Arial, sans-serif;">
                <h2 style="color: #ff0000; margin-top: 0;">🚨 EMERGENCY ALERT 🚨</h2>
                <p style="font-size: 16px;"><strong>${citizenName || 'A CivicSync User'}</strong> has triggered an SOS alert.</p>
                <p style="font-size: 16px;">Their current coordinates are: <strong>${location}</strong></p>
                ${mapsLinkHtml}
                <br/>
                <p style="font-size: 16px;">Please check on them immediately or contact local authorities.</p>
                ${replyTo ? `<p style="font-size: 14px; color: #555;">User's Registered Email: <a href="mailto:${replyTo}">${replyTo}</a></p>` : ''}
            </div>
        `;

        const success = await sendEmail(emergencyEmail, `EMERGENCY SOS ALERT: ${citizenName || 'CivicSync User'}`, emailHtml, req.headers.origin);
        
        if (!success) {
            return res.status(500).json({ message: 'Backend email dispatch failed immediately. Check service logs.' });
        }
        res.status(200).json({ message: 'SOS email dispatched securely.' });
    } catch (err) {
        res.status(500).json({ message: 'SOS email dispatch failed.', error: err.message });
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
