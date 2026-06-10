// server/models/User.js
const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true // Aik email par do account nahi banenge
    },
    password: {
        type: String,
        required: true
    },
    // --- ADDED FOR FYP ADMIN PANEL ---
    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user' // Everyone registers as a normal user by default
    },
    // ---------------------------------
    date: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('User', UserSchema);