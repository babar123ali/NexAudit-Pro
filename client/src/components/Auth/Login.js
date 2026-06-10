import React, { useState } from 'react';
import axios from 'axios';
import { useGoogleLogin } from '@react-oauth/google';
// import './Login.css'; // 🌟 VIP: CSS import commented out!

const Login = ({ setToken, setShowRegister }) => {
    // 🌟 API URL is safely defined once at the top
    const API_URL = import.meta.env?.VITE_API_URL || process.env?.REACT_APP_API_URL || 'http://localhost:5000';

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [rememberMe, setRememberMe] = useState(false);
    const [error, setError] = useState('');
    const [isSuccess, setIsSuccess] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const validateEmail = (email) => {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    };

    const isFormValid = validateEmail(email) && password.length >= 6;

    // ==========================================
    // 🌟 GOOGLE LOGIN LOGIC
    // ==========================================
    const handleGoogleLogin = useGoogleLogin({
        onSuccess: async (tokenResponse) => {
            setIsLoading(true);
            setError('');
            
            try {
                // Properly formatted axios call using API_URL
                const res = await axios.post(`${API_URL}/api/auth/google`, {
                    access_token: tokenResponse.access_token
                });
                
                if (rememberMe) {
                    localStorage.setItem('token', res.data.authToken);
                    localStorage.setItem('user', JSON.stringify(res.data.user));
                } else {
                    sessionStorage.setItem('token', res.data.authToken);
                    sessionStorage.setItem('user', JSON.stringify(res.data.user));
                }
                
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
    // NORMAL EMAIL/PASSWORD LOGIN LOGIC
    // ==========================================
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!isFormValid) {
            setError("Please enter a valid email and a 6+ character password.");
            return;
        }

        setIsLoading(true);
        setError('');
        
        try {
            // Properly formatted axios call using API_URL and login endpoint
            const res = await axios.post(`${API_URL}/api/auth/login`, { email, password });
            
            if (rememberMe) {
                localStorage.setItem('token', res.data.authToken);
                localStorage.setItem('user', JSON.stringify(res.data.user));
            } else {
                sessionStorage.setItem('token', res.data.authToken);
                sessionStorage.setItem('user', JSON.stringify(res.data.user));
            }
            
            setIsSuccess(true);
            setTimeout(() => {
                setToken(res.data.authToken);
                setIsLoading(false);
            }, 1200);
            
        } catch (err) {
            const backendError = err.response?.data?.error || "Connection failed. Please try again.";
            setError(backendError);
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
                    <h1 className="text-4xl xl:text-5xl font-extrabold tracking-tight mb-6 leading-tight">Analyze. Optimize.<br/>Scale.</h1>
                    <p className="text-lg text-gray-400 mb-10 leading-relaxed">
                        The ultimate website performance intelligence platform for modern developers and marketers.
                    </p>
                    
                    {/* Glass Mockup Illustration */}
                    <div className="mt-8 p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md shadow-2xl">
                        <div className="flex items-center gap-2 mb-6 border-b border-white/10 pb-4">
                            <div className="w-3 h-3 rounded-full bg-red-400"></div>
                            <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                            <div className="w-3 h-3 rounded-full bg-green-400"></div>
                        </div>
                        <div className="space-y-4">
                            <div className="w-3/4 h-3 rounded-full bg-white/20 animate-pulse"></div>
                            <div className="w-1/2 h-3 rounded-full bg-white/10 animate-pulse delay-75"></div>
                            <div className="flex items-end gap-3 h-24 mt-6">
                                <div className="w-1/4 h-full bg-blue-500/50 rounded-t-md"></div>
                                <div className="w-1/4 h-3/4 bg-purple-500/50 rounded-t-md"></div>
                                <div className="w-1/4 h-1/2 bg-emerald-500/50 rounded-t-md"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* RIGHT SIDE: Login Form */}
            <div className="flex-1 flex items-center justify-center p-6 sm:p-12 relative">
                <div className="w-full max-w-md bg-white p-8 sm:p-10 rounded-3xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-gray-100 animate-[fadeIn_0.5s_ease-out]">
                    
                    <div className="mb-8 text-center lg:text-left">
                        <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight mb-2">Welcome back</h2>
                        <p className="text-sm text-gray-500">
                            Enter your details to access your workspace.
                        </p>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl text-sm font-medium text-red-600 flex items-start gap-3 animate-[fadeIn_0.3s_ease]">
                            <span>⚠️</span> {error}
                        </div>
                    )}

                    {isSuccess && (
                        <div className="mb-6 p-4 bg-green-50 border border-green-100 rounded-xl text-sm font-medium text-green-700 flex items-start gap-3 animate-[fadeIn_0.3s_ease]">
                            <span>✅</span> Login successful! Redirecting...
                        </div>
                    )}
                    
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="block text-xs font-bold text-gray-600 uppercase tracking-wide mb-2" htmlFor="email">Email Address</label>
                            <input 
                                id="email"
                                type="email" 
                                placeholder="name@company.com"
                                value={email} 
                                onChange={(e) => { setEmail(e.target.value); setError(''); }} 
                                required 
                                className={`w-full px-4 py-3 bg-gray-50 border rounded-xl focus:bg-white focus:ring-2 outline-none transition-all text-sm ${email && !validateEmail(email) ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20' : 'border-gray-200 focus:border-blue-500 focus:ring-blue-500/20'}`}
                            />
                        </div>
                        
                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <label className="block text-xs font-bold text-gray-600 uppercase tracking-wide" htmlFor="password">Password</label>
                                <button type="button" className="text-xs font-semibold text-blue-600 hover:text-blue-800 transition-colors" onClick={() => alert("Forgot Password feature coming soon!")}>
                                    Forgot password?
                                </button>
                            </div>
                            
                            <div className="relative">
                                <input 
                                    id="password"
                                    type={showPassword ? "text" : "password"} 
                                    placeholder="••••••••"
                                    value={password} 
                                    onChange={(e) => { setPassword(e.target.value); setError(''); }} 
                                    required 
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-sm pr-12"
                                />
                                <button 
                                    type="button" 
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? '🙈' : '👁️'}
                                </button>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 mt-4">
                            <input 
                                type="checkbox" 
                                id="rememberMe"
                                checked={rememberMe}
                                onChange={(e) => setRememberMe(e.target.checked)}
                                className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
                            />
                            <label className="text-sm text-gray-600 cursor-pointer" htmlFor="rememberMe">
                                Remember me for 30 days
                            </label>
                        </div>
                        
                        <button 
                            type="submit" 
                            className={`w-full py-3.5 px-4 rounded-xl font-semibold text-white transition-all flex justify-center items-center mt-2 ${(!isFormValid || isLoading || isSuccess) ? 'bg-gray-400 cursor-not-allowed' : 'bg-gray-900 hover:bg-gray-800 hover:-translate-y-0.5 shadow-md hover:shadow-lg'}`} 
                            disabled={isLoading || isSuccess}
                        >
                            {isLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : 
                             isSuccess ? "Redirecting..." : "Sign In"}
                        </button>
                    </form>

                    <div className="flex items-center my-6">
                        <div className="flex-1 h-px bg-gray-200"></div>
                        <span className="px-4 text-xs font-semibold text-gray-400 uppercase tracking-wide">Or continue with</span>
                        <div className="flex-1 h-px bg-gray-200"></div>
                    </div>

                    <div className="flex gap-3">
                        <button type="button" className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-white border border-gray-200 rounded-xl font-medium text-gray-700 hover:bg-gray-50 hover:shadow-sm transition-all text-sm" onClick={() => handleGoogleLogin()}>
                            <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="w-5 h-5" />
                            Google
                        </button>
                        <button type="button" className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-white border border-gray-200 rounded-xl font-medium text-gray-700 hover:bg-gray-50 hover:shadow-sm transition-all text-sm" onClick={() => alert("GitHub Login coming soon!")}>
                            <img src="https://www.svgrepo.com/show/512317/github-142.svg" alt="GitHub" className="w-5 h-5" />
                            GitHub
                        </button>
                    </div>

                    <div className="mt-8 text-center">
                        <p className="text-sm text-gray-600">
                            Don't have an account? <button type="button" className="text-blue-600 font-semibold hover:underline ml-1" onClick={() => setShowRegister(true)}>Create one</button>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;