const mongoose = require('mongoose');

const scheduleSchema = new mongoose.Schema({
    // 🌟 VIP CHEEZ: Schedule ko user ke sath link karna
    user: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', 
        required: true 
    },
    url: { type: String, required: true },
    auditType: { type: String, enum: ['general', 'ecommerce'], default: 'general' },
    strategy: { type: String, enum: ['mobile', 'desktop', 'both'], default: 'desktop' },
    frequencyHours: { type: Number, default: 24 },  // e.g. 24 = daily
    isActive: { type: Boolean, default: true },
    lastRun: { type: Date, default: null },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Schedule', scheduleSchema);