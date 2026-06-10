import React, { useState } from 'react';
import {
  FiChevronRight, FiChevronDown, FiCheckCircle, FiAlertTriangle,
  FiXCircle, FiInfo, FiBarChart2, FiEye, FiShield, FiSearch, FiTrendingUp
} from 'react-icons/fi';
import './DetailedReport.css';

// ---------- STATUS ICON ----------
const StatusIcon = ({ score }) => {
  if (score === 1) return <FiCheckCircle color="#059669" size={14} />;
  if (score === 0) return <FiXCircle color="#dc2626" size={14} />;
  if (score !== null && score < 0.9) return <FiAlertTriangle color="#d97706" size={14} />;
  return <FiInfo color="#64748b" size={14} />;
};

// ---------- AUDIT ROW (expandable) ----------
const AuditRow = ({ audit }) => {
  const [expanded, setExpanded] = useState(false);
  const hasDetails = audit.items && audit.items.length > 0;
  const hasDescription = audit.description && audit.description.length > 0;

  const overallSavings = audit.overallSavingsMs
    ? `${(audit.overallSavingsMs / 1000).toFixed(2)} s`
    : audit.overallSavingsBytes
    ? `${(audit.overallSavingsBytes / 1024).toFixed(1)} KB`
    : null;

  return (
    <>
      <div className="audit-item">
        <div className="audit-info">
          <span className="audit-status">
            <StatusIcon score={audit.score} />
          </span>
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <span className="audit-title" title={audit.title}>
              {audit.title}
            </span>
            {overallSavings && (
              <span className="audit-savings-summary">{overallSavings}</span>
            )}
            {audit.displayValue && (
              <span className="audit-value">{audit.displayValue}</span>
            )}
          </div>
        </div>
        {(hasDetails || hasDescription) && (
          <button className="audit-details-toggle" onClick={() => setExpanded(!expanded)}>
            {expanded ? <FiChevronDown size={14} /> : <FiChevronRight size={14} />}
          </button>
        )}
      </div>

      {expanded && (hasDescription || hasDetails) && (
        <div className="audit-details-expanded">
          {hasDescription && <p>{audit.description}</p>}
          {hasDetails && (
            <div className="details-list-scroll">
              <table className="details-table">
                <thead>
                  <tr>
                    <th>Resource</th>
                    <th>Size (KB)</th>
                    <th>Potential Savings</th>
                  </tr>
                </thead>
                <tbody>
                  {audit.items.map((item, idx) => (
                    <tr key={idx}>
                      <td className="file-name" title={item.url}>
                        {item.url ? item.url.split('/').pop().split('?')[0] : item.node || 'N/A'}
                      </td>
                      <td>{item.totalBytes ? item.totalBytes.toFixed(1) : '-'}</td>
                      <td>{item.savings || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </>
  );
};

// ---------- AUDIT GROUP ----------
const AuditGroup = ({ group }) => {
  const [open, setOpen] = useState(true);
  return (
    <div className="audit-group">
      <div className="audit-group-header" onClick={() => setOpen(!open)}>
        <span>
          {open ? <FiChevronDown size={14} /> : <FiChevronRight size={14} />}
          {group.title}
        </span>
        <span>{group.items.length} items</span>
      </div>
      {open && (
        <div className="audit-group-body">
          {group.items.map(audit => (
            <AuditRow key={audit.id} audit={audit} />
          ))}
        </div>
      )}
    </div>
  );
};

// ---------- CATEGORY CARD ----------
const CategoryCard = ({ category }) => {
  const [expanded, setExpanded] = useState(true);
  const catIcon = {
    performance: <FiBarChart2 />,
    accessibility: <FiEye />,
    'best-practices': <FiShield />,
    seo: <FiSearch />,
  }[category.id] || <FiInfo />;

  const scoreClass =
    category.score !== null
      ? category.score >= 90
        ? 'score-good'
        : category.score >= 50
        ? 'score-average'
        : 'score-poor'
      : '';

  return (
    <div className="category-card">
      <div className="category-header" onClick={() => setExpanded(!expanded)}>
        <h3>
          {expanded ? <FiChevronDown size={16} /> : <FiChevronRight size={16} />}
          {catIcon} {category.title}
        </h3>
        {category.score !== null && (
          <div className="category-score">
            <span>{category.score}%</span>
            <div className={`score-badge ${scoreClass}`}>{category.score}</div>
          </div>
        )}
      </div>
      {expanded && (
        <div className="category-body">
          {category.groups.map(group => (
            <AuditGroup key={group.title} group={group} />
          ))}
        </div>
      )}
    </div>
  );
};

// ---------- MAIN COMPONENT ----------
const DetailedReport = ({ report, actions, seo }) => {
  // Build categories from existing data if the backend report is empty
  const categories = [];

  // 1. Performance Opportunities (from `actions` prop)
  if (actions && actions.length > 0) {
    categories.push({
      id: 'performance',
      title: 'Performance',
      score: null, // we could pass score prop if available
      groups: [
        {
          title: 'Opportunities',
          items: actions.map(a => ({
            id: a.id,
            title: a.title,
            description: a.description,
            score: a.score,
            displayValue: null,
            overallSavingsMs: (a.savings || 0) * 1000,
            overallSavingsBytes: a.overallSavingsBytes || 0,
            items: a.items || [],
          }))
        }
      ]
    });
  }

  // 2. SEO Health (from `seo` prop)
  if (seo && seo.length > 0) {
    categories.push({
      id: 'seo',
      title: 'SEO',
      score: null,
      groups: [
        {
          title: 'Checks',
          items: seo.map(s => ({
            id: s.id,
            title: s.title,
            description: s.description,
            score: s.pass ? 1 : 0,
            displayValue: null,
            items: [],
          }))
        }
      ]
    });
  }

  // 3. If the backend provided a richer report, merge it (especially for Accessibility/Best Practices)
  if (report && report.categories) {
    report.categories.forEach(cat => {
      const existing = categories.find(c => c.id === cat.id);
      if (existing) {
        // Merge groups, avoid duplicates
        cat.groups.forEach(g => {
          const existGroup = existing.groups.find(eg => eg.title === g.title);
          if (!existGroup) existing.groups.push(g);
        });
      } else {
        categories.push(cat);
      }
    });
  }

  if (categories.length === 0) return null;

  return (
    <div className="detailed-report">
      {categories.map(cat => (
        <CategoryCard key={cat.id} category={cat} />
      ))}
    </div>
  );
};

export default DetailedReport;