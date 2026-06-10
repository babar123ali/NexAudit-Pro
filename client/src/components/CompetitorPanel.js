import React, { useState } from 'react';
import axios from 'axios';
import './CompetitorPanel.css';
import { FiPlus, FiTrash2, FiBarChart2 } from 'react-icons/fi';

// 🌟 API URL defined for dynamic local/production routing
const API_URL = import.meta.env?.VITE_API_URL || process.env?.REACT_APP_API_URL || 'http://localhost:5000';

const CompetitorPanel = ({ mainUrl }) => {
    const [competitors, setCompetitors] = useState([]);
    const [newCompetitor, setNewCompetitor] = useState('');
    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(false);

    const addCompetitor = () => {
        if (newCompetitor.trim()) {
            setCompetitors([...competitors, newCompetitor.trim()]);
            setNewCompetitor('');
        }
    };

    const removeCompetitor = (index) => {
        setCompetitors(competitors.filter((_, i) => i !== index));
    };

    const runComparison = async () => {
        if (!mainUrl || competitors.length === 0) return;
        setLoading(true);
        try {
            // 🌟 Updated to use dynamic API_URL
            const res = await axios.post(`${API_URL}/api/competitor`, {
                mainUrl,
                competitors
            });
            setResults(res.data.data);
        } catch (err) {
            alert('Comparison failed');
        }
        setLoading(false);
    };

    return (
        <div className="competitor-panel">
            <h4>Benchmark against competitors</h4>
            <div className="competitor-inputs">
                <input
                    type="url"
                    placeholder="https://competitor.com"
                    value={newCompetitor}
                    onChange={e => setNewCompetitor(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && addCompetitor()}
                />
                <button onClick={addCompetitor}><FiPlus /> Add</button>
            </div>
            
            {competitors.length > 0 && (
                <ul className="competitor-list">
                    {competitors.map((url, i) => (
                        <li key={i}>
                            <span title={url}>{url}</span>
                            <button onClick={() => removeCompetitor(i)} title="Remove competitor">
                                <FiTrash2 />
                            </button>
                        </li>
                    ))}
                </ul>
            )}
            
            <button className="compare-btn" onClick={runComparison} disabled={loading || competitors.length === 0}>
                {loading ? (
                    <span className="modern-spinner-small" style={{ width: 16, height: 16 }}></span>
                ) : (
                    <><FiBarChart2 /> Compare Now</>
                )}
            </button>

            {results && (
                <div className="comparison-results mt-6">
                    <h4 className="text-lg font-bold text-gray-900 mb-4">Comparison Results</h4>
                    <div className="flex flex-col gap-4">
                        {results.map((r, i) => (
                            <div 
                                key={i} 
                                className={`p-4 border rounded-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-all shadow-sm ${r.error ? 'border-red-200 bg-red-50' : 'border-gray-200 bg-white'}`}
                            >
                                <div className="font-semibold text-gray-800 truncate w-full md:w-auto flex-1">
                                    {r.url}
                                    {r.error && <span className="text-xs text-red-500 font-medium block mt-1">Analysis Failed</span>}
                                </div>
                                
                                {!r.error && (
                                    <div className="flex flex-wrap gap-3 text-sm w-full md:w-auto">
                                        <div className="flex flex-col items-center justify-center bg-gray-50 border border-gray-100 p-2 rounded-md min-w-[70px]">
                                            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-0.5">Score</span>
                                            <span className={`text-lg font-black ${r.score >= 80 ? 'text-emerald-600' : r.score >= 50 ? 'text-amber-500' : 'text-red-600'}`}>
                                                {Math.round(r.score)}
                                            </span>
                                        </div>
                                        <div className="flex flex-col items-center justify-center bg-gray-50 border border-gray-100 p-2 rounded-md min-w-[70px]">
                                            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-0.5">LCP</span>
                                            <span className="text-sm font-bold text-gray-700">{r.lcp} s</span>
                                        </div>
                                        <div className="flex flex-col items-center justify-center bg-gray-50 border border-gray-100 p-2 rounded-md min-w-[70px]">
                                            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-0.5">TTFB</span>
                                            <span className="text-sm font-bold text-gray-700">{r.ttfb} ms</span>
                                        </div>
                                        <div className="flex flex-col items-center justify-center bg-gray-50 border border-gray-100 p-2 rounded-md min-w-[70px]">
                                            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-0.5">Size</span>
                                            <span className="text-sm font-bold text-gray-700">{r.size} MB</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default CompetitorPanel;