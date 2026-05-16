const mongoose = require('mongoose');

const auditSchema = new mongoose.Schema({
    // 🌟 VIP CHEEZ: Yeh line har audit ko uske asal malik (user) ke sath jor degi
    user: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', // Note: Yeh naam aapke User model export ('User' ya 'user') se match hona chahiye
        required: true 
    },
    url: String,
    auditType: String,
    score: Number,
    lcp: Number,
    cls: Number,
    ttfb: Number,
    size: Number,
    req: Number,
    fcp: Number,         // new
    tbt: Number,         // new
    date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Audit', auditSchema);