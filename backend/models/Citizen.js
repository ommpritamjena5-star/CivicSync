const mongoose = require('mongoose');

const CitizenSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone: { type: String, required: true },
    emergencyName: { type: String },
    emergencyContact: { type: String },
    emergencyEmail: { type: String },
    bloodGroup: { type: String },
    location: { type: String },
    registrationDate: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Citizen', CitizenSchema);
