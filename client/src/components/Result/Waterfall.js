import React, { useState } from 'react';
import './Waterfall.css';
import { FiBarChart2, FiShield } from 'react-icons/fi';

const Waterfall = ({ resources, blockingUrls = [] }) => {
    const [showBlockingOnly, setShowBlockingOnly] = useState(false);

    const filteredResources = showBlockingOnly
        ? resources.filter(r => blockingUrls.includes(r.url))
        : resources;

    return (
        <div className="waterfall-container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
                <h3><FiBarChart2 /> Request Waterfall</h3>
                {blockingUrls.length > 0 && (
                    <button
                        className="toggle-waterfall-btn"
                        onClick={() => setShowBlockingOnly(!showBlockingOnly)}
                    >
                        <FiShield style={{marginRight:'6px'}}/>
                        {showBlockingOnly ? 'Show All' : 'Render‑Blocking Only'}
                    </button>
                )}
            </div>

            <div className="waterfall-header">
                <span className="col-file">File Name</span>
                <span className="col-size">Size</span>
                <span className="col-time">Timeline</span>
            </div>

            <div className="waterfall-body">
                {filteredResources.map((item, index) => (
                    <div key={index} className="waterfall-row">
                        <div className="col-file" title={item.url}>
                            <span className={`badge ${item.type}`}>
                                {item.type || 'Other'}
                            </span>
                            {blockingUrls.includes(item.url) && (
                                <span className="blocking-badge" title="Render‑blocking">🚫</span>
                            )}
                            <span className="url-text">
                                {item.url.split('/').pop().split('?')[0] || item.url}
                            </span>
                        </div>
                        <div className="col-size">{item.size} KB</div>
                        <div className="col-time">
                            <div
                                className="time-bar"
                                style={{
                                    left: `${item.left}%`,
                                    width: `${item.width}%`,
                                    backgroundColor: getBarColor(item.type)
                                }}
                            ></div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const getBarColor = (type) => {
    switch (type) {
        case 'Script': return '#e74c3c';
        case 'Image': return '#9b59b6';
        case 'Stylesheet': return '#3498db';
        case 'Document': return '#059669';
        default: return '#94a3b8';
    }
};

export default Waterfall;