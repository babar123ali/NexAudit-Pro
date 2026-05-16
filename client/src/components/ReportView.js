import React from 'react';
import { FiDownload } from 'react-icons/fi';

const ReportView = ({ data }) => {
    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="report-view">
            <button onClick={handlePrint} className="print-btn"><FiDownload /> Download PDF</button>
            <div className="report-content">
                <h1>NexAudit Performance Report</h1>
                <p>URL: {data.url}</p>
                <p>Date: {new Date().toLocaleDateString()}</p>
                <div className="report-scores">
                    <div className="score-box">
                        <h2>{data.score}</h2>
                        <p>Performance Score</p>
                    </div>
                    <div className="metric-box">
                        <p>LCP: {data.lcp} s</p>
                        <p>FCP: {data.fcp} s</p>
                        <p>CLS: {data.cls}</p>
                        <p>TTFB: {data.ttfb} ms</p>
                        <p>TBT: {data.tbt} ms</p>
                        <p>Size: {data.size} MB</p>
                    </div>
                </div>
                {data.actions && data.actions.length > 0 && (
                    <div>
                        <h3>Top Recommendations</h3>
                        <ul>
                            {data.actions.map((a, i) => (
                                <li key={i}>{a.title} — saves {a.savings}s</li>
                            ))}
                        </ul>
                    </div>
                )}
                {data.seo && (
                    <div>
                        <h3>SEO Health</h3>
                        <ul>
                            {data.seo.map(s => (
                                <li key={s.id}>{s.title}: {s.pass ? 'Pass' : 'Fail'}</li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ReportView;