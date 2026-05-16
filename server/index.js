require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const mongoose = require('mongoose');
const cron = require('node-cron');

const Audit = require('./models/Audit');
const Schedule = require('./models/Schedule');
const fetchuser = require('./middleware/fetchuser'); // 🌟 ADDED: Hamara Security Guard

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Auth routes
app.use('/api/auth', require('./routes/auth'));

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("✅ MongoDB Connected"))
    .catch(err => console.error("❌ MongoDB Error:", err));

// ---------- AUDIT ROUTE ----------
// 🌟 ADDED: fetchuser as middleware
app.post('/api/audit', fetchuser, async (req, res) => {
    try {
        const { url, type = 'ecommerce', strategy = 'desktop' } = req.body;
        const apiKey = process.env.GOOGLE_API_KEY;

        if (!url) return res.status(400).json({ success: false, error: "URL is required" });

        const strategyParam = strategy === 'both' ? 'desktop,mobile' : strategy;
        const endpoint = `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${url}&strategy=${strategyParam}&key=${apiKey}`;
        const response = await axios.get(endpoint);

        // Helper to extract lighthouse data
        const getLighthouse = (data) => {
            if (!data || !data.lighthouseResult) return null;
            return data.lighthouseResult;
        };

        // Build results for each strategy
        const lighthouseResults = {};
        if (strategy === 'both') {
            const desktopLh = getLighthouse(response.data);
            const [desktopResp, mobileResp] = await Promise.all([
                axios.get(`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${url}&strategy=desktop&key=${apiKey}`),
                axios.get(`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${url}&strategy=mobile&key=${apiKey}`)
            ]);
            lighthouseResults.desktop = getLighthouse(desktopResp.data);
            lighthouseResults.mobile = getLighthouse(mobileResp.data);
        } else {
            const resp = await axios.get(`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${url}&strategy=${strategy}&key=${apiKey}`);
            lighthouseResults[strategy] = getLighthouse(resp.data);
        }

        // Process a single lighthouse result
        const processAudit = (lighthouse, strat) => {
            if (!lighthouse || !lighthouse.audits) {
                throw new Error('Invalid Lighthouse data');
            }
            const audits = lighthouse.audits;

            // --- Full Core Web Vitals ---
            const lcp = (audits['largest-contentful-paint']?.numericValue / 1000) || 0;
            const cls = (audits['cumulative-layout-shift']?.numericValue) || 0;
            const ttfb = (audits['server-response-time']?.numericValue) || 0;
            const fcp = (audits['first-contentful-paint']?.numericValue / 1000) || 0;
            const tbt = (audits['total-blocking-time']?.numericValue) || 0;
            const inp = (audits['interaction-to-next-paint']?.numericValue) || 0;
            const size = (audits['total-byte-weight']?.numericValue / (1024 * 1024)) || 0;
            const reqCount = audits['network-requests']?.details?.items?.length || 0;

            // --- Render‑blocking resources ---
            let blockingResources = [];
            const blockingAudit = audits['render-blocking-resources'];
            if (blockingAudit?.details?.items) {
                blockingResources = blockingAudit.details.items.map(item => ({
                    url: item.url,
                    totalBytes: (item.totalBytes || 0) / 1024,
                    wastedMs: item.wastedMs || 0
                }));
            }

            // --- Scoring logic ---
            let finalScore = 0;
            if (type === 'general') {
                finalScore = (lighthouse.categories?.performance?.score || 0) * 100;
            } else {
                let s_cwv = 40;
                if (lcp > 4.0) s_cwv -= 20; else if (lcp > 2.5) s_cwv -= 10;
                if (cls > 0.25) s_cwv -= 10; else if (cls > 0.1) s_cwv -= 5;
                if (s_cwv < 0) s_cwv = 0;

                let s_net = 30;
                if (ttfb > 1500) s_net -= 15; else if (ttfb > 800) s_net -= 10;
                if (size > 5.0) s_net -= 15; else if (size > 3.0) s_net -= 10;
                if (s_net < 0) s_net = 0;

                let s_app = 20;
                if (reqCount > 200) s_app = 0; else if (reqCount > 150) s_app = 10;

                let s_sec = url.startsWith("https") ? 10 : 0;
                finalScore = s_cwv + s_net + s_app + s_sec;
            }

            const grade = getPerformanceGrade(finalScore);
            const percentile = getApproxPercentile(finalScore);

            // --- Waterfall data ---
            let resources = [];
            const networkItems = audits['network-requests']?.details?.items;
            if (networkItems && networkItems.length > 0) {
                const validTimes = networkItems.map(i => i.startTime).filter(t => typeof t === 'number');
                const minStartTime = validTimes.length > 0 ? Math.min(...validTimes) : 0;
                const endTimes = networkItems.map(i => i.endTime).filter(t => typeof t === 'number');
                const maxEndTime = endTimes.length > 0 ? Math.max(...endTimes) : minStartTime + 1000;
                const totalDuration = (maxEndTime - minStartTime) || 1;

                resources = networkItems.map(item => {
                    const startTime = typeof item.startTime === 'number' ? item.startTime : minStartTime;
                    const endTime = typeof item.endTime === 'number' ? item.endTime : startTime;
                    const relativeStart = startTime - minStartTime;
                    const duration = endTime - startTime;
                    let widthPercent = (duration / totalDuration) * 100;
                    if (widthPercent < 1.5) widthPercent = 1.5;
                    return {
                        url: item.url || 'Unknown File',
                        type: item.resourceType || 'Other',
                        size: ((item.transferSize || 0) / 1024).toFixed(1),
                        left: Math.max(0, (relativeStart / totalDuration) * 100),
                        width: widthPercent
                    };
                }).slice(0, 50);
            }

            // --- Actionable opportunities (top 6) ---
            const opportunities = Object.values(audits)
                .filter(audit =>
                    audit.details &&
                    audit.details.type === 'opportunity' &&
                    (audit.score !== null && audit.score < 0.9)
                )
                .sort((a, b) => (b.details.overallSavingsMs || 0) - (a.details.overallSavingsMs || 0))
                .map(audit => {
                    const items = audit.details.items?.map(item => ({
                        url: item.url || null,
                        wastedMs: item.wastedMs || 0,
                        wastedBytes: item.wastedBytes || 0,
                        totalBytes: (item.totalBytes || 0) / 1024,
                        savings: item.wastedMs 
                            ? `${item.wastedMs.toFixed(0)} ms` 
                            : (item.wastedBytes ? `${(item.wastedBytes / 1024).toFixed(1)} KB` : '-'),
                        node: item.node ? item.node.snippet : null
                    })) || [];

                    return {
                        id: audit.id,
                        title: audit.title,
                        description: audit.description?.split('[')[0] || '',
                        overallSavingsMs: audit.details.overallSavingsMs || 0,
                        overallSavingsBytes: audit.details.overallSavingsBytes || 0,
                        savings: ((audit.details.overallSavingsMs || 0) / 1000).toFixed(2),
                        score: audit.score,
                        items
                    };
                }).slice(0, 6);

            // --- Full categorized report ---
            let report = { categories: [] };
            try {
                if (lighthouse.categories) {
                    for (const [categoryId, category] of Object.entries(lighthouse.categories)) {
                        if (!['performance', 'accessibility', 'best-practices', 'seo'].includes(categoryId)) continue;

                        const catScore = category.score ? Math.round(category.score * 100) : null;
                        const catAudits = [];

                        category.auditRefs.forEach(ref => {
                            const audit = audits[ref.id];
                            if (!audit) return;

                            const groupId = audit.group || 'other';
                            const groupName = groupId
                                .replace(/-/g, ' ')
                                .replace(/\b\w/g, c => c.toUpperCase());

                            const auditItem = {
                                id: ref.id,
                                title: audit.title,
                                description: audit.description?.split('[')[0] || '',
                                score: audit.score,
                                displayValue: audit.displayValue || '',
                                explanation: audit.explanation || '',
                                warnings: audit.warnings || [],
                                group: groupName,
                                overallSavingsMs: audit.details?.overallSavingsMs || 0,
                                overallSavingsBytes: audit.details?.overallSavingsBytes || 0,
                            };

                            if (audit.details?.items) {
                                auditItem.items = audit.details.items.map(item => ({
                                    url: item.url || null,
                                    wastedMs: item.wastedMs || 0,
                                    wastedBytes: item.wastedBytes || 0,
                                    totalBytes: (item.totalBytes || 0) / 1024,
                                    savings: item.wastedMs 
                                        ? `${item.wastedMs.toFixed(0)} ms` 
                                        : (item.wastedBytes ? `${(item.wastedBytes / 1024).toFixed(1)} KB` : '-'),
                                    node: item.node?.snippet || null,
                                    value: item.value || null,
                                }));
                            }

                            catAudits.push(auditItem);
                        });

                        const grouped = catAudits.reduce((acc, audit) => {
                            const grp = audit.group || 'Other';
                            acc[grp] = acc[grp] || [];
                            acc[grp].push(audit);
                            return acc;
                        }, {});

                        report.categories.push({
                            id: categoryId,
                            title: category.title,
                            score: catScore,
                            groups: Object.entries(grouped).map(([name, items]) => ({
                                title: name,
                                items
                            }))
                        });
                    }
                }
            } catch (err) {
                console.error('Report generation error:', err);
            }

            // --- SEO Health Checks ---
            const seoAudits = ['viewport', 'meta-description', 'http-status-code',
                'link-text', 'hreflang', 'canonical', 'structured-data'];
            const seoChecks = seoAudits.map(id => {
                const audit = audits[id];
                return {
                    id,
                    title: audit?.title || id,
                    description: audit?.description || '',
                    pass: audit?.score === 1,
                    score: audit?.score
                };
            });

            return {
                url, auditType: type, strategy: strat,
                lcp: lcp.toFixed(1), cls: cls.toFixed(3), ttfb: Math.round(ttfb),
                fcp: fcp.toFixed(1), tbt: Math.round(tbt), inp: inp ? Math.round(inp) : null,
                size: size.toFixed(1), req: reqCount, score: Math.round(finalScore),
                grade, percentile, resources, actions: opportunities, seo: seoChecks,
                blockingResources, report,
            };
        };

        // Process results
        const data = {};
        if (strategy === 'both') {
            data.desktop = processAudit(lighthouseResults.desktop, 'desktop');
            data.mobile = processAudit(lighthouseResults.mobile, 'mobile');
        } else {
            data[strategy] = processAudit(lighthouseResults[strategy], strategy);
        }

        // Save the primary audit to history
        const saveData = strategy === 'both' ? data.desktop : data[strategy];
        
        // 🌟 ADDED: req.user.id to link audit with user
        const newAudit = new Audit({
            user: req.user.id, 
            url, auditType: type, score: saveData.score,
            lcp: saveData.lcp, cls: saveData.cls, ttfb: saveData.ttfb,
            size: saveData.size, req: saveData.req, fcp: saveData.fcp, tbt: saveData.tbt
        });
        await newAudit.save();

        res.json({ success: true, data });
    } catch (error) {
        console.error("Audit Error:", error.message);
        res.status(500).json({ success: false, error: "Failed to fetch audit data" });
    }
});

// ---------- HELPER FUNCTIONS ----------
function getPerformanceGrade(score) {
    if (score >= 90) return 'A';
    if (score >= 75) return 'B';
    if (score >= 50) return 'C';
    if (score >= 30) return 'D';
    return 'F';
}

function getApproxPercentile(score) {
    if (score >= 95) return 95;
    if (score >= 90) return 85;
    if (score >= 80) return 70;
    if (score >= 70) return 55;
    if (score >= 60) return 40;
    if (score >= 50) return 25;
    if (score >= 40) return 15;
    if (score >= 30) return 8;
    return 3;
}

// ---------- HISTORY ROUTE ----------
// 🌟 ADDED: fetchuser aur Database filter
app.get('/api/history', fetchuser, async (req, res) => {
    try {
        const history = await Audit.find({ user: req.user.id }) // 🌟 ADDED: Sirf apni history do
            .sort({ date: -1 })
            .limit(10)
            .select('url auditType score lcp cls ttfb size req fcp tbt date');
        res.json(history);
    } catch (error) {
        console.error("History Error:", error);
        res.status(500).json({ error: "Server Error" });
    }
});

// ---------- COMPETITOR BENCHMARKING ----------
// 🌟 ADDED: fetchuser (Protected for logged in users only)
app.post('/api/competitor', fetchuser, async (req, res) => {
    try {
        const { mainUrl, competitors } = req.body;
        if (!mainUrl || !competitors || !Array.isArray(competitors)) {
            return res.status(400).json({ error: 'Invalid request' });
        }
        const allUrls = [mainUrl, ...competitors];
        const apiKey = process.env.GOOGLE_API_KEY;

        const results = await Promise.all(allUrls.map(async (url) => {
            try {
                const endpoint = `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${url}&strategy=desktop&key=${apiKey}`;
                const resp = await axios.get(endpoint);
                const lighthouse = resp.data.lighthouseResult;
                const audits = lighthouse.audits;
                return {
                    url,
                    score: lighthouse.categories.performance.score * 100,
                    lcp: (audits['largest-contentful-paint']?.numericValue / 1000 || 0).toFixed(1),
                    ttfb: Math.round(audits['server-response-time']?.numericValue || 0),
                    size: (audits['total-byte-weight']?.numericValue / (1024 * 1024) || 0).toFixed(1),
                };
            } catch (err) {
                return { url, error: 'Failed to analyze' };
            }
        }));

        res.json({ success: true, data: results });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ---------- SCHEDULED AUDITS ----------
// 🌟 ADDED: fetchuser aur user ID logic
app.get('/api/schedules', fetchuser, async (req, res) => {
    try {
        const schedules = await Schedule.find({ user: req.user.id }).sort({ createdAt: -1 }); // 🌟 ADDED
        res.json(schedules);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/schedules', fetchuser, async (req, res) => {
    try {
        const { url, auditType, strategy, frequencyHours } = req.body;
        const schedule = new Schedule({ user: req.user.id, url, auditType, strategy, frequencyHours }); // 🌟 ADDED
        await schedule.save();
        res.json({ success: true, schedule });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/api/schedules/:id', fetchuser, async (req, res) => {
    try {
        // 🌟 ADDED: Sirf wohi schedule delete hoga jo is user ka hai (Hacker prevent)
        await Schedule.findOneAndDelete({ _id: req.params.id, user: req.user.id }); 
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ---------- CRON JOB ----------
cron.schedule('* * * * *', async () => {
    try {
        const now = new Date();
        const schedules = await Schedule.find({ isActive: true });
        for (const s of schedules) {
            const nextRun = s.lastRun ? new Date(s.lastRun.getTime() + s.frequencyHours * 3600000) : now;
            if (now >= nextRun) {
                console.log(`Running scheduled audit for ${s.url}`);
                const endpoint = `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${s.url}&strategy=${s.strategy}&key=${process.env.GOOGLE_API_KEY}`;
                const resp = await axios.get(endpoint);
                const lighthouse = resp.data.lighthouseResult;
                const score = lighthouse.categories.performance.score * 100;

                const newAudit = new Audit({
                    user: s.user, // 🌟 ADDED: Schedule run hone par bhi data us user ke account mein jaye!
                    url: s.url,
                    auditType: s.auditType,
                    score: Math.round(score),
                    lcp: (lighthouse.audits['largest-contentful-paint']?.numericValue / 1000) || 0,
                    cls: lighthouse.audits['cumulative-layout-shift']?.numericValue || 0,
                    ttfb: lighthouse.audits['server-response-time']?.numericValue || 0,
                    size: (lighthouse.audits['total-byte-weight']?.numericValue / (1024 * 1024)) || 0,
                    req: lighthouse.audits['network-requests']?.details?.items?.length || 0,
                    fcp: (lighthouse.audits['first-contentful-paint']?.numericValue / 1000) || 0,
                    tbt: lighthouse.audits['total-blocking-time']?.numericValue || 0
                });
                await newAudit.save();
                s.lastRun = now;
                await s.save();
            }
        }
    } catch (err) {
        console.error('Cron error:', err);
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});