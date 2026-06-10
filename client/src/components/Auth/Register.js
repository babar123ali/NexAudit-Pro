import React, { useState } from 'react';
import axios from 'axios';
import { useGoogleLogin } from '@react-oauth/google';
// import './Register.css'; // 🌟 VIP: CSS import commented out! Ab iski zaroorat nahi.

const Register = ({ setToken, setShowRegister }) => {
    // 🌟 API URL safely defined for dynamic routing
    const API_URL = import.meta.env?.VITE_API_URL || process.env?.REACT_APP_API_URL || 'http://localhost:5000';

    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [agreed, setAgreed] = useState(false);
    
    const [error, setError] = useState('');
    const [isSuccess, setIsSuccess] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // Form Validation Logic
    const validateEmail = (email) => {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    };

    const getPasswordStrength = (pass) => {
        if (pass.length === 0) return 0;
        if (pass.length < 6) return 1;
        if (pass.length >= 6 && !/\d/.test(pass)) return 2;
        if (pass.length >= 6 && /\d/.test(pass) && !/[!@#$%^&*]/.test(pass)) return 3;
        if (pass.length >= 8 && /\d/.test(pass) && /[!@#$%^&*]/.test(pass)) return 4;
        return 2;
    };
    
    const strength = getPasswordStrength(password);
    
    const isFormValid = 
        firstName.trim() !== '' && 
        lastName.trim() !== '' && 
        validateEmail(email) && 
        password.length >= 6 && 
        password === confirmPassword && 
        agreed;

    // ==========================================
    // 🌟 GOOGLE AUTHENTICATION LOGIC
    // ==========================================
    const handleGoogleAuth = useGoogleLogin({
        onSuccess: async (tokenResponse) => {
            setIsLoading(true);
            setError('');
            
            try {
                // 🌟 Updated to use dynamic API_URL
                const res = await axios.post(`${API_URL}/api/auth/google`, {
                    access_token: tokenResponse.access_token
                });
                
                localStorage.setItem('token', res.data.authToken);
                localStorage.setItem('user', JSON.stringify(res.data.user));
                
                setIsSuccess(true);
                setTimeout(() => {
                    setToken(res.data.authToken);
                    setIsLoading(false);
                }, 1200);
                
            } catch (err) {
                console.error(err);
                setError("Google login failed. Please try again.");
                setIsLoading(false);
            }
        },
        onError: () => {
            setError("Google authentication was cancelled or failed.");
        }
    });

    // ==========================================
    // NORMAL EMAIL/PASSWORD SUBMIT LOGIC
    // ==========================================
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!agreed) {
            setError("You must agree to the Terms & Conditions.");
            return;
        }
        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }
        if (!validateEmail(email)) {
            setError("Please enter a valid email address.");
            return;
        }

        setIsLoading(true);
        setError('');
        
        try {
            const name = `${firstName.trim()} ${lastName.trim()}`;
            // 🌟 Updated to use dynamic API_URL
            const res = await axios.post(`${API_URL}/api/auth/register`, { name, email, password });
            
            localStorage.setItem('token', res.data.authToken);
            localStorage.setItem('user', JSON.stringify(res.data.user));
            
            setIsSuccess(true);
            
            setTimeout(() => {
                setToken(res.data.authToken);
                setIsLoading(false);
            }, 1200);
            
        } catch (err) {
            setError(err.response?.data?.error || "Registration failed. Please try again.");
            setIsLoading(false);
            setIsSuccess(false);
        }
    };

    return (
        <div className="flex flex-col lg:flex-row min-h-screen bg-gray-50 font-sans">
            {/* LEFT SIDE: Brand & Features */}
            <div className="hidden lg:flex lg:w-5/12 bg-gray-900 text-white flex-col justify-center px-12 xl:px-20 relative overflow-hidden">
                {/* Background Glow */}
                <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                    <div className="absolute -top-[20%] -left-[10%] w-[70%] h-[70%] rounded-full bg-blue-600/20 blur-[100px]"></div>
                    <div className="absolute bottom-[10%] -right-[20%] w-[60%] h-[60%] rounded-full bg-purple-600/20 blur-[100px]"></div>
                </div>

                <div className="relative z-10 animate-[fadeIn_0.8s_ease-out]">
                    <div className="text-xl font-bold tracking-tight mb-8 text-blue-400">NexAudit Pro <span role="img" aria-label="rocket">🚀</span></div>
                    <h1 className="text-4xl xl:text-5xl font-extrabold tracking-tight mb-6 leading-tight">Analyze & Optimize.</h1>
                    <p className="text-lg text-gray-400 mb-10 leading-relaxed">
                        Join thousands of developers and site owners. Get detailed insights into your website's speed, SEO, and performance.
                    </p>
                    
                    <ul className="space-y-4 mb-12 text-gray-300">
                        <li className="flex items-center"><span className="text-blue-500 mr-3 font-bold">✓</span> Comprehensive Web Vitals Reports</li>
                        <li className="flex items-center"><span className="text-blue-500 mr-3 font-bold">✓</span> Competitor Speed Analysis</li>
                        <li className="flex items-center"><span className="text-blue-500 mr-3 font-bold">✓</span> Historical Data Tracking</li>
                        <li className="flex items-center"><span className="text-blue-500 mr-3 font-bold">✓</span> Actionable Fix Recommendations</li>
                    </ul>
                    
                    <div className="text-sm text-gray-500 mt-auto pt-8 border-t border-gray-800">
                        <p>© {new Date().getFullYear()} NexAudit Inc. All rights reserved.</p>
                    </div>
                </div>
            </div>

            {/* RIGHT SIDE: Registration Form */}
            <div className="flex-1 flex items-center justify-center p-6 sm:p-12 relative">
                <div className="w-full max-w-md bg-white p-8 sm:p-10 rounded-3xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-gray-100 animate-[fadeIn_0.5s_ease-out]">
                    
                    <div className="mb-8 text-center lg:text-left">
                        <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight mb-2">Create an account</h2>
                        <p className="text-sm text-gray-500">
                            Already have an account? <button type="button" className="text-blue-600 font-semibold hover:underline" onClick={() => setShowRegister(false)}>Log in</button>
                        </p>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl text-sm font-medium text-red-600 flex items-start gap-3 animate-[fadeIn_0.3s_ease]">
                            <span>⚠️</span> {error}
                        </div>
                    )}

                    {isSuccess && (
                        <div className="mb-6 p-4 bg-green-50 border border-green-100 rounded-xl text-sm font-medium text-green-700 flex items-start gap-3 animate-[fadeIn_0.3s_ease]">
                            <span>✅</span> Account connected successfully! Redirecting...
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="flex flex-col sm:flex-row gap-5">
                            <div className="flex-1">
                                <label className="block text-xs font-bold text-gray-600 uppercase tracking-wide mb-2" htmlFor="firstName">First Name</label>
                                <input id="firstName" type="text" placeholder="John" value={firstName} onChange={(e) => { setFirstName(e.target.value); setError(''); }} required 
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-sm" />
                            </div>
                            <div className="flex-1">
                                <label className="block text-xs font-bold text-gray-600 uppercase tracking-wide mb-2" htmlFor="lastName">Last Name</label>
                                <input id="lastName" type="text" placeholder="Doe" value={lastName} onChange={(e) => { setLastName(e.target.value); setError(''); }} required 
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-sm" />
                            </div>
                        </div>
                        
                        <div>
                            <label className="block text-xs font-bold text-gray-600 uppercase tracking-wide mb-2" htmlFor="email">Email Address</label>
                            <input id="email" type="email" placeholder="name@company.com" value={email} onChange={(e) => { setEmail(e.target.value); setError(''); }} required 
                                className={`w-full px-4 py-3 bg-gray-50 border rounded-xl focus:bg-white focus:ring-2 outline-none transition-all text-sm ${email && !validateEmail(email) ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20' : 'border-gray-200 focus:border-blue-500 focus:ring-blue-500/20'}`} />
                        </div>
                        
                        <div>
                            <label className="block text-xs font-bold text-gray-600 uppercase tracking-wide mb-2" htmlFor="password">Password</label>
                            <div className="relative">
                                <input id="password" type={showPassword ? "text" : "password"} placeholder="Min. 6 characters" value={password} onChange={(e) => { setPassword(e.target.value); setError(''); }} required 
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-sm pr-12" />
                                <button type="button" className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600" onClick={() => setShowPassword(!showPassword)}>
                                    {showPassword ? '🙈' : '👁️'}
                                </button>
                            </div>
                            
                            {password.length > 0 && (
                                <div className="mt-2">
                                    <div className="flex gap-1 h-1.5 mb-1.5">
                                        <div className={`flex-1 rounded-full transition-colors ${strength >= 1 ? 'bg-red-500' : 'bg-gray-200'}`}></div>
                                        <div className={`flex-1 rounded-full transition-colors ${strength >= 2 ? 'bg-amber-500' : 'bg-gray-200'}`}></div>
                                        <div className={`flex-1 rounded-full transition-colors ${strength >= 3 ? 'bg-lime-500' : 'bg-gray-200'}`}></div>
                                        <div className={`flex-1 rounded-full transition-colors ${strength >= 4 ? 'bg-emerald-500' : 'bg-gray-200'}`}></div>
                                    </div>
                                    <div className="text-[10px] font-bold uppercase tracking-wider text-right">
                                        {strength === 1 && <span className="text-red-500">Weak</span>}
                                        {strength === 2 && <span className="text-amber-500">Fair</span>}
                                        {strength === 3 && <span className="text-lime-500">Good</span>}
                                        {strength === 4 && <span className="text-emerald-500">Strong</span>}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-600 uppercase tracking-wide mb-2" htmlFor="confirmPassword">Confirm Password</label>
                            <div className="relative">
                                <input id="confirmPassword" type={showConfirmPassword ? "text" : "password"} placeholder="Repeat your password" value={confirmPassword} onChange={(e) => { setConfirmPassword(e.target.value); setError(''); }} required 
                                    className={`w-full px-4 py-3 bg-gray-50 border rounded-xl focus:bg-white focus:ring-2 outline-none transition-all text-sm pr-12 ${confirmPassword && password !== confirmPassword ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20' : 'border-gray-200 focus:border-blue-500 focus:ring-blue-500/20'}`} />
                                <button type="button" className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                                    {showConfirmPassword ? '🙈' : '👁️'}
                                </button>
                            </div>
                            {confirmPassword && password !== confirmPassword && (
                                <span className="text-xs text-red-500 mt-1 block font-medium">Passwords do not match</span>
                            )}
                        </div>

                        <div className="flex items-start gap-3 mt-4">
                            <input type="checkbox" id="terms" checked={agreed} onChange={(e) => { setAgreed(e.target.checked); setError(''); }} 
                                className="mt-1 w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer" />
                            <label className="text-sm text-gray-600 cursor-pointer" htmlFor="terms">
                                I agree to the <a href="/terms" className="text-blue-600 hover:underline" onClick={(e) => e.preventDefault()}>Terms & Conditions</a>
                            </label>
                        </div>
                        
                        <button type="submit" 
                            className={`w-full py-3.5 px-4 rounded-xl font-semibold text-white transition-all flex justify-center items-center ${(!isFormValid || isLoading || isSuccess) ? 'bg-gray-400 cursor-not-allowed' : 'bg-gray-900 hover:bg-gray-800 hover:-translate-y-0.5 shadow-md hover:shadow-lg'}`} 
                            disabled={isLoading || isSuccess || !isFormValid}>
                            {isLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : isSuccess ? "Creating account..." : "Create account"}
                        </button>
                    </form>

                    <div className="flex items-center my-6">
                        <div className="flex-1 h-px bg-gray-200"></div>
                        <span className="px-4 text-xs font-semibold text-gray-400 uppercase tracking-wide">Or register with</span>
                        <div className="flex-1 h-px bg-gray-200"></div>
                    </div>

                    <div className="flex gap-3">
                        <button type="button" className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-white border border-gray-200 rounded-xl font-medium text-gray-700 hover:bg-gray-50 hover:shadow-sm transition-all text-sm" onClick={() => handleGoogleAuth()}>
                            <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="w-5 h-5" />
                            Google
                        </button>
                        
                        <button type="button" className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-white border border-gray-200 rounded-xl font-medium text-gray-700 hover:bg-gray-50 hover:shadow-sm transition-all text-sm" onClick={() => alert("GitHub Login coming soon!")}>
                            <img src="https://www.svgrepo.com/show/512317/github-142.svg" alt="GitHub" className="w-5 h-5" />
                            GitHub
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;