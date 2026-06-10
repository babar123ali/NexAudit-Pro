import React, { useState } from 'react';
// import './ActionList.css'; // 🌟 VIP: CSS file import remove kar diya!
import {
  FiTrendingUp,
  FiAlertCircle,
  FiInfo,
  FiClock,
  FiChevronDown,
  FiChevronUp
} from 'react-icons/fi';

const ActionList = ({ actions }) => {
  if (!actions || actions.length === 0) return null;

  return (
    <div className="p-6 md:p-8 mt-8 bg-white/70 backdrop-blur-md border border-white rounded-[24px] shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 pb-4 border-b border-gray-100">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h3 className="flex items-center gap-2 text-lg font-bold text-gray-900">
              <FiTrendingUp className="text-blue-600" size={20} /> Top Opportunities
            </h3>
            <span className="px-3 py-1 text-xs font-bold text-blue-700 bg-blue-50 border border-blue-100 rounded-full">
              {actions.length} issues
            </span>
          </div>
          <p className="text-sm font-medium text-gray-500">
            Fix these to boost your page speed and SEO.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {actions.map((item, index) => (
          <ActionCard key={index} item={item} />
        ))}
      </div>
    </div>
  );
};

const ActionCard = ({ item }) => {
  const [expanded, setExpanded] = useState(false);
  const isHighSeverity = item.savings > 0.5;
  const hasDetails = item.items && item.items.length > 0;

  return (
    <div className={`group overflow-hidden bg-white border rounded-2xl transition-all duration-300 ${isHighSeverity ? 'border-red-100 hover:border-red-200 hover:shadow-[0_4px_20px_rgba(239,68,68,0.08)]' : 'border-amber-100 hover:border-amber-200 hover:shadow-[0_4px_20px_rgba(245,158,11,0.08)]'}`}>
      
      {/* CARD HEADER (Clickable) */}
      <div 
        className={`p-5 flex flex-col md:flex-row gap-4 md:items-center cursor-pointer transition-colors ${expanded ? 'bg-gray-50/50' : 'bg-white'}`}
        onClick={() => setExpanded(!expanded)}
      >
        <div className={`flex items-center justify-center flex-shrink-0 w-12 h-12 rounded-full ${isHighSeverity ? 'bg-red-50 text-red-500' : 'bg-amber-50 text-amber-500'}`}>
          {isHighSeverity ? <FiAlertCircle size={22} /> : <FiInfo size={22} />}
        </div>

        <div className="flex-1">
          <h4 className="text-base font-bold text-gray-900 mb-1">{item.title}</h4>
          <p className="text-sm text-gray-500 leading-relaxed">{item.description}</p>
          
          {hasDetails && (
            <div className={`flex items-center gap-1 mt-3 text-xs font-bold uppercase tracking-wider transition-colors ${isHighSeverity ? 'text-red-500 group-hover:text-red-600' : 'text-amber-500 group-hover:text-amber-600'}`}>
              {expanded ? <FiChevronUp size={16} /> : <FiChevronDown size={16} />}
              {expanded ? 'Hide details' : 'Show details'}
            </div>
          )}
        </div>

        <div className="flex flex-row items-center justify-between pt-4 mt-2 border-t border-gray-100 md:flex-col md:items-end md:justify-center md:pt-0 md:mt-0 md:border-t-0">
          <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1.5">Potential savings</span>
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-bold border ${isHighSeverity ? 'bg-red-50 text-red-700 border-red-100' : 'bg-amber-50 text-amber-700 border-amber-100'}`}>
            <FiClock size={14} />
            {item.savings}s
          </div>
        </div>
      </div>

      {/* EXPANDED DETAILS */}
      {expanded && hasDetails && (
        <div className="p-5 border-t border-gray-100 bg-gray-50 animate-[fadeIn_0.3s_ease-out]">
          <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50/80 border-b border-gray-200">
                <tr>
                  <th className="px-5 py-3 text-xs font-bold tracking-wider text-gray-500 uppercase">Resource</th>
                  <th className="px-5 py-3 text-xs font-bold tracking-wider text-gray-500 uppercase">Size (KB)</th>
                  <th className="px-5 py-3 text-xs font-bold tracking-wider text-gray-500 uppercase">Wasted (ms)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {item.items.map((file, idx) => (
                  <tr key={idx} className="transition-colors hover:bg-gray-50/50">
                    <td className="px-5 py-3 font-mono text-xs text-gray-700 break-all max-w-[200px] md:max-w-md" title={file.url}>
                      {file.url ? file.url.split('/').pop().split('?')[0] || file.url : 'Unknown'}
                    </td>
                    <td className="px-5 py-3 font-medium text-gray-600">{file.totalBytes.toFixed(1)}</td>
                    <td className="px-5 py-3 font-bold text-gray-900">{Math.round(file.wastedMs)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          <div className="mt-4 flex justify-end">
            <a
              href={`https://web.dev/lighthouse-${item.id}/`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-4 py-2 text-xs font-bold tracking-wide text-white transition-all bg-gray-900 rounded-lg hover:bg-gray-800 hover:shadow-md"
            >
              Learn more about this fix
            </a>
          </div>
        </div>
      )}
    </div>
  );
};

export default ActionList;