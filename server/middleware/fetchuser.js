// server/middleware/fetchuser.js
const jwt = require('jsonwebtoken');
const User = require('../models/User'); // Database se check karne ke liye

const JWT_SECRET = "nexaudit_pro_secret_key_2026"; 

// 1. STANDARD GUARD (Updated for Ghost User Protection)
// Note: Is function ko ab humne 'async' bana diya hai
const fetchuser = async (req, res, next) => {
    const token = req.header('auth-token');
    
    if (!token) {
        return res.status(401).json({ success: false, error: "Access Denied: Please authenticate using a valid token." });
    }
    
    try {
        // Step A: Token ki stamp check karein
        const data = jwt.verify(token, JWT_SECRET);
        
        // Step B: 🌟 SECURITY FIX - Check karein kya user waqai database mein hai?
        const userExists = await User.findById(data.user.id);
        if (!userExists) {
            // Agar user database se delete ho chuka hai, toh pass cancel!
            return res.status(401).json({ success: false, error: "Account no longer exists. Session terminated." });
        }

        // Step C: Agar user zinda hai, toh request aage bhejein
        req.user = data.user;
        next(); 
        
    } catch (error) {
        return res.status(401).json({ success: false, error: "Access Denied: Invalid or expired token." });
    }
};

// 2. SUPERUSER GUARD (Checks if logged-in user is actually an Admin)
const isAdmin = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id);
        
        if (!user || user.role !== 'admin') {
            return res.status(403).json({ success: false, error: "Access Denied: Administrator privileges required." });
        }
        
        next(); 
    } catch (err) {
        console.error("Admin Guard Error:", err.message);
        return res.status(500).json({ success: false, error: "Server Error during authorization." });
    }
};

module.exports = { fetchuser, isAdmin };