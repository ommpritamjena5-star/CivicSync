
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Complaint = require('./backend/models/Complaint');

dotenv.config({ path: './backend/.env' });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/civicsync_db';

const complaints = [
    { citizenName: "Amit Sharma", email: "amit.s@example.com", phone: "+91 9876543201", location: "45 MG Road, Bangalore", category: "Road/Infrastructure", description: "Large pothole in the middle of the intersection causing traffic delays.", status: "Pending" },
    { citizenName: "Priya Patel", email: "priya.p@example.com", phone: "+91 9876543202", location: "Sector 12, Noida", category: "Water Supply", description: "Water pipeline leakage observed near the main gate for the last 24 hours.", status: "Pending" },
    { citizenName: "Rahul Gupta", email: "rahul.g@example.com", phone: "+91 9876543203", location: "Park Street, Kolkata", category: "Electricity", description: "Three street lights are completely dark, making the area unsafe at night.", status: "Pending" },
    { citizenName: "Sneha Rao", email: "sneha.r@example.com", phone: "+91 9876543204", location: "Hitech City, Hyderabad", category: "Sanitation", description: "Garbage collection truck hasn't visited this lane for 4 days.", status: "In Progress" },
    { citizenName: "Vikram Singh", email: "vikram.s@example.com", phone: "+91 9876543205", location: "Powai, Mumbai", category: "Public Security", description: "Frequent incidents of chain snatching reported near the lake walk.", status: "In Progress" },
    { citizenName: "Anjali Verma", email: "anjali.v@example.com", phone: "+91 9876543206", location: "Chandni Chowk, Delhi", category: "Road/Infrastructure", description: "Sidewalk collapsed near the metro station exit.", status: "In Progress" },
    { citizenName: "Deepak Kumar", email: "deepak.k@example.com", phone: "+91 9876543207", location: "Anna Salai, Chennai", category: "Water Supply", description: "Extremely low water pressure in the residential colony.", status: "In Progress" },
    { citizenName: "Sonia Malhotra", email: "sonia.m@example.com", phone: "+91 9876543208", location: "Civil Lines, Jaipur", category: "Electricity", description: "Frequent power fluctuations damaging household appliances.", status: "Resolved" },
    { citizenName: "Rohan Das", email: "rohan.d@example.com", phone: "+91 9876543209", location: "Gomti Nagar, Lucknow", category: "Sanitation", description: "Open sewage drain in the residential sector.", status: "Resolved" },
    { citizenName: "Meera Nair", email: "meera.n@example.com", phone: "+91 9876543210", location: "Paltan Bazaar, Guwahati", category: "Public Security", description: "Street dog menace in the market area.", status: "Resolved" }
];

const categoryToDept = {
    'Road/Infrastructure': 'Public Works',
    'Water Supply': 'Water Board',
    'Electricity': 'Power Board',
    'Sanitation': 'Sanitation Dept.',
    'Public Security': 'Local Police',
    'Other': 'General Admin'
};

async function seedData() {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log("Connected to MongoDB...");

        // Remove existing (optional, but requested for 10 fresh)? No, let's just add 10 new ones.

        let lastComplaint = await Complaint.findOne().sort({ id: -1 });
        let lastNum = 0;
        if (lastComplaint && lastComplaint.id) {
            const parts = lastComplaint.id.split('-');
            lastNum = parseInt(parts[parts.length - 1]);
        }

        for (let i = 0; i < complaints.length; i++) {
            const nextNum = lastNum + (i + 1);
            const complaintId = `TRS-${new Date().getFullYear()}-${String(nextNum).padStart(3, '0')}`;

            const newComplaint = new Complaint({
                ...complaints[i],
                id: complaintId,
                department: categoryToDept[complaints[i].category] || 'General Admin'
            });

            await newComplaint.save();
            console.log(`Saved: ${complaintId} (${newComplaint.status})`);
        }

        console.log("Seeding complete!");
        mongoose.connection.close();
    } catch (err) {
        console.error("Seeding failed:", err.message);
    }
}

seedData();
