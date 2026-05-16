import React, { useState, useEffect } from 'react';
import axios from 'axios';
// import './App.css'; // 🌟 VIP: Isko humne comment/remove kar diya hai! Ab CSS ki zaroorat nahi.
import {
  FiZap, FiCircle, FiSearch, FiBarChart2, FiArrowLeft, FiGlobe, FiShoppingCart,
  FiSmartphone, FiMonitor, FiChevronDown, FiChevronUp, FiCheckCircle,
  FiAlertTriangle, FiXCircle, FiDownload
} from 'react-icons/fi';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import Waterfall from './components/Result/Waterfall';
import CompetitorPanel from './components/CompetitorPanel';
import ScheduleForm from './components/ScheduleForm';
import ReportView from './components/ReportView';
import DetailedReport from './components/Result/DetailedReport';

function App() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [auditType, setAuditType] = useState('ecommerce');
  const [showWaterfall, setShowWaterfall] = useState(false);
  const [strategy, setStrategy] = useState('both');
  const [token, setToken] = useState(localStorage.getItem('token') || sessionStorage.getItem('token'));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')) || JSON.parse(sessionStorage.getItem('user')));
  const [showRegister, setShowRegister] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showReport, setShowReport] = useState(false);

  useEffect(() => { if (token) fetchHistory(); }, [token]);

  const fetchHistory = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/history', {
        headers: { 'auth-token': token }
      });
      setHistory(res.data);
    } catch (err) { 
      console.log("History fetch failed:", err); 
      if (err.response && err.response.status === 401) handleLogout();
    }
  };

  const handleAudit = async () => {
    if (!url) return alert("Please enter a URL");
    setLoading(true);
    setResult(null);
    setShowWaterfall(false);
    
    try {
      const res = await axios.post('http://localhost:5000/api/audit', 
        { url, type: auditType, strategy },
        { headers: { 'auth-token': token } }
      );
      setResult(res.data.data);
      fetchHistory(); 
    } catch (error) { 
      alert("Audit Failed! Check URL or Server."); 
      if (error.response && error.response.status === 401) handleLogout();
    }
    setLoading(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    sessionStorage.removeItem('token'); 
    sessionStorage.removeItem('user');  
    setToken(null);
    setUser(null);
    setResult(null);
    setMenuOpen(false);
  };

  if (!token) {
    return (
      <div className="min-h-screen bg-gray-50">
        {showRegister ? (
          <Register setToken={setToken} setShowRegister={setShowRegister} />
        ) : (
          <Login setToken={setToken} setShowRegister={setShowRegister} />
        )}
      </div>
    );
  }

  const hasBoth = result && result.desktop && result.mobile;
  const activeResult = result ? (strategy === 'both' ? result.desktop : result[strategy]) : null;

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-800">
      {/* --- NAVBAR --- */}
      <nav className="sticky top-0 z-50 flex items-center justify-between h-16 px-8 bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm">
        <div className="flex items-center text-xl font-bold tracking-tight text-gray-900">
          <FiZap className="mr-2 text-blue-600" /> NexAudit Platform
        </div>
        <div className="relative">
          <div 
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <div className="flex items-center justify-center w-8 h-8 text-sm font-bold text-white rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 shadow-[0_0_0_2px_rgba(37,99,235,0.3)]">
              {user ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <span className="flex items-center text-sm font-medium text-gray-700">
              Hey, {user ? user.name.split(' ')[0] : 'User'}! 
              {menuOpen ? <FiChevronUp className="ml-1" size={16} /> : <FiChevronDown className="ml-1" size={16} />}
            </span>
          </div>
          {menuOpen && (
            <div className="absolute right-0 w-64 mt-2 overflow-hidden text-left bg-white/95 backdrop-blur-xl border border-gray-200 shadow-xl rounded-xl">
              <div className="p-5 border-b border-gray-200 bg-gray-50">
                <strong className="block text-sm text-gray-900">{user?.name}</strong>
                <p className="text-xs text-gray-500 m-0">{user?.email}</p>
              </div>
              <ul className="py-2">
                <li 
                  onClick={handleLogout} 
                  className="px-5 py-3 text-sm font-medium text-red-600 transition-colors cursor-pointer hover:bg-red-50"
                >
                  Log Out
                </li>
              </ul>
            </div>
          )}
        </div>
      </nav>

      {/* --- HERO --- */}
      <div className="relative px-6 py-16 overflow-hidden bg-gray-50 border-b border-gray-200">
        <div className="absolute top-[-50%] left-1/2 transform -translate-x-1/2 w-[800px] h-[800px] bg-[radial-gradient(circle,rgba(37,99,235,0.08)_0%,transparent_70%)] pointer-events-none z-0"></div>
        <div className="relative z-10 max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-1 px-4 py-1 mb-6 text-xs font-bold tracking-wide text-blue-700 bg-blue-100 border border-blue-200 rounded-full">
            <FiZap className="mr-1" /> NexAudit Pro 2.0
          </div>
          <h1 className="mb-4 text-4xl md:text-5xl font-extrabold tracking-tight text-gray-900 leading-tight">
            Website Performance <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">Intelligence</span>
          </h1>
          <p className="max-w-2xl mx-auto mb-10 text-lg text-gray-500">
            Instant insights on speed, SEO, and user experience.
          </p>

          <div className="inline-flex p-1 mb-6 bg-white border border-gray-200 rounded-full shadow-sm">
            <button 
              className={`flex items-center px-5 py-2 text-sm font-semibold rounded-full transition-all ${auditType === 'general' ? 'bg-gray-100 text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              onClick={() => setAuditType('general')}
            >
              <FiGlobe className="mr-2" /> General Web
            </button>
            <button 
              className={`flex items-center px-5 py-2 text-sm font-semibold rounded-full transition-all ${auditType === 'ecommerce' ? 'bg-gray-100 text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              onClick={() => setAuditType('ecommerce')}
            >
              <FiShoppingCart className="mr-2" /> E-commerce
            </button>
          </div>

          <div className="flex justify-center mb-8">
            <div className="inline-flex p-1 bg-white border border-gray-200 rounded-full shadow-sm">
              <button className={`flex items-center gap-1 px-4 py-2 text-xs font-semibold rounded-full transition-all ${strategy === 'mobile' ? 'bg-gray-100 text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`} onClick={() => setStrategy('mobile')}><FiSmartphone /> Mobile</button>
              <button className={`flex items-center gap-1 px-4 py-2 text-xs font-semibold rounded-full transition-all ${strategy === 'desktop' ? 'bg-gray-100 text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`} onClick={() => setStrategy('desktop')}><FiMonitor /> Desktop</button>
              <button className={`flex items-center gap-1 px-4 py-2 text-xs font-semibold rounded-full transition-all ${strategy === 'both' ? 'bg-gray-100 text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`} onClick={() => setStrategy('both')}><FiMonitor /> <FiSmartphone /> Both</button>
            </div>
          </div>

          <div className={`flex flex-col md:flex-row max-w-2xl mx-auto p-1.5 bg-white border border-gray-200 rounded-xl shadow-md transition-all focus-within:ring-2 focus-within:ring-blue-500 focus-within:-translate-y-px ${loading ? 'opacity-70' : ''}`}>
            <div className="flex items-center flex-1 px-4 py-2 md:py-0">
              <FiSearch className="text-xl text-gray-400 mr-3" />
              <input 
                type="url" 
                placeholder="https://your-website.com" 
                className="w-full text-base text-gray-800 bg-transparent outline-none"
                value={url} 
                onChange={(e) => setUrl(e.target.value)} 
                disabled={loading} 
                onKeyDown={(e) => e.key === 'Enter' && handleAudit()} 
              />
            </div>
            <button 
              className="flex items-center justify-center min-w-[140px] px-6 py-3 text-sm font-semibold text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
              onClick={handleAudit} 
              disabled={loading || !url}
            >
              {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : "Analyze Now"}
            </button>
          </div>
        </div>
      </div>

      {/* --- RESULT CONTAINER --- */}
      {result && (
        <div className="max-w-6xl mx-auto -mt-8 p-6 md:p-8 bg-white/75 backdrop-blur-2xl rounded-3xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.08)] border border-white relative z-10">
          {hasBoth ? (
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex-1 p-6 bg-white border border-gray-100 rounded-2xl shadow-sm">
                <h3 className="flex items-center gap-2 mb-4 text-lg font-semibold text-gray-800"><FiMonitor /> Desktop</h3>
                <DashboardContent data={result.desktop} showWaterfall={showWaterfall} setShowWaterfall={setShowWaterfall} />
              </div>
              <div className="flex-1 p-6 bg-white border border-gray-100 rounded-2xl shadow-sm">
                <h3 className="flex items-center gap-2 mb-4 text-lg font-semibold text-gray-800"><FiSmartphone /> Mobile</h3>
                <DashboardContent data={result.mobile} showWaterfall={showWaterfall} setShowWaterfall={setShowWaterfall} />
              </div>
            </div>
          ) : ( activeResult && <DashboardContent data={activeResult} showWaterfall={showWaterfall} setShowWaterfall={setShowWaterfall} /> )}
        </div>
      )}

      

      {/* --- TOOLS + DOWNLOAD --- */}
      {!showReport && (
        <>
          <div className="max-w-6xl mx-auto my-12 px-6">
            <h2 className="flex items-center gap-2 mb-6 text-xl font-bold text-gray-900"><FiZap className="text-blue-600"/> Advanced Tools</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-6 bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                <CompetitorPanel mainUrl={url} />
              </div>
              <div className="p-6 bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                <ScheduleForm />
              </div>
            </div>
          </div>

          {result && (
            <div className="max-w-6xl mx-auto text-right px-6 mb-8">
              <button 
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-gray-900 rounded-xl hover:bg-gray-800 hover:-translate-y-px transition-all shadow-md"
                onClick={() => setShowReport(true)}
              >
                <FiDownload /> Download PDF Report
              </button>
            </div>
          )}
        </>
      )}

      {/* --- REPORT OVERLAY --- */}
      {showReport && result && (
        <div className="fixed inset-0 z-[9999] p-8 overflow-y-auto bg-white">
          <ReportView data={activeResult} />
          <button 
            className="absolute px-4 py-2 text-sm font-semibold text-gray-700 bg-gray-100 border border-gray-200 rounded-lg top-6 right-6 hover:bg-gray-200"
            onClick={() => setShowReport(false)}
          >
            Close
          </button>
        </div>
      )}

      {/* --- HISTORY TABLE --- */}
      <div className="max-w-6xl mx-auto my-12 p-6 md:p-8 bg-white border border-gray-200 rounded-2xl shadow-sm">
        <div className="flex items-center justify-between pb-4 mb-6 border-b border-gray-100">
          <h3 className="text-lg font-bold text-gray-900">Recent Audit History</h3>
          <span className="px-3 py-1 text-xs font-semibold text-gray-600 bg-gray-100 rounded-full">{history.length} scans</span>
        </div>
        
        {history.length === 0 ? (
          <div className="py-12 text-center text-gray-500">
            <FiBarChart2 className="mx-auto mb-4 text-5xl opacity-30" />
            <p>No audits yet. Enter a URL above to run your first performance test!</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr>
                  <th className="px-4 py-3 text-xs font-semibold tracking-wider text-gray-500 uppercase bg-gray-50 rounded-l-lg">Date</th>
                  <th className="px-4 py-3 text-xs font-semibold tracking-wider text-gray-500 uppercase bg-gray-50">Type</th>
                  <th className="px-4 py-3 text-xs font-semibold tracking-wider text-gray-500 uppercase bg-gray-50">URL</th>
                  <th className="px-4 py-3 text-xs font-semibold tracking-wider text-gray-500 uppercase bg-gray-50 rounded-r-lg">Score</th>
                </tr>
              </thead>
              <tbody>
                {history.map((item) => {
                  const score = Math.round(item.score);
                  let scoreColor = 'bg-red-100 text-red-700';
                  if (score >= 80) scoreColor = 'bg-green-100 text-green-700';
                  else if (score >= 50) scoreColor = 'bg-yellow-100 text-yellow-700';
                  
                  return (
                    <tr key={item._id} className="transition-colors hover:bg-gray-50/50">
                      <td className="px-4 py-3 text-sm text-gray-500 border-b border-gray-100">{new Date(item.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                      <td className="px-4 py-3 border-b border-gray-100">
                        <span className={`inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded-full ${item.auditType === 'ecommerce' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                          {item.auditType === 'ecommerce' ? <><FiShoppingCart size={12} /> Store</> : <><FiGlobe size={12} /> General</>}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm border-b border-gray-100"><a href={item.url} target="_blank" rel="noopener noreferrer" className="font-medium text-blue-600 hover:underline">{item.url}</a></td>
                      <td className="px-4 py-3 border-b border-gray-100">
                        <div className={`flex items-center justify-center w-8 h-8 rounded-full font-bold text-xs ${scoreColor}`}>{score}</div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ---------- DASHBOARD CONTENT ----------
const DashboardContent = ({ data, showWaterfall, setShowWaterfall }) => {
  if (!data) return null;
  return (
    <div className="animate-[fadeIn_0.5s_ease-in-out]">
      <div className="flex items-center justify-between mb-6">
        <span className="inline-flex items-center gap-1 px-3 py-1 text-xs font-bold text-gray-800 bg-white border border-gray-200 rounded-full shadow-sm">
          {data.auditType === 'ecommerce' ? <><FiShoppingCart className="text-purple-600"/> E-commerce Mode</> : <><FiGlobe className="text-blue-600"/> General Mode</>}
        </span>
        <button 
          className="flex items-center gap-1 px-4 py-1.5 text-sm font-semibold text-white bg-gray-900 rounded-full hover:-translate-y-0.5 hover:shadow-lg transition-all"
          onClick={() => setShowWaterfall(!showWaterfall)}
        >
          {showWaterfall ? <><FiArrowLeft /> Summary</> : <><FiBarChart2 /> Waterfall</>}
        </button>
      </div>

      {!showWaterfall && (
        <div className="flex flex-col md:flex-row gap-8">
          <div className="flex-none w-full md:w-64">
            <div className="flex flex-col items-center justify-center p-8 bg-gradient-to-br from-white to-gray-50 border border-white rounded-[24px] shadow-[0_8px_24px_rgba(0,0,0,0.04)]">
              <h3 className="mb-6 text-sm font-bold tracking-widest text-gray-500 uppercase">Performance</h3>
              
              <div className="relative w-36 h-36 mb-6">
                <svg className="w-full h-full -rotate-90 drop-shadow-sm" viewBox="0 0 100 100">
                  <circle className="text-gray-100 stroke-current" strokeWidth="8" cx="50" cy="50" r="40" fill="transparent"></circle>
                  <circle 
                    className={`stroke-current transition-all duration-[1.5s] ease-out ${data.score > 80 ? 'text-emerald-500 drop-shadow-[0_0_8px_rgba(16,185,129,0.5)]' : data.score > 50 ? 'text-amber-500 drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]' : 'text-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]'}`} 
                    strokeWidth="8" strokeLinecap="round" cx="50" cy="50" r="40" fill="transparent" 
                    style={{ strokeDasharray: 251.2, strokeDashoffset: `calc(251.2 - (251.2 * ${data.score}) / 100)` }}
                  ></circle>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center text-4xl font-extrabold tracking-tighter text-gray-900">
                  {Math.round(data.score)}
                </div>
              </div>
              
              <div className="flex items-center justify-center w-12 h-12 mb-2 text-xl font-extrabold text-white bg-gray-900 rounded-xl shadow-md">
                {data.grade}
              </div>
              <p className="text-xs font-medium text-gray-500">Top {100 - data.percentile}% of sites</p>
            </div>
          </div>

          <div className="flex-1">
            <div className="flex items-center gap-3 mb-5">
              <h3 className="text-lg font-bold text-gray-900">Core Web Vitals</h3>
              <div className="flex-1 h-px bg-gradient-to-r from-gray-200 to-transparent"></div>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <MetricBox label="LCP" value={`${data.lcp} s`} status={data.lcp < 2.5 ? "good" : data.lcp < 4.0 ? "needs-improvement" : "poor"} />
              <MetricBox label="FCP" value={`${data.fcp} s`} status={data.fcp < 1.8 ? "good" : data.fcp < 3.0 ? "needs-improvement" : "poor"} />
              <MetricBox label="CLS" value={data.cls} status={data.cls < 0.1 ? "good" : data.cls < 0.25 ? "needs-improvement" : "poor"} />
              <MetricBox label="TTFB" value={`${data.ttfb} ms`} status={data.ttfb < 200 ? "good" : data.ttfb < 600 ? "needs-improvement" : "poor"} />
              <MetricBox label="TBT" value={`${data.tbt} ms`} status={data.tbt < 200 ? "good" : data.tbt < 600 ? "needs-improvement" : "poor"} />
              <MetricBox label="INP" value={data.inp ? `${data.inp} ms` : 'N/A'} status={data.inp ? (data.inp < 200 ? "good" : data.inp < 500 ? "needs-improvement" : "poor") : "neutral"} />
              <MetricBox label="Page Size" value={`${data.size} MB`} status={data.size < 3 ? "good" : data.size < 5 ? "needs-improvement" : "poor"} />
              <MetricBox label="Requests" value={data.req} status={data.req < 50 ? "good" : data.req < 100 ? "needs-improvement" : "poor"} />
            </div>
          </div>
        </div>
      )}

      {!showWaterfall && (
        <div className="mt-8">
          <DetailedReport report={data.report || null} actions={data.actions || []} seo={data.seo || []} />
        </div>
      )}

      {showWaterfall && data.resources && (
        <div className="animate-[slideUp_0.5s_ease-out]">
          <Waterfall resources={data.resources} blockingUrls={data.blockingResources?.map(r => r.url) || []} />
        </div>
      )}
    </div>
  );
};

// ---------- METRIC BOX ----------
const MetricBox = ({ label, value, status }) => {
  let StatusIcon, textColor, barColor, shadowColor;
  if (status === 'good') { StatusIcon = FiCheckCircle; textColor = 'text-emerald-600'; barColor = 'bg-emerald-500'; shadowColor = 'shadow-[0_0_8px_rgba(16,185,129,0.5)]'; }
  else if (status === 'needs-improvement') { StatusIcon = FiAlertTriangle; textColor = 'text-amber-500'; barColor = 'bg-amber-500'; shadowColor = 'shadow-[0_0_8px_rgba(245,158,11,0.5)]'; }
  else if (status === 'poor') { StatusIcon = FiXCircle; textColor = 'text-red-500'; barColor = 'bg-red-500'; shadowColor = 'shadow-[0_0_8px_rgba(239,68,68,0.5)]'; }
  else { StatusIcon = FiCircle; textColor = 'text-gray-400'; barColor = 'bg-gray-300'; shadowColor = ''; }

  return (
    <div className="flex flex-col justify-between p-4 bg-white/70 backdrop-blur-md border border-white rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden group">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-[11px] font-bold tracking-wider text-gray-500 uppercase">{label}</h4>
        <StatusIcon className={`${textColor}`} size={14} />
      </div>
      <p className="mb-3 text-xl font-extrabold tracking-tight text-gray-900 group-hover:scale-105 transition-transform origin-left">{value}</p>
      
      <div className="w-full h-1 bg-gray-100 rounded-full overflow-hidden">
        <div 
          className={`h-full rounded-full transition-all duration-1000 ease-out ${barColor} ${shadowColor}`} 
          style={{ width: status === 'good' ? '70%' : status === 'needs-improvement' ? '40%' : status === 'poor' ? '20%' : '0%' }}
        ></div>
      </div>
    </div>
  );
};

export default App;