require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const mongoose = require('mongoose');

// Models
const Audit = require('./models/Audit');
const User = require('./models/User'); // 🌟 Added User Model for Admin Panel
const Watchlist = mongoose.model('Watchlist', new mongoose.Schema({
    url: { type: String, required: true },
    dateAdded: { type: Date, default: Date.now }
}));

// Middlewares & Routes
const { fetchuser, isAdmin } = require('./middleware/fetchuser'); // 🌟 Imported both guards
const authRoutes = require('./routes/auth');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
    origin: ['http://localhost:3000', 'https://nexaudit-app.vercel.app'],
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'auth-token'], // Explicitly allowing your custom token header
    credentials: true 
}));
app.use(express.json());

// 1. Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("✅ MongoDB Connected"))
    .catch(err => console.error("❌ MongoDB Error:", err));

// --- ROUTES ---
app.use('/api/auth', authRoutes);

// Helper function to extract professional Lighthouse data
const extractAuditData = (data, url) => {
    const audits = data.lighthouseResult.audits;
    const categories = data.lighthouseResult.categories;
    const categoryGroups = data.lighthouseResult.categoryGroups || {};
    
    // Safety check with optional chaining for the main score
    const officialScore = (categories.performance?.score || 0) * 100;
    
    const scores = {
        performance: Math.round((categories.performance?.score || 0) * 100),
        accessibility: Math.round((categories.accessibility?.score || 0) * 100),
        bestPractices: Math.round((categories['best-practices']?.score || 0) * 100),
        seo: Math.round((categories.seo?.score || 0) * 100)
    };

    let lcp = (audits['largest-contentful-paint']?.numericValue / 1000) || 0;
    let fcp = (audits['first-contentful-paint']?.numericValue / 1000) || 0;
    let cls = (audits['cumulative-layout-shift']?.numericValue) || 0;
    let ttfb = (audits['server-response-time']?.numericValue) || 0;
    let size = (audits['total-byte-weight']?.numericValue / (1024 * 1024)) || 0;
    let reqCount = audits['network-requests']?.details?.items?.length || 0;

    const timelineItems = audits['screenshot-thumbnails']?.details?.items || [];
    const thumbnails = timelineItems.map(item => ({
        timing: (item.timing / 1000).toFixed(1) + 's',
        image: item.data 
    }));

    // PERFORMANCE SECTION DATA
    const failedAudits = Object.values(audits).filter(audit => audit.score !== null && audit.score < 1 && audit.details?.items?.length > 0);
    const insights = failedAudits.filter(audit => audit.details?.type === 'opportunity').map(audit => ({
        id: audit.id, title: audit.title, description: audit.description, displayValue: audit.displayValue || '', score: audit.score, items: audit.details.items 
    }));
    const diagnostics = failedAudits.filter(audit => audit.details?.type === 'table' && audit.details?.type !== 'opportunity').map(audit => ({
        id: audit.id, title: audit.title, description: audit.description, displayValue: audit.displayValue || '', score: audit.score, items: audit.details.items 
    }));
    const passed = Object.values(audits).filter(audit => audit.score !== null && audit.score >= 0.9).map(audit => ({
        id: audit.id, title: audit.title, description: audit.description, displayValue: audit.displayValue || '', score: audit.score, items: audit.details?.items || [] 
    }));

    const extractCategory = (categoryKey) => {
        const cat = categories[categoryKey];
        if (!cat || !cat.auditRefs) return null;

        const mapped = cat.auditRefs.map(ref => {
            const audit = audits[ref.id];
            if (!audit) return null;
            return {
                id: audit.id,
                title: audit.title,
                description: audit.description,
                score: audit.score,
                scoreDisplayMode: audit.scoreDisplayMode,
                displayValue: audit.displayValue || '',
                items: audit.details?.items || [],
                groupName: ref.group && categoryGroups[ref.group] ? categoryGroups[ref.group].title : 'General'
            };
        }).filter(Boolean);

        return {
            failed: mapped.filter(a => a.score !== null && a.score < 0.9 && !['informative', 'notApplicable', 'manual'].includes(a.scoreDisplayMode)),
            informative: mapped.filter(a => ['informative', 'manual'].includes(a.scoreDisplayMode)),
            passed: mapped.filter(a => a.score !== null && a.score >= 0.9 && !['informative', 'notApplicable', 'manual'].includes(a.scoreDisplayMode)),
            notApplicable: mapped.filter(a => a.scoreDisplayMode === 'notApplicable')
        };
    };

    return {
        url,
        lcp: lcp.toFixed(1),
        fcp: fcp.toFixed(1),
        cls: cls.toFixed(2),
        ttfb: Math.round(ttfb),
        size: size.toFixed(1),
        req: reqCount,
        score: Math.round(officialScore),
        scores, 
        screenshot: audits['final-screenshot']?.details?.data || null,
        thumbnails,
        insights,
        diagnostics,
        passed,
        accessibility: extractCategory('accessibility'),
        bestPractices: extractCategory('best-practices'),
        seo: extractCategory('seo')
    };
};

app.post('/api/audit', async (req, res) => {
    try {
        const { url, strategy } = req.body;
        const apiKey = process.env.GOOGLE_API_KEY;

        console.log(`Analyzing: ${url} (Strategy: ${strategy})`);

        if (strategy === 'both') {
            const mobileEndpoint = `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${url}&strategy=mobile&category=performance&category=accessibility&category=best-practices&category=seo&key=${apiKey}`;
            const desktopEndpoint = `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${url}&strategy=desktop&category=performance&category=accessibility&category=best-practices&category=seo&key=${apiKey}`;

            const [mobileResponse, desktopResponse] = await Promise.all([
                axios.get(mobileEndpoint),
                axios.get(desktopEndpoint)
            ]);

            const mobileData = extractAuditData(mobileResponse.data, url);
            const desktopData = extractAuditData(desktopResponse.data, url);

            const newAudit = new Audit({
                ...mobileData, 
                mobileScore: mobileData.score,
                desktopScore: desktopData.score
            });
            await newAudit.save();
            console.log("💾 Dual Report Saved to Database!");

            return res.json({ 
                success: true, 
                data: { mobile: mobileData, desktop: desktopData } 
            });
        }
    } catch (error) {
        console.error("Audit Error:", error.message);
        res.status(500).json({ success: false, error: "Failed to fetch audit data from Google." });
    }
});

app.get('/api/history', async (req, res) => {
    try {
        const history = await Audit.find().sort({ date: -1 });
        res.json(history);
    } catch (error) {
        res.status(500).json({ error: "Server Error" });
    }
});

app.delete('/api/history/:id', async (req, res) => {
    try {
        const auditId = req.params.id;
        await Audit.findByIdAndDelete(auditId);
        res.json({ success: true, message: "Audit successfully deleted." });
    } catch (error) {
        console.error("Delete Error:", error);
        res.status(500).json({ error: "Failed to delete the audit." });
    }
});

app.get('/api/watchlist', async (req, res) => {
    try {
        const list = await Watchlist.find().sort({ dateAdded: -1 });
        res.json(list);
    } catch (error) { res.status(500).json({ error: "Server Error" }); }
});

app.post('/api/watchlist', async (req, res) => {
    try {
        const newDomain = new Watchlist({ url: req.body.url });
        await newDomain.save();
        res.json(newDomain);
    } catch (error) { res.status(500).json({ error: "Failed to save domain." }); }
});

app.delete('/api/watchlist/:id', async (req, res) => {
    try {
        await Watchlist.findByIdAndDelete(req.params.id);
        res.json({ success: true });
    } catch (error) { res.status(500).json({ error: "Failed to delete domain." }); }
});

// ==========================================
// 🌟 SECURE ADMIN ENDPOINTS (FYP Architecture)
// ==========================================

// Route A: Get Global Platform Statistics
app.get('/api/admin/stats', fetchuser, isAdmin, async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalAudits = await Audit.countDocuments();
        res.json({ totalUsers, totalAudits });
    } catch (error) {
        console.error("Admin Stats Error:", error.message);
        res.status(500).json({ error: "Failed to fetch platform statistics." });
    }
});

// Route B: Get Directory of All Users (Excludes passwords)
app.get('/api/admin/users', fetchuser, isAdmin, async (req, res) => {
    try {
        const users = await User.find().select('-password').sort({ date: -1 }); 
        res.json(users);
    } catch (error) {
        console.error("Admin Users Error:", error.message);
        res.status(500).json({ error: "Failed to fetch user directory." });
    }
});

// Route C: Permanently Delete a User Account
app.delete('/api/admin/users/:id', fetchuser, isAdmin, async (req, res) => {
    try {
        // Ensure an admin cannot delete themselves
        if (req.user.id === req.params.id) {
            return res.status(400).json({ error: "Action denied. You cannot delete your own admin account." });
        }

        await User.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'User deleted successfully' });
    } catch (error) {
        console.error("Admin Delete Error:", error.message);
        res.status(500).json({ error: "Failed to delete user." });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});