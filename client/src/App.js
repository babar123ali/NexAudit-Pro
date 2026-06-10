import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  FiZap, FiCircle, FiSearch, FiBarChart2, FiChevronDown, FiChevronUp, 
  FiCheckCircle, FiSmartphone, FiMonitor, FiAlertTriangle, FiXCircle,
  FiUser, FiStar, FiSettings, FiTrash2, FiActivity, FiLogOut,
  FiUsers, FiServer // 🌟 Added Icons for Admin Panel
} from 'react-icons/fi';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';

// 🌟 API URL defined globally for all components in this file
const API_URL = import.meta.env?.VITE_API_URL || process.env?.REACT_APP_API_URL || 'http://localhost:5000';

function App() {
  const [url, setUrl] = useState(() => sessionStorage.getItem('lastUrl') || '');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(() => {
    const savedResult = sessionStorage.getItem('lastResult');
    return savedResult ? JSON.parse(savedResult) : null;
  });
  const [history, setHistory] = useState([]);
  
  const [activeTab, setActiveTab] = useState(() => sessionStorage.getItem('lastTab') || 'mobile'); 
  const [showWaterfall, setShowWaterfall] = useState(false);
  
  const [currentView, setCurrentView] = useState('home'); 

  const [token, setToken] = useState(localStorage.getItem('token') || sessionStorage.getItem('token'));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')) || JSON.parse(sessionStorage.getItem('user')));
  const [showRegister, setShowRegister] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => { if (token) fetchHistory(); }, [token]);

  const fetchHistory = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/history`, {
        headers: { 'auth-token': token }
      });
      setHistory(res.data);
    } catch (err) { 
      if (err.response && err.response.status === 401) handleLogout();
    }
  };

  const handleAudit = async () => {
    if (!url) return alert("Please enter a URL");
    setLoading(true);
    setResult(null);
    setShowWaterfall(false);
    setActiveTab('mobile'); 
    sessionStorage.setItem('lastTab', 'mobile'); 
    
    try {
      const res = await axios.post(`${API_URL}/api/audit`, 
        { url, strategy: 'both' }, 
        { headers: { 'auth-token': token } }
      );
      
      const auditData = res.data.data;
      setResult(auditData);
      
      sessionStorage.setItem('lastResult', JSON.stringify(auditData));
      sessionStorage.setItem('lastUrl', url);
      
      fetchHistory(); 
    } catch (error) { 
      alert("Audit Failed! Check URL or Server."); 
      if (error.response && error.response.status === 401) handleLogout();
    }
    setLoading(false);
  };

  const handleDeleteAudit = async (id) => {
    if (!window.confirm("Are you sure you want to delete this audit report?")) return;
    
    try {
      await axios.delete(`${API_URL}/api/history/${id}`, {
        headers: { 'auth-token': token }
      });
      setHistory(history.filter(item => item._id !== id));
    } catch (error) {
      console.error("Delete failed:", error);
      alert("Failed to delete the audit report.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    sessionStorage.clear(); 
    setToken(null);
    setUser(null);
    setResult(null);
    setMenuOpen(false);
    setCurrentView('home'); 
  };

  if (!token) {
    return (
      <div className="min-h-screen bg-gray-50">
        {showRegister ? <Register setToken={setToken} setShowRegister={setShowRegister} /> : <Login setToken={setToken} setShowRegister={setShowRegister} />}
      </div>
    );
  }

  const activeData = result ? (activeTab === 'mobile' ? (result.mobile || result) : (result.desktop || result)) : null;

  return (
    <div className="min-h-screen font-sans text-gray-800 bg-gray-50">
      <nav className="sticky top-0 z-[1000] flex items-center justify-between h-16 px-8 bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm">
        <div 
          className="flex items-center text-lg font-bold tracking-tight text-gray-900 cursor-pointer"
          onClick={() => setCurrentView('home')} 
        >
          <FiZap className="mr-2 text-blue-600" /> NexAudit Platform
        </div>
        <div className="relative">
          <div className="flex items-center gap-2 px-3 py-2 transition-colors rounded-md cursor-pointer hover:bg-black/5" onClick={() => setMenuOpen(!menuOpen)}>
            <div className="flex items-center justify-center w-8 h-8 text-sm font-bold text-white rounded-full shadow-[0_0_0_2px_rgba(0,102,255,0.3)] bg-gradient-to-r from-blue-600 to-indigo-600">
              {user ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <span className="flex items-center text-sm font-medium text-gray-700">
              Hey, {user ? user.name.split(' ')[0] : 'User'}! 
              {menuOpen ? <FiChevronUp className="ml-1" size={16} /> : <FiChevronDown className="ml-1" size={16} />}
            </span>
          </div>
          {menuOpen && (
            <div className="absolute right-0 overflow-hidden text-left bg-white/95 backdrop-blur-xl border border-gray-200 shadow-xl w-[260px] top-[55px] rounded-xl z-[1001]">
              <div className="p-5 border-b border-gray-200 bg-gray-50">
                <strong className="block text-sm text-gray-900">{user?.name}</strong>
                <p className="m-0 text-xs text-gray-500">{user?.email}</p>
              </div>
              <ul className="py-2">
                <li onClick={() => { setCurrentView('profile'); setMenuOpen(false); }} className="flex items-center gap-2 px-5 py-3 text-sm font-medium text-gray-700 transition-colors cursor-pointer hover:bg-gray-50 hover:text-blue-600">
                  <FiUser size={16}/> User Dashboard
                </li>
                
                {/* 🌟 NEW ADMIN MENU ITEM */}
                {user?.role === 'admin' && (
                  <li onClick={() => { setCurrentView('admin'); setMenuOpen(false); }} className="flex items-center gap-2 px-5 py-3 text-sm font-medium text-purple-700 transition-colors cursor-pointer hover:bg-purple-50">
                    <FiActivity size={16}/> System Admin Panel
                  </li>
                )}

                <li onClick={handleLogout} className="flex items-center gap-2 px-5 py-3 text-sm font-medium text-red-600 transition-colors border-t border-gray-200 cursor-pointer hover:bg-red-50">
                  <FiLogOut size={16}/> Log Out
                </li>
              </ul>
            </div>
          )}
        </div>
      </nav>

      {/* 🌟 UPDATED CONDITIONAL RENDERING */}
      {currentView === 'profile' ? (
        <UserProfile 
          user={user} 
          history={history} 
          onDelete={handleDeleteAudit} 
          token={token}
        />
      ) : currentView === 'admin' && user?.role === 'admin' ? (
        <AdminDashboard token={token} />
      ) : (
        <>
          <div className="relative px-6 py-16 overflow-hidden border-b border-gray-200 bg-gray-50">
            <div className="absolute top-[-50%] left-1/2 transform -translate-x-1/2 w-[800px] h-[800px] bg-[radial-gradient(circle,rgba(0,102,255,0.08)_0%,transparent_70%)] pointer-events-none z-0"></div>
            <div className="relative z-10 max-w-4xl mx-auto text-center">
              <div className="inline-flex items-center gap-1 px-4 py-1 mb-4 text-xs font-bold tracking-wide text-blue-800 bg-blue-100 border border-blue-200 rounded-full">
                <FiZap className="mr-1" /> NexAudit Pro 2.0
              </div>
              <h1 className="mb-3 text-4xl font-extrabold leading-tight tracking-tight text-gray-900 md:text-5xl lg:text-[2.5rem]">
                Website Performance <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">Intelligence</span>
              </h1>
              <p className="max-w-[550px] mx-auto mb-10 text-base leading-relaxed text-gray-500">
                Instant insights on speed, SEO, and user experience.
              </p>

              <div className={`flex max-w-[650px] mx-auto p-[5px] bg-white border border-gray-200 rounded-lg shadow-md transition-all focus-within:ring-[3px] focus-within:ring-blue-500/15 focus-within:border-blue-600 focus-within:-translate-y-px flex-col md:flex-row ${loading ? 'opacity-70' : ''}`}>
                <div className="flex items-center flex-1 px-4 py-2 md:py-0">
                  <FiSearch className="text-xl text-gray-400 mr-2" />
                  <input type="url" placeholder="https://your-website.com" className="w-full py-2 text-base text-gray-800 bg-transparent outline-none" value={url} onChange={(e) => setUrl(e.target.value)} disabled={loading} onKeyDown={(e) => e.key === 'Enter' && handleAudit()} />
                </div>
                <button className="flex items-center justify-center min-w-[140px] px-6 py-2 md:py-0 text-sm font-semibold text-white transition-colors bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-slate-400 disabled:cursor-not-allowed w-full md:w-auto mt-2 md:mt-0" onClick={handleAudit} disabled={loading || !url}>
                  {loading ? <div className="w-[18px] h-[18px] border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : "Analyze Now"}
                </button>
              </div>
            </div>
          </div>

          {result && activeData && (
            <div className="max-w-[1100px] mx-auto -mt-5 bg-white rounded-lg shadow-md border border-gray-200 relative z-10 overflow-hidden mb-12">
              <div className="flex justify-center bg-gray-50 border-b border-gray-200">
                <button onClick={() => { setActiveTab('mobile'); sessionStorage.setItem('lastTab', 'mobile'); setShowWaterfall(false); }} className={`flex items-center gap-2 px-8 py-4 text-sm font-semibold border-b-[3px] transition-colors duration-200 ${activeTab === 'mobile' ? 'border-blue-600 text-blue-600 bg-white' : 'border-transparent text-gray-500 hover:text-gray-800 hover:bg-gray-100/50'}`}>
                  <FiSmartphone size={18} /> Mobile
                </button>
                <button onClick={() => { setActiveTab('desktop'); sessionStorage.setItem('lastTab', 'desktop'); setShowWaterfall(false); }} className={`flex items-center gap-2 px-8 py-4 text-sm font-semibold border-b-[3px] transition-colors duration-200 ${activeTab === 'desktop' ? 'border-blue-600 text-blue-600 bg-white' : 'border-transparent text-gray-500 hover:text-gray-800 hover:bg-gray-100/50'}`}>
                  <FiMonitor size={18} /> Desktop
                </button>
              </div>
              <div className="p-6 md:p-8">
                <DashboardContent data={activeData} showWaterfall={showWaterfall} setShowWaterfall={setShowWaterfall} isMobileTab={activeTab === 'mobile'} />
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// 🌟 NEW: ADMIN DASHBOARD COMPONENT
const AdminDashboard = ({ token }) => {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({ totalUsers: 0, totalAudits: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminData();
  }, [token]);

  const fetchAdminData = async () => {
    try {
      const [usersRes, statsRes] = await Promise.all([
        axios.get(`${API_URL}/api/admin/users`, { headers: { 'auth-token': token } }),
        axios.get(`${API_URL}/api/admin/stats`, { headers: { 'auth-token': token } })
      ]);
      setUsers(usersRes.data);
      setStats(statsRes.data);
      setLoading(false);
    } catch (err) {
      console.error("Admin fetch failed", err);
      alert("Failed to load admin data. Are you an admin?");
    }
  };

  const handleDeleteUser = async (id, name) => {
    if (!window.confirm(`CRITICAL: Are you sure you want to permanently delete the user "${name}" and all their data?`)) return;
    
    try {
      await axios.delete(`${API_URL}/api/admin/users/${id}`, {
        headers: { 'auth-token': token }
      });
      setUsers(users.filter(u => u._id !== id));
      setStats(prev => ({ ...prev, totalUsers: prev.totalUsers - 1 }));
    } catch (err) {
      alert("Failed to delete user.");
    }
  };

  if (loading) return <div className="p-10 text-center text-gray-500">Loading Administrator Data...</div>;

  return (
    <div className="max-w-[1100px] mx-auto my-10 px-4 animate-[fadeIn_0.4s_ease-out]">
      <div className="mb-8 border-b border-gray-200 pb-5">
        <div className="inline-flex items-center gap-1 px-3 py-1 mb-3 text-xs font-bold tracking-wide text-purple-800 bg-purple-100 border border-purple-200 rounded-full">
          <FiServer className="mr-1" /> SuperUser Access
        </div>
        <h1 className="text-3xl font-extrabold text-gray-900">System Administration</h1>
        <p className="text-gray-500 mt-1">Manage platform users and monitor system health.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <div className="bg-white border border-gray-200 p-6 rounded-lg shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Total Platform Users</p>
            <div className="text-4xl font-black text-gray-900">{stats.totalUsers}</div>
          </div>
          <div className="p-4 bg-blue-50 text-blue-600 rounded-full"><FiUsers size={28} /></div>
        </div>
        <div className="bg-white border border-gray-200 p-6 rounded-lg shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Total Audits Run</p>
            <div className="text-4xl font-black text-purple-600">{stats.totalAudits}</div>
          </div>
          <div className="p-4 bg-purple-50 text-purple-600 rounded-full"><FiActivity size={28} /></div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-200 bg-gray-50">
          <h3 className="font-bold text-gray-900">User Directory</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr>
                <th className="px-5 py-3 text-[0.7rem] font-bold text-gray-500 uppercase bg-white border-b border-gray-200">Name</th>
                <th className="px-5 py-3 text-[0.7rem] font-bold text-gray-500 uppercase bg-white border-b border-gray-200">Email</th>
                <th className="px-5 py-3 text-[0.7rem] font-bold text-gray-500 uppercase bg-white border-b border-gray-200 text-center">Role</th>
                <th className="px-5 py-3 text-[0.7rem] font-bold text-gray-500 uppercase bg-white border-b border-gray-200 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-4 text-sm font-medium text-gray-800 border-b border-gray-100">{u.name}</td>
                  <td className="px-5 py-4 text-sm text-gray-600 border-b border-gray-100">{u.email}</td>
                  <td className="px-5 py-4 border-b border-gray-100 text-center">
                    <span className={`px-2 py-1 text-xs font-bold rounded-md ${u.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'}`}>
                      {u.role.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-5 py-4 border-b border-gray-100 text-right">
                    {u.role !== 'admin' && (
                      <button 
                        onClick={() => handleDeleteUser(u._id, u.name)} 
                        className="px-3 py-1.5 text-xs font-semibold text-red-600 bg-red-50 border border-red-100 rounded-md hover:bg-red-600 hover:text-white transition-colors"
                      >
                        Remove User
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// ---------- THE USER PROFILE COMPONENT ----------
const UserProfile = ({ user, history, onDelete, token }) => {
  const [activeTab, setActiveTab] = useState('overview');

  // Watchlist State
  const [watchlist, setWatchlist] = useState([]);
  const [domainInput, setDomainInput] = useState('');

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8; 

  useEffect(() => {
    const fetchWatchlist = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/watchlist`, { headers: { 'auth-token': token }});
        setWatchlist(res.data);
      } catch (err) { console.error("Failed to load watchlist", err); }
    };
    if (token) fetchWatchlist();
  }, [token]);

  const handleAddDomain = async (e) => {
    e.preventDefault();
    if (!domainInput) return;
    try {
      const res = await axios.post(`${API_URL}/api/watchlist`, { url: domainInput }, { headers: { 'auth-token': token } });
      setWatchlist([res.data, ...watchlist]); 
      setDomainInput(''); 
    } catch (err) { alert("Failed to add domain to watchlist."); }
  };

  const handleDeleteDomain = async (id) => {
    if (!window.confirm("Remove this domain from your watchlist?")) return;
    try {
      await axios.delete(`${API_URL}/api/watchlist/${id}`, { headers: { 'auth-token': token } });
      setWatchlist(watchlist.filter(item => item._id !== id)); 
    } catch (err) { alert("Failed to remove domain."); }
  };

  const totalAudits = history.length;
  const avgMobile = totalAudits > 0 ? Math.round(history.reduce((acc, curr) => acc + (curr.mobileScore || curr.score || 0), 0) / totalAudits) : 0;
  const avgDesktop = totalAudits > 0 ? Math.round(history.reduce((acc, curr) => acc + (curr.desktopScore || curr.score || 0), 0) / totalAudits) : 0;
  const highestScore = totalAudits > 0 ? Math.max(...history.map(h => Math.max(h.mobileScore || h.score || 0, h.desktopScore || 0))) : 0;

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = history.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(history.length / itemsPerPage);

  return (
    <div className="max-w-[1100px] mx-auto my-10 px-4 animate-[fadeIn_0.4s_ease-out]">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900">Welcome back, {user?.name.split(' ')[0]}</h1>
        <p className="text-gray-500 mt-1">Manage your reports, saved domains, and account settings.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-8 items-start">
        <div className="w-full md:w-[240px] shrink-0 bg-white border border-gray-200 rounded-lg p-2 shadow-sm">
          <button onClick={() => setActiveTab('overview')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-md text-sm font-medium transition-colors ${activeTab === 'overview' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}>
            <FiActivity size={18} /> Overview
          </button>
          <button onClick={() => {setActiveTab('history'); setCurrentPage(1);}} className={`w-full flex items-center gap-3 px-4 py-3 rounded-md text-sm font-medium transition-colors ${activeTab === 'history' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}>
            <FiBarChart2 size={18} /> Audit History
          </button>
          <button onClick={() => setActiveTab('watchlist')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-md text-sm font-medium transition-colors ${activeTab === 'watchlist' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}>
            <FiStar size={18} /> Watchlist Domains
          </button>
          <button onClick={() => setActiveTab('settings')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-md text-sm font-medium transition-colors ${activeTab === 'settings' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}>
            <FiSettings size={18} /> Account Settings
          </button>
        </div>

        <div className="flex-1 w-full">
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-gray-200 p-5 rounded-lg shadow-sm">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Total Audits</p>
                <div className="text-3xl font-black text-gray-900">{totalAudits}</div>
              </div>
              <div className="bg-white border border-gray-200 p-5 rounded-lg shadow-sm">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Avg Mobile</p>
                <div className="text-3xl font-black text-blue-600">{avgMobile}</div>
              </div>
              <div className="bg-white border border-gray-200 p-5 rounded-lg shadow-sm">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Avg Desktop</p>
                <div className="text-3xl font-black text-indigo-600">{avgDesktop}</div>
              </div>
              <div className="bg-white border border-gray-200 p-5 rounded-lg shadow-sm">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Highest Score</p>
                <div className="text-3xl font-black text-emerald-600">{highestScore}</div>
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden flex flex-col">
              <div className="px-5 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                <h3 className="font-bold text-gray-900">Complete Audit History</h3>
                <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded-md">{history.length} Total</span>
              </div>
              
              {history.length === 0 ? (
                <div className="p-8 text-center text-gray-500">No audits found. Run a test first!</div>
              ) : (
                <>
                  <div className="overflow-x-auto min-h-[400px]">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr>
                          <th className="px-5 py-3 text-[0.7rem] font-bold text-gray-500 uppercase bg-white border-b border-gray-200">Date</th>
                          <th className="px-5 py-3 text-[0.7rem] font-bold text-gray-500 uppercase bg-white border-b border-gray-200">Target URL</th>
                          <th className="px-5 py-3 text-[0.7rem] font-bold text-gray-500 uppercase bg-white border-b border-gray-200 text-center">Mobile</th>
                          <th className="px-5 py-3 text-[0.7rem] font-bold text-gray-500 uppercase bg-white border-b border-gray-200 text-center">Desktop</th>
                          <th className="px-5 py-3 text-[0.7rem] font-bold text-gray-500 uppercase bg-white border-b border-gray-200 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {currentItems.map((item) => (
                          <tr key={item._id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-5 py-3 text-sm text-gray-600 border-b border-gray-100 whitespace-nowrap">{new Date(item.date).toLocaleDateString()}</td>
                            <td className="px-5 py-3 text-sm font-medium text-blue-600 border-b border-gray-100 truncate max-w-[180px]">{item.url}</td>
                            
                            <td className="px-5 py-3 border-b border-gray-100 text-center">
                              <span className={`px-2 py-1 text-xs font-bold rounded-md ${item.mobileScore >= 80 || item.score >= 80 ? 'bg-emerald-100 text-emerald-700' : item.mobileScore >= 50 || item.score >= 50 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'}`}>
                                {Math.round(item.mobileScore || item.score)}
                              </span>
                            </td>

                            <td className="px-5 py-3 border-b border-gray-100 text-center">
                              {item.desktopScore ? (
                                <span className={`px-2 py-1 text-xs font-bold rounded-md ${item.desktopScore >= 80 ? 'bg-emerald-100 text-emerald-700' : item.desktopScore >= 50 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'}`}>
                                  {Math.round(item.desktopScore)}
                                </span>
                              ) : (
                                <span className="text-gray-400 text-xs">-</span>
                              )}
                            </td>

                            <td className="px-5 py-3 border-b border-gray-100 text-right">
                              <button onClick={() => onDelete(item._id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors" title="Delete record">
                                <FiTrash2 size={16} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {totalPages > 1 && (
                    <div className="flex items-center justify-between px-5 py-3 border-t border-gray-200 bg-white">
                      <button 
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        className="px-3 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
                      >
                        Previous
                      </button>
                      <span className="text-xs font-medium text-gray-500">
                        Page <span className="font-bold text-gray-900">{currentPage}</span> of {totalPages}
                      </span>
                      <button 
                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        className="px-3 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
                      >
                        Next
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {activeTab === 'watchlist' && (
            <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6">
              <h3 className="font-bold text-gray-900 mb-2">Monitored Domains</h3>
              <p className="text-sm text-gray-500 mb-6">Save your permanent client or personal sites here for 1-click re-testing.</p>
              
              <form onSubmit={handleAddDomain} className="flex gap-2 mb-6">
                <input 
                  type="url" 
                  required
                  value={domainInput}
                  onChange={(e) => setDomainInput(e.target.value)}
                  placeholder="https://my-client.com" 
                  className="flex-1 border border-gray-300 rounded-md px-4 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" 
                />
                <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-semibold hover:bg-blue-700 transition-colors shadow-sm">
                  Add Domain
                </button>
              </form>

              {watchlist.length === 0 ? (
                <div className="p-4 border border-dashed border-gray-300 rounded-md bg-gray-50 text-center text-sm text-gray-500">
                  You haven't added any domains to your watchlist yet.
                </div>
              ) : (
                <div className="flex flex-col border border-gray-200 rounded-md overflow-hidden bg-white">
                  {watchlist.map((item) => (
                    <div key={item._id} className="flex items-center justify-between p-4 border-b border-gray-200 last:border-0 hover:bg-gray-50 transition-colors">
                      <div className="flex items-center gap-3">
                        <FiStar className="text-amber-500 fill-amber-500 shrink-0" size={16} />
                        <a href={item.url} target="_blank" rel="noreferrer" className="text-sm font-medium text-blue-600 hover:underline break-all">
                          {item.url}
                        </a>
                      </div>
                      <div className="flex items-center gap-4 shrink-0 pl-4">
                        <span className="text-xs font-medium text-gray-400 hidden sm:block">
                          Added {new Date(item.dateAdded).toLocaleDateString()}
                        </span>
                        <button onClick={() => handleDeleteDomain(item._id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors" title="Remove domain">
                          <FiTrash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6">
              <h3 className="font-bold text-gray-900 mb-6">Account Settings</h3>
              <form className="max-w-md flex flex-col gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1 uppercase tracking-wide">Full Name</label>
                  <input type="text" defaultValue={user?.name} className="w-full border border-gray-300 rounded-md px-4 py-2 text-sm outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1 uppercase tracking-wide">Email Address</label>
                  <input type="email" defaultValue={user?.email} className="w-full border border-gray-300 rounded-md px-4 py-2 text-sm outline-none focus:border-blue-500 bg-gray-50 cursor-not-allowed" disabled />
                </div>
                <div className="pt-4">
                  <button type="button" className="bg-gray-900 text-white px-6 py-2 rounded-md text-sm font-semibold hover:bg-black transition-colors">Save Changes</button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const ScoreRing = ({ label, score }) => {
  let colorClass = 'text-red-500';
  let bgClass = 'bg-red-50';
  if (score >= 90) { colorClass = 'text-[#0f9d58]'; bgClass = 'bg-emerald-50'; }
  else if (score >= 50) { colorClass = 'text-[#f29900]'; bgClass = 'bg-orange-50'; }

  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center gap-3">
      <div className={`relative flex items-center justify-center w-[72px] h-[72px] rounded-full ${bgClass}`}>
        <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 72 72">
          <circle cx="36" cy="36" r={radius} fill="transparent" className="stroke-current opacity-20" strokeWidth="6" />
          <circle cx="36" cy="36" r={radius} fill="transparent" className={`stroke-current ${colorClass} transition-all duration-[1.5s] ease-out`} strokeWidth="6" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset} />
        </svg>
        <span className={`text-xl font-bold tracking-tighter ${colorClass}`}>{score}</span>
      </div>
      <span className="text-[13px] font-medium text-gray-700">{label}</span>
    </div>
  );
};

const DashboardContent = ({ data, showWaterfall, setShowWaterfall, isMobileTab }) => {
  if (!data) return null;

  return (
    <div className="animate-[fadeIn_0.4s_ease-out]">
      <div className="flex items-center justify-end mb-6">
        <button className="px-4 py-1.5 text-xs font-semibold text-gray-800 transition-colors bg-white border border-gray-200 rounded-md hover:bg-gray-50 shadow-sm" onClick={() => setShowWaterfall(!showWaterfall)}>
          {showWaterfall ? 'Back to Summary' : 'View Waterfall'}
        </button>
      </div>

      {!showWaterfall && (
        <>
          {data.scores && (
            <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-16 mb-12 pb-10 border-b border-gray-200/80">
              <ScoreRing label="Performance" score={data.scores.performance} />
              <ScoreRing label="Accessibility" score={data.scores.accessibility} />
              <ScoreRing label="Best Practices" score={data.scores.bestPractices} />
              <ScoreRing label="SEO" score={data.scores.seo} />
            </div>
          )}

          <div className="flex flex-col lg:flex-row gap-8 items-stretch mb-10">
            <div className="flex-1 flex flex-col gap-6">
              <div className="flex flex-col sm:flex-row items-center gap-6 p-6 bg-gray-50 border border-gray-200 rounded-xl">
                <div className="relative flex-none w-[100px] h-[100px]">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                    <circle className="text-gray-200 stroke-current" strokeWidth="7" cx="50" cy="50" r="32" fill="transparent"></circle>
                    <circle className={`stroke-current transition-all duration-[1.5s] ease-out ${data.score > 80 ? 'text-emerald-500' : data.score > 50 ? 'text-amber-500' : 'text-red-500'}`} strokeWidth="7" strokeLinecap="round" cx="50" cy="50" r="32" fill="transparent" style={{ strokeDasharray: 201, strokeDashoffset: `calc(201 - (201 * ${data.score}) / 100)` }}></circle>
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center font-black text-gray-900 text-2xl tracking-tighter">{Math.round(data.score)}</div>
                </div>
                <div className="text-center sm:text-left">
                  <h3 className="text-lg font-bold text-gray-900">Performance Diagnostics</h3>
                  <p className="text-sm text-gray-500 mt-0.5">Values observed are real-time metrics captured directly via Google Lighthouse Engine.</p>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">Metrics Analysis</h4>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <MetricBox label="LCP" value={`${data.lcp} s`} status={data.lcp < 2.5 ? "good" : data.lcp < 4.0 ? "needs-improvement" : "poor"} />
                  <MetricBox label="CLS" value={data.cls} status={data.cls < 0.1 ? "good" : data.cls < 0.25 ? "needs-improvement" : "poor"} />
                  <MetricBox label="TTFB" value={`${data.ttfb} ms`} status={data.ttfb < 200 ? "good" : data.ttfb < 600 ? "needs-improvement" : "poor"} />
                  <MetricBox label="Size" value={`${data.size} MB`} status={data.size < 3 ? "good" : data.size < 5 ? "needs-improvement" : "poor"} />
                  <MetricBox label="Requests" value={data.req} status={data.req < 50 ? "good" : data.req < 100 ? "needs-improvement" : "poor"} />
                </div>
              </div>
            </div>

            {data.screenshot && (
              <div className="flex-none w-full lg:w-[320px] flex flex-col">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3 lg:text-left text-center">Captured Page Preview</h4>
                <div className="flex items-center justify-center flex-1 p-4 bg-gray-50/50 border border-gray-200 rounded-xl">
                  <div className={`w-full bg-white border border-gray-300 shadow-[0_12px_24px_rgba(0,0,0,0.06)] rounded-md overflow-hidden relative transition-all duration-300 max-h-[420px] ${isMobileTab ? 'max-w-[200px]' : 'max-w-[100%]'}`}>
                    <div className="flex items-center gap-1.5 px-3 py-2 bg-gray-100 border-b border-gray-200">
                      <div className="w-2 h-2 rounded-full bg-red-400/70"></div>
                      <div className="w-2 h-2 rounded-full bg-yellow-400/70"></div>
                      <div className="w-2 h-2 rounded-full bg-green-400/70"></div>
                    </div>
                    <div className="overflow-y-auto overflow-x-hidden w-full bg-slate-50" style={{ maxHeight: '380px' }}>
                      <img src={data.screenshot} alt="Captured Snapshot" className="w-full h-auto object-top block" loading="lazy" />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {data.thumbnails && data.thumbnails.length > 0 && (
            <div className="mt-8 border-t border-gray-200 pt-6 animate-[fadeIn_0.6s_ease-out]">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-4">Visual Loading Progression (Filmstrip)</h4>
              <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent">
                {data.thumbnails.map((thumb, index) => (
                  <div key={index} className="flex-none w-[96px] flex flex-col items-center gap-2">
                    <div className="w-full bg-white border border-gray-200 shadow-sm rounded p-0.5 hover:shadow-md transition-shadow duration-200">
                      <div className="w-full overflow-hidden bg-gray-50 rounded-[2px] border border-gray-100">
                        <img src={thumb.image} alt={`Frame ${thumb.timing}`} className="w-full h-auto object-top block" loading="lazy"/>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-gray-500 font-mono bg-gray-100/80 px-2 py-0.5 rounded border border-gray-200/40">{thumb.timing}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {data.insights && <InsightsSection diagnostics={data.insights} />}
          {data.diagnostics && <DiagnosticsSection diagnostics={data.diagnostics} />}
          {data.passed && <PassedAuditsSection passedAudits={data.passed} />}

          {data.accessibility && (
            <PillarDetailsSection title="Accessibility" data={data.accessibility} overallScore={data.scores?.accessibility} description="These checks highlight opportunities to improve the accessibility of your web app. Automatic detection can only detect a subset of issues and does not guarantee the accessibility of your web app, so manual testing is also encouraged." />
          )}

          {data.bestPractices && (
            <PillarDetailsSection title="Best Practices" data={data.bestPractices} overallScore={data.scores?.bestPractices} />
          )}

          {data.seo && (
            <PillarDetailsSection title="SEO" data={data.seo} overallScore={data.scores?.seo} description="These checks ensure that your page is following basic search engine optimization advice. There are many additional factors Lighthouse does not score here that may affect your search ranking." />
          )}
        </>
      )}
    </div>
  );
};

const renderGoogleDescription = (text) => {
  if (!text) return { __html: '' };
  let html = text
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" class="text-blue-600 hover:underline">$1</a>')
    .replace(/`([^`]+)`/g, '<code class="px-1 py-0.5 bg-gray-100 text-gray-800 rounded font-mono text-[11px]">$1</code>');
  return { __html: html };
};

const AuditItemRow = ({ item }) => {
  const nodeObj = item.node || item.element;
  const snippet = nodeObj?.snippet;
  const mainLabel = item.label || item.statistic || item.name || (item.url && !item.url.startsWith('http') ? item.url : null);
  const url = item.url || item.source?.url;
  const hasUrl = url && url.startsWith('http');
  const isImage = hasUrl && url.match(/\.(jpeg|jpg|jfif|gif|png|svg|webp|avif|ico)/i);
  const isNode = !!nodeObj;

  const getSafeValue = (val) => {
    if (val == null) return null;
    if (typeof val === 'object') return val.value || val.text || JSON.stringify(val);
    return val;
  };
  const safeValue = getSafeValue(item.value);

  return (
    <div className="flex items-start gap-4 py-3 border-b border-gray-100 last:border-0 hover:bg-gray-50/60 transition-colors">
      <div className="shrink-0 w-[60px] flex justify-center pt-1">
        {isImage ? (
          <img src={url} alt="Resource" className="max-w-full max-h-[45px] object-contain border border-gray-200 shadow-sm rounded-sm" onError={(e) => e.target.style.display = 'none'} />
        ) : isNode ? (
          <div className="w-[50px] h-[32px] bg-gray-500 relative flex items-center justify-center shadow-sm rounded-sm">
            <div className="w-[24px] h-[14px] bg-white border-[2px] border-yellow-400"></div>
          </div>
        ) : (
          <div className="w-[40px] h-[40px] bg-gray-50 border border-gray-200 rounded flex items-center justify-center text-gray-400 shadow-sm">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
              <polyline points="14 2 14 8 20 8"></polyline>
              <line x1="16" y1="13" x2="8" y2="13"></line>
              <line x1="16" y1="17" x2="8" y2="17"></line>
              <polyline points="10 9 9 9 8 9"></polyline>
            </svg>
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0 overflow-hidden text-[12.5px] pt-1">
        {mainLabel && <div className="text-gray-800 mb-1.5 font-medium break-words">{mainLabel}</div>}
        {snippet && <div className="text-[#1a73e8] font-mono whitespace-pre-wrap break-all leading-relaxed bg-blue-50/30 p-2 rounded border border-blue-100/50">{snippet}</div>}
        {url && !snippet && <a href={url} target="_blank" rel="noreferrer" className="text-gray-600 hover:text-blue-600 hover:underline break-all block mt-1">{url}</a>}
        {!mainLabel && !snippet && !url && <div className="text-gray-400 font-mono text-[10px] break-all truncate">{JSON.stringify(item).replace(/[{""}]/g, ' ')}</div>}
      </div>
      <div className="shrink-0 text-right text-[12px] text-gray-600 whitespace-nowrap pl-4 pt-1 flex flex-col gap-1">
        {item.totalBytes ? <div className="font-medium text-gray-800">{(item.totalBytes / 1024).toFixed(1)} KB</div> : null}
        {item.transferSize ? <div className="font-medium text-gray-800">{(item.transferSize / 1024).toFixed(1)} KB</div> : null}
        {item.wastedMs ? <div className="text-red-600 font-medium">{item.wastedMs.toFixed(0)} ms</div> : null}
        {item.blockingTime ? <div className="text-red-600 font-medium">{item.blockingTime.toFixed(0)} ms</div> : null}
        {item.wastedBytes ? <div className="text-red-600 font-medium">{(item.wastedBytes / 1024).toFixed(1)} KB</div> : null}
        {safeValue ? <div className="font-medium text-gray-800 bg-gray-100 px-2 rounded inline-block self-end">{safeValue}</div> : null}
      </div>
    </div>
  );
};

const InsightsSection = ({ diagnostics }) => {
  const [isExpanded, setIsExpanded] = useState(true); 
  const [openId, setOpenId] = useState(null);
  if (!diagnostics || diagnostics.length === 0) return null;

  const renderIcon = (score) => {
    if (score < 0.5) return <svg width="12" height="12" viewBox="0 0 24 24" fill="#d93025" className="shrink-0 mt-[3px]"><path d="M12 2L22 20H2Z" /></svg>;
    if (score < 0.9) return <div className="w-[10px] h-[10px] bg-[#f29900] shrink-0 mt-[4px] rounded-[1px]"></div>;
    return <div className="w-[10px] h-[10px] border-2 border-gray-300 rounded-full shrink-0 mt-[4px]"></div>;
  };

  return (
    <div className="mt-8 pt-4 animate-[fadeIn_0.6s_ease-out]">
      <div className="flex items-center justify-between mb-2 py-2 cursor-pointer group" onClick={() => setIsExpanded(!isExpanded)}>
        <h3 className="text-[11px] font-semibold tracking-wider text-gray-500 uppercase group-hover:text-gray-800 transition-colors">Insights ({diagnostics.length})</h3>
        <span className="text-[11px] text-gray-400 group-hover:text-gray-800 font-medium">{isExpanded ? 'Hide' : 'Show'}</span>
      </div>
      {isExpanded && (
        <div className="flex flex-col border-t border-gray-200">
          {diagnostics.map((diag) => {
            const isOpen = openId === diag.id;
            const savingsText = diag.displayValue ? diag.displayValue.replace(/Potential savings of/i, 'Est savings of') : '';
            return (
              <div key={diag.id} className="flex flex-col border-b border-gray-200 bg-white">
                <div className="flex items-center justify-between py-[12px] px-2 cursor-pointer hover:bg-gray-50/50 transition-colors" onClick={() => setOpenId(isOpen ? null : diag.id)}>
                  <div className="flex items-start gap-3">
                    {renderIcon(diag.score)}
                    <div className="text-[13px] text-gray-800 font-medium">
                      {diag.title}
                      {savingsText && <span className="text-[#d93025] ml-1.5 font-normal">— {savingsText}</span>}
                    </div>
                  </div>
                  <div className="pl-4 shrink-0"><FiChevronDown className={`text-gray-500 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} size={16} /></div>
                </div>
                {isOpen && (
                  <div className="px-8 pb-5 pt-2 bg-white">
                    <div className="text-[13px] text-gray-600 mb-5 leading-relaxed" dangerouslySetInnerHTML={renderGoogleDescription(diag.description)} />
                    <div className="border border-gray-200 rounded-sm overflow-hidden bg-white">
                      <div className="w-full flex flex-col px-3 py-1">
                        {diag.items.map((item, index) => <AuditItemRow key={index} item={item} />)}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const DiagnosticsSection = ({ diagnostics }) => {
  const [isExpanded, setIsExpanded] = useState(true); 
  const [openId, setOpenId] = useState(null);
  if (!diagnostics || diagnostics.length === 0) return null;

  const renderIcon = (score) => {
    if (score < 0.5) return <svg width="12" height="12" viewBox="0 0 24 24" fill="#d93025" className="shrink-0 mt-[3px]"><path d="M12 2L22 20H2Z" /></svg>;
    if (score < 0.9) return <div className="w-[10px] h-[10px] bg-[#f29900] shrink-0 mt-[4px] rounded-[1px]"></div>;
    return <div className="w-[10px] h-[10px] border-2 border-gray-300 rounded-full shrink-0 mt-[4px]"></div>;
  };

  return (
    <div className="mt-6 animate-[fadeIn_0.6s_ease-out]">
      <div className="flex items-center justify-between mb-2 py-2 cursor-pointer group" onClick={() => setIsExpanded(!isExpanded)}>
        <h3 className="text-[11px] font-semibold tracking-wider text-gray-500 uppercase group-hover:text-gray-800 transition-colors">Diagnostics ({diagnostics.length})</h3>
        <span className="text-[11px] text-gray-400 group-hover:text-gray-800 font-medium">{isExpanded ? 'Hide' : 'Show'}</span>
      </div>
      {isExpanded && (
        <div className="flex flex-col border-t border-gray-200">
          {diagnostics.map((diag) => {
            const isOpen = openId === diag.id;
            return (
              <div key={diag.id} className="flex flex-col border-b border-gray-200 bg-white">
                <div className="flex items-center justify-between py-[12px] px-2 cursor-pointer hover:bg-gray-50/50 transition-colors" onClick={() => setOpenId(isOpen ? null : diag.id)}>
                  <div className="flex items-start gap-3">
                    {renderIcon(diag.score)}
                    <div className="text-[13px] text-gray-800 font-medium">{diag.title}</div>
                  </div>
                  <div className="pl-4 shrink-0"><FiChevronDown className={`text-gray-500 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} size={16} /></div>
                </div>
                {isOpen && (
                  <div className="px-8 pb-5 pt-2 bg-white">
                    <div className="text-[13px] text-gray-600 mb-5 leading-relaxed" dangerouslySetInnerHTML={renderGoogleDescription(diag.description)} />
                    <div className="border border-gray-200 rounded-sm overflow-hidden bg-white">
                      <div className="w-full flex flex-col px-3 py-1">
                        {diag.items.map((item, index) => <AuditItemRow key={index} item={item} />)}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const PassedAuditsSection = ({ passedAudits }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [openId, setOpenId] = useState(null);
  
  if (!passedAudits || passedAudits.length === 0) return null;

  const renderIcon = () => <div className="w-[10px] h-[10px] bg-[#0f9d58] rounded-full shrink-0 mt-[4px]"></div>;

  return (
    <div className="mt-8 mb-10 animate-[fadeIn_0.6s_ease-out]">
      <div className="flex items-center justify-between mb-2 py-2 cursor-pointer group" onClick={() => setIsExpanded(!isExpanded)}>
        <h3 className="text-[11px] font-semibold tracking-wider text-gray-500 uppercase group-hover:text-gray-800 transition-colors">Passed Audits ({passedAudits.length})</h3>
        <span className="text-[11px] text-gray-400 group-hover:text-gray-800 font-medium">{isExpanded ? 'Hide' : 'Show'}</span>
      </div>
      {isExpanded && (
        <div className="flex flex-col border-t border-gray-200">
          {passedAudits.map((audit) => {
            const isOpen = openId === audit.id;
            const hasItems = audit.items && audit.items.length > 0;
            return (
              <div key={audit.id} className="flex flex-col border-b border-gray-200 bg-white">
                <div className={`flex items-center justify-between py-[12px] px-2 transition-colors ${hasItems ? 'cursor-pointer hover:bg-gray-50/50' : ''}`} onClick={() => hasItems && setOpenId(isOpen ? null : audit.id)}>
                  <div className="flex items-start gap-3">
                    {renderIcon()}
                    <div className="text-[13px] text-gray-800 font-medium">
                      {audit.title}
                      {audit.displayValue && <span className="text-[#0f9d58] ml-1.5 font-normal">— {audit.displayValue}</span>}
                    </div>
                  </div>
                  {hasItems && <div className="pl-4 shrink-0"><FiChevronDown className={`text-gray-500 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} size={16} /></div>}
                </div>
                {isOpen && hasItems && (
                  <div className="px-8 pb-5 pt-2 bg-white">
                    <div className="text-[13px] text-gray-600 mb-5 leading-relaxed" dangerouslySetInnerHTML={renderGoogleDescription(audit.description)} />
                    <div className="border border-gray-200 rounded-sm overflow-hidden bg-white">
                      <div className="w-full flex flex-col px-3 py-1">
                        {audit.items.map((item, index) => <AuditItemRow key={index} item={item} />)}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const MetricBox = ({ label, value, status }) => {
  let StatusIcon, textColor, barColor, leftBorderColor;
  if (status === 'good') { StatusIcon = FiCheckCircle; textColor = 'text-emerald-600'; barColor = 'bg-emerald-500'; leftBorderColor = 'bg-emerald-500'; }
  else if (status === 'needs-improvement') { StatusIcon = FiAlertTriangle; textColor = 'text-amber-500'; barColor = 'bg-amber-500'; leftBorderColor = 'bg-amber-500'; }
  else { StatusIcon = FiXCircle; textColor = 'text-red-500'; barColor = 'bg-red-500'; leftBorderColor = 'bg-red-500'; }

  return (
    <div className="relative overflow-hidden p-3 bg-white border border-gray-200 rounded-md shadow-sm transition-transform hover:-translate-y-[2px] hover:shadow-md group">
      <div className={`absolute top-0 left-0 w-[3px] h-full ${leftBorderColor}`}></div>
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-[0.7rem] font-semibold tracking-[0.5px] text-gray-500 uppercase m-0">{label}</h4>
        <StatusIcon className={`${textColor}`} size={14} />
      </div>
      <p className="mb-2 font-bold text-gray-900 text-lg group-hover:scale-[1.02] transition-transform origin-left">{value}</p>
      <div className="w-full h-[3px] bg-gray-50 rounded-sm overflow-hidden">
        <div className={`h-full rounded-sm transition-all duration-1000 ease-out ${barColor}`} style={{ width: status === 'good' ? '70%' : status === 'needs-improvement' ? '40%' : '20%' }}></div>
      </div>
    </div>
  );
};

const PillarDetailsSection = ({ title, data, overallScore, description }) => {
  const [openId, setOpenId] = useState(null);
  const [showPassed, setShowPassed] = useState(false);
  const [showNotApplicable, setShowNotApplicable] = useState(false);

  if (!data) return null;

  const activeAudits = [...(data.failed || []), ...(data.informative || [])];
  
  const groupedActive = activeAudits.reduce((acc, audit) => {
    if (!acc[audit.groupName]) acc[audit.groupName] = [];
    acc[audit.groupName].push(audit);
    return acc;
  }, {});

  const renderIcon = (score, mode) => {
    if (mode === 'informative' || mode === 'notApplicable' || mode === 'manual' || score === null) {
      return <div className="w-[10px] h-[10px] border-[2px] border-gray-400 rounded-full shrink-0 mt-[4px]"></div>;
    }
    if (score < 0.5) return <svg width="12" height="12" viewBox="0 0 24 24" fill="#d93025" className="shrink-0 mt-[3px]"><path d="M12 2L22 20H2Z" /></svg>;
    if (score < 0.9) return <div className="w-[10px] h-[10px] bg-[#f29900] shrink-0 mt-[4px] rounded-[1px]"></div>;
    return <div className="w-[10px] h-[10px] bg-[#0f9d58] rounded-full shrink-0 mt-[4px]"></div>;
  };

  return (
    <div className="mt-16 pt-12 border-t border-gray-200 animate-[fadeIn_0.6s_ease-out]">
      <div className="flex flex-col items-center justify-center mb-12">
        <ScoreRing label={title} score={overallScore} />
        {description && (
          <p className="text-[13px] text-gray-500 mt-5 max-w-2xl text-center leading-relaxed" dangerouslySetInnerHTML={{ __html: description }}></p>
        )}
      </div>

      {Object.entries(groupedActive).map(([groupName, audits]) => (
        <div key={groupName} className="mb-8">
          <h4 className="text-[11px] font-semibold tracking-wider text-gray-500 uppercase mb-2">{groupName}</h4>
          <div className="flex flex-col border-t border-gray-200">
            {audits.map((audit) => {
              const isOpen = openId === audit.id;
              const hasItems = audit.items && audit.items.length > 0;
              return (
                <div key={audit.id} className="flex flex-col border-b border-gray-200 bg-white">
                  <div 
                    className={`flex items-center justify-between py-[12px] px-2 transition-colors ${hasItems ? 'cursor-pointer hover:bg-gray-50/50' : ''}`}
                    onClick={() => hasItems && setOpenId(isOpen ? null : audit.id)}
                  >
                    <div className="flex items-start gap-3">
                      {renderIcon(audit.score, audit.scoreDisplayMode)}
                      <div className="text-[13px] text-gray-800 font-medium">
                        {audit.title}
                        {audit.displayValue && <span className="text-[#d93025] ml-1.5 font-normal">— {audit.displayValue}</span>}
                      </div>
                    </div>
                    {hasItems && (
                      <div className="pl-4 shrink-0">
                        <FiChevronDown className={`text-gray-500 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} size={16} />
                      </div>
                    )}
                  </div>
                  {isOpen && hasItems && (
                    <div className="px-8 pb-5 pt-2 bg-white">
                      <div className="text-[13px] text-gray-600 mb-5 leading-relaxed" dangerouslySetInnerHTML={renderGoogleDescription(audit.description)} />
                      <div className="border border-gray-200 rounded-sm overflow-hidden bg-white">
                        <div className="w-full flex flex-col px-3 py-1">
                          {audit.items.map((item, index) => <AuditItemRow key={index} item={item} />)}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {data.passed && data.passed.length > 0 && (
         <div className="mt-4 mb-4">
           <div 
              className="flex items-center justify-between mb-2 py-2 cursor-pointer group border-b border-gray-200"
              onClick={() => setShowPassed(!showPassed)}
            >
              <h3 className="text-[11px] font-semibold tracking-wider text-gray-500 uppercase group-hover:text-gray-800 transition-colors">
                Passed Audits ({data.passed.length})
              </h3>
              <span className="text-[11px] text-gray-400 group-hover:text-gray-800 font-medium">
                {showPassed ? 'Hide' : 'Show'}
              </span>
            </div>
            {showPassed && (
              <div className="flex flex-col">
                {data.passed.map(audit => (
                    <div key={audit.id} className="flex flex-col border-b border-gray-200 bg-white">
                        <div className="flex items-center py-[12px] px-2">
                            <div className="flex items-start gap-3">
                              {renderIcon(audit.score, audit.scoreDisplayMode)}
                              <div className="text-[13px] text-gray-800 font-medium">{audit.title}</div>
                            </div>
                        </div>
                    </div>
                ))}
              </div>
            )}
        </div>
      )}

      {data.notApplicable && data.notApplicable.length > 0 && (
         <div className="mt-4 mb-10">
           <div 
              className="flex items-center justify-between mb-2 py-2 cursor-pointer group border-b border-gray-200"
              onClick={() => setShowNotApplicable(!showNotApplicable)}
            >
              <h3 className="text-[11px] font-semibold tracking-wider text-gray-500 uppercase group-hover:text-gray-800 transition-colors">
                Not Applicable ({data.notApplicable.length})
              </h3>
              <span className="text-[11px] text-gray-400 group-hover:text-gray-800 font-medium">
                {showNotApplicable ? 'Hide' : 'Show'}
              </span>
            </div>
            {showNotApplicable && (
              <div className="flex flex-col">
                {data.notApplicable.map(audit => (
                    <div key={audit.id} className="flex flex-col border-b border-gray-200 bg-white">
                        <div className="flex items-center py-[12px] px-2">
                            <div className="flex items-start gap-3">
                              {renderIcon(audit.score, audit.scoreDisplayMode)}
                              <div className="text-[13px] text-gray-800 font-medium">{audit.title}</div>
                            </div>
                        </div>
                    </div>
                ))}
              </div>
            )}
        </div>
      )}
    </div>
  );
};

export default App;