// server/models/Audit.js
const mongoose = require('mongoose');

const AuditSchema = new mongoose.Schema({
    url: { type: String, required: true },
    score: { type: Number, required: true },
    lcp: Number,
    cls: Number,
    ttfb: Number,
    size: Number,
    req: Number,
    date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Audit', AuditSchema);