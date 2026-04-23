import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpDown, ExternalLink, AlertTriangle, ChevronUp, ChevronDown, Mail, Phone } from 'lucide-react';
import './ResultsTable.css';

const urgencyColors = { HIGH: '#ef4444', MEDIUM: '#f59e0b', LOW: '#10b981' };

export default function ResultsTable({ jobs, onJobClick, selectedIds, onToggleSelect, onSelectAll }) {
  const [sortKey, setSortKey] = useState('aiScore');
  const [sortDir, setSortDir] = useState('desc');

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  };

  const sorted = [...jobs].sort((a, b) => {
    const av = a[sortKey] ?? '';
    const bv = b[sortKey] ?? '';
    const cmp = typeof av === 'number' ? av - bv : String(av).localeCompare(String(bv));
    return sortDir === 'asc' ? cmp : -cmp;
  });

  const SortIcon = ({ col }) => {
    if (sortKey !== col) return <ArrowUpDown size={12} className="sort-icon inactive" />;
    return sortDir === 'asc' ? <ChevronUp size={12} className="sort-icon" /> : <ChevronDown size={12} className="sort-icon" />;
  };

  const allSelected = jobs.length > 0 && selectedIds.length === jobs.length;

  return (
    <motion.div
      className="results-table-wrapper"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div className="table-scroll">
        <table className="results-table" id="results-table">
          <thead>
            <tr>
              <th className="th-check">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={() => onSelectAll(!allSelected)}
                  id="select-all-checkbox"
                />
              </th>
              <th onClick={() => handleSort('company')} className="sortable">
                Company <SortIcon col="company" />
              </th>
              <th onClick={() => handleSort('jobTitle')} className="sortable">
                Job Title <SortIcon col="jobTitle" />
              </th>
              <th onClick={() => handleSort('hrName')} className="sortable">
                HR / Contact <SortIcon col="hrName" />
              </th>
              <th onClick={() => handleSort('vacancies')} className="sortable">
                Vacancies <SortIcon col="vacancies" />
              </th>
              <th onClick={() => handleSort('location')} className="sortable">
                Location <SortIcon col="location" />
              </th>
              <th onClick={() => handleSort('urgency')} className="sortable">
                Urgency <SortIcon col="urgency" />
              </th>
              <th onClick={() => handleSort('aiScore')} className="sortable">
                Score <SortIcon col="aiScore" />
              </th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((job, i) => (
              <motion.tr
                key={job.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.02 }}
                className={`table-row ${selectedIds.includes(job.id) ? 'selected' : ''}`}
                onClick={() => onJobClick(job)}
              >
                <td className="td-check" onClick={(e) => e.stopPropagation()}>
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(job.id)}
                    onChange={() => onToggleSelect(job.id)}
                  />
                </td>
                <td className="td-company">
                  <span className="company-name">{job.company || '—'}</span>
                  <span className="company-dept">{job.department}</span>
                </td>
                <td className="td-title">
                  <span className="job-title-text">{job.jobTitle || job.title || '—'}</span>
                  <span className="job-category">{job.category}</span>
                </td>
                <td className="td-hr">
                  <span className="hr-name">{job.hrName || '—'}</span>
                  <div className="hr-contacts">
                    {job.emails?.length > 0 && <Mail size={11} className="contact-icon" />}
                    {job.phones?.length > 0 && <Phone size={11} className="contact-icon" />}
                  </div>
                </td>
                <td className="td-vacancies">
                  {job.vacancies > 0 ? (
                    <span className="vacancy-badge">{job.vacancies}</span>
                  ) : '—'}
                </td>
                <td className="td-location">{job.location || '—'}</td>
                <td className="td-urgency">
                  <span className="urgency-dot" style={{ '--urg-color': urgencyColors[job.urgency] || '#94a3b8' }}>
                    {job.urgency}
                  </span>
                </td>
                <td className="td-score">
                  <div className="score-bar-mini">
                    <div className="score-fill-mini" style={{ width: `${job.aiScore}%` }} />
                  </div>
                  <span className="score-num">{job.aiScore}</span>
                </td>
                <td className="td-action" onClick={(e) => e.stopPropagation()}>
                  {job.url && (
                    <a href={job.url} target="_blank" rel="noopener noreferrer" className="table-link">
                      <ExternalLink size={14} />
                    </a>
                  )}
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
