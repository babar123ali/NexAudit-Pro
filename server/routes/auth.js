const express = require('express');
const router = express.Router();
const User = require('../models/User'); // Dhyan rahe ke path theek ho
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const axios = require('axios'); // Google API ke liye zaroori hai
const { fetchuser } = require('../middleware/fetchuser'); // 👈 Yeh add karein

// Secret Key (Isay yaad rakhein, ye token sign karne ke liye hai)
const JWT_SECRET = "nexaudit_pro_secret_key_2026";

// ==========================================
// 1. REGISTER ROUTE (Naya Account Banana)
// ==========================================
router.post('/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Check: Kya user pehle se hai?
        let user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ success: false, error: "User already exists" });
        }

        // Password Encrypt karna (Security)
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Save karna
        user = new User({ name, email, password: hashedPassword });
        await user.save();

        // Token dena
        const data = { user: { id: user.id } };
        const authToken = jwt.sign(data, JWT_SECRET);
        
        res.json({ 
            success: true, 
            authToken,
            // UPDATED: Added role here so frontend knows if they are an admin
            user: { id: user.id, name: user.name, email: user.email, role: user.role } 
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).send("Server Error");
    }
});

// ==========================================
// 2. LOGIN ROUTE (Account Kholna)
// ==========================================
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check: User hai bhi ya nahi?
        let user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ success: false, error: "Invalid Credentials" });
        }

        // Check: Password sahi hai?
        const passwordCompare = await bcrypt.compare(password, user.password);
        if (!passwordCompare) {
            return res.status(400).json({ success: false, error: "Invalid Credentials" });
        }

        // Token dena
        const data = { user: { id: user.id } };
        const authToken = jwt.sign(data, JWT_SECRET);
        
        res.json({ 
            success: true, 
            authToken,
            // UPDATED: Added role here 
            user: { id: user.id, name: user.name, email: user.email, role: user.role }
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).send("Server Error");
    }
});

// ==========================================
// 3. GOOGLE AUTH ROUTE (Login + Register)
// ==========================================
router.post('/google', async (req, res) => {
    try {
        const { access_token } = req.body;

        // 1. Google se user ka data fetch karna
        const { data } = await axios.get('https://www.googleapis.com/oauth2/v3/userinfo', {
            headers: { Authorization: `Bearer ${access_token}` }
        });

        const { email, name, picture } = data;

        // 2. Check karna ke kya user hamare database mein pehle se hai?
        let user = await User.findOne({ email });

        if (!user) {
            // Agar user nahi hai, toh naya account bana do
            // Social logins ke liye ek dummy secure password set kar dete hain
            const dummyPassword = await bcrypt.hash(email + JWT_SECRET, 10);
            
            user = new User({ 
                name: name, 
                email: email, 
                password: dummyPassword,
                profilePicture: picture // Optional: Agar model mein add kiya hai
            });
            await user.save();
        }

        // 3. Custom Token dena (NexAudit ka apna token)
        const tokenData = { user: { id: user.id } };
        const authToken = jwt.sign(tokenData, JWT_SECRET);

        res.json({ 
            success: true, 
            authToken,
            // UPDATED: Added role here
            user: { id: user.id, name: user.name, email: user.email, role: user.role }
        });

    } catch (error) {
        console.error("Google Auth Error:", error.message);
        res.status(500).json({ success: false, error: "Social Authentication Failed." });
    }
});

// ==========================================
// 4. GET LOGGED IN USER DETAILS (Protected Route)
// ==========================================
// Yahan dekhein route ke beech mein 'fetchuser' guard khara kiya hai!
router.get('/getuser', fetchuser, async (req, res) => {
    try {
        // Guard (fetchuser) ne verify kar ke req.user.id humein de di hai
        const userId = req.user.id;
        
        // Database se user dhundo, lekin uska password mat lana (select('-password'))
        // Yeh automatically naya 'role' field bhi utha layega kyunke select mein define nahi karna parta
        const user = await User.findById(userId).select("-password");
        
        res.json({ success: true, user });

    } catch (error) {
        console.error("Get User Error:", error.message);
        res.status(500).json({ success: false, error: "Server Error" });
    }
});

// Zaroori: Router ko export karein
module.exports = router;