import { motion } from 'framer-motion';
import { MapPin, DollarSign, Users, Bookmark, Sparkles, ExternalLink, Mail, Phone, Building2, Briefcase, AlertTriangle } from 'lucide-react';
import './JobCard.css';

const urgencyConfig = {
  HIGH: { color: '#ef4444', bg: 'rgba(239,68,68,0.1)', label: '🔴 Urgent' },
  MEDIUM: { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', label: '🟡 Active' },
  LOW: { color: '#10b981', bg: 'rgba(16,185,129,0.1)', label: '🟢 Normal' },
};

export default function JobCard({ job, onClick, onSave, index = 0 }) {
  const urg = urgencyConfig[job.urgency] || urgencyConfig.MEDIUM;

  const getScoreColor = (score) => {
    if (score >= 80) return '#10b981';
    if (score >= 60) return '#6366f1';
    if (score >= 40) return '#f59e0b';
    return '#94a3b8';
  };

  return (
    <motion.div
      className="job-card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.04 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      onClick={() => onClick && onClick(job)}
      id={`job-card-${index}`}
    >
      {/* Header */}
      <div className="job-card-header">
        <div className="job-header-left">
          <div className="job-company-badge">
            <Building2 size={16} />
          </div>
          <div className="job-header-info">
            <h3 className="job-title">{job.jobTitle || job.title || 'Hiring'}</h3>
            <p className="job-company">{job.company}</p>
          </div>
        </div>
        <div className="job-card-badges">
          <span className="urgency-badge" style={{ color: urg.color, background: urg.bg }}>
            {urg.label}
          </span>
          {onSave && (
            <button className="save-btn" onClick={(e) => { e.stopPropagation(); onSave(job); }}
              aria-label="Save lead">
              <Bookmark size={16} />
            </button>
          )}
        </div>
      </div>

      {/* AI Summary */}
      <p className="job-ai-summary">
        <Sparkles size={12} className="ai-icon" />
        {job.aiSummary || job.description?.slice(0, 120) + '...'}
      </p>

      {/* Key Info Grid */}
      <div className="job-info-grid">
        {job.hrName && (
          <span className="info-chip hr-chip">
            <Users size={13} /> {job.hrName}
          </span>
        )}
        {job.vacancies > 0 && (
          <span className="info-chip vacancy-chip">
            <Briefcase size={13} /> {job.vacancies} openings
          </span>
        )}
        {job.location && (
          <span className="info-chip">
            <MapPin size={13} /> {job.location}
          </span>
        )}
        {job.salary && (
          <span className="info-chip">
            <DollarSign size={13} /> {job.salary}
          </span>
        )}
        {job.department && (
          <span className="info-chip dept-chip">
            {job.department}
          </span>
        )}
      </div>

      {/* Skills */}
      {job.skills?.length > 0 && (
        <div className="job-skills">
          {job.skills.slice(0, 5).map(skill => (
            <span key={skill} className="skill-tag">{skill}</span>
          ))}
          {job.skills.length > 5 && (
            <span className="skill-tag more">+{job.skills.length - 5}</span>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="job-card-footer">
        <div className="match-score" style={{ '--match-color': getScoreColor(job.aiScore) }}>
          <svg className="match-ring" viewBox="0 0 36 36">
            <circle cx="18" cy="18" r="15.915" className="ring-bg" />
            <circle cx="18" cy="18" r="15.915" className="ring-fill"
              strokeDasharray={`${job.aiScore} ${100 - job.aiScore}`} strokeDashoffset="25" />
          </svg>
          <span className="match-value">{job.aiScore}%</span>
        </div>
        <div className="job-footer-meta">
          <div className="contact-indicators">
            {job.emails?.length > 0 && <span className="contact-badge"><Mail size={12} /> Email</span>}
            {job.phones?.length > 0 && <span className="contact-badge"><Phone size={12} /> Phone</span>}
          </div>
          <span className="posted-date">{job.postedDate}</span>
        </div>
        <button className="view-job-btn" onClick={(e) => { e.stopPropagation(); onClick && onClick(job); }}>
          View <ExternalLink size={14} />
        </button>
      </div>
    </motion.div>
  );
}
