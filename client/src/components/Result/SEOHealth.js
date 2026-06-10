import React from 'react';
import { FiCheckCircle, FiXCircle } from 'react-icons/fi';

const SEOHealth = ({ seo }) => {
    if (!seo || seo.length === 0) return null;
    return (
        <div className="seo-health-modern">
            <h3>SEO Health Check</h3>
            <ul className="seo-checklist">
                {seo.map(item => (
                    <li key={item.id} className={item.pass ? 'pass' : 'fail'}>
                        {item.pass ? (
                            <FiCheckCircle style={{ color: 'var(--color-success)', marginRight: '8px' }} />
                        ) : (
                            <FiXCircle style={{ color: 'var(--color-error)', marginRight: '8px' }} />
                        )}
                        <span>{item.title}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default SEOHealth;