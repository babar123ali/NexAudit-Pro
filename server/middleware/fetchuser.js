// server/middleware/fetchuser.js
const jwt = require('jsonwebtoken');

// Wahi same secret key jo auth.js mein thi
const JWT_SECRET = "nexaudit_pro_secret_key_2026"; 

const fetchuser = (req, res, next) => {
    // 1. Request ke Header se token nikalna (Frontend ye token bheje ga)
    const token = req.header('auth-token');
    
    // 2. Agar token bilkul hi na ho
    if (!token) {
        return res.status(401).json({ success: false, error: "Access Denied: Please authenticate using a valid token." });
    }

    try {
        // 3. Token verify karna (Check karna ke asli hai ya fake)
        const data = jwt.verify(token, JWT_SECRET);
        
        // 4. Token mein chupi hui user ki ID ko request object mein daal dena
        req.user = data.user;
        
        // 5. Guard ka pass! Aage jane do
        next(); 
        
    } catch (error) {
        // Agar token fake ho ya expire ho gaya ho
        return res.status(401).json({ success: false, error: "Access Denied: Invalid or expired token." });
    }
};



module.exports = fetchuser;