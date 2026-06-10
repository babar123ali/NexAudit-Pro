import React, { useState } from 'react';
import axios from 'axios';
import './CompetitorPanel.css';
import { FiPlus, FiTrash2, FiBarChart2 } from 'react-icons/fi';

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
            const res = await axios.post('http://localhost:5000/api/competitor', {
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
                <div className="comparison-table">
                    <h4>Comparison Results</h4>
                    <table>
                        <thead>
                            <tr>
                                <th>URL</th>
                                <th>Score</th>
                                <th>LCP (s)</th>
                                <th>TTFB (ms)</th>
                                <th>Size (MB)</th>
                            </tr>
                        </thead>
                        <tbody>
                            {results.map((r, i) => (
                                <tr key={i} className={r.error ? 'error' : ''}>
                                    <td>{r.url}</td>
                                    <td>{r.error ? 'N/A' : Math.round(r.score)}</td>
                                    <td>{r.error ? '-' : r.lcp}</td>
                                    <td>{r.error ? '-' : r.ttfb}</td>
                                    <td>{r.error ? '-' : r.size}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default CompetitorPanel;