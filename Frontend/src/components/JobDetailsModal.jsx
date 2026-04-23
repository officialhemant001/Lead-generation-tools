import { motion, AnimatePresence } from 'framer-motion';
import {
  X, MapPin, DollarSign, Users, Sparkles, Building2, Calendar,
  ExternalLink, Mail, Phone, Briefcase, AlertTriangle, Clock,
  Download, Bookmark, CheckCircle2, Copy
} from 'lucide-react';
import './JobDetailsModal.css';

const urgencyConfig = {
  HIGH: { color: '#ef4444', label: '🔴 High — Hiring Urgently' },
  MEDIUM: { color: '#f59e0b', label: '🟡 Medium — Active Hiring' },
  LOW: { color: '#10b981', label: '🟢 Low — General Post' },
};

export default function JobDetailsModal({ job, isOpen, onClose, onSave }) {
  if (!job) return null;
  const urg = urgencyConfig[job.urgency] || urgencyConfig.MEDIUM;

  const getScoreColor = (score) => {
    if (score >= 80) return '#10b981';
    if (score >= 60) return '#6366f1';
    if (score >= 40) return '#f59e0b';
    return '#94a3b8';
  };

  const copyText = (text) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} id="job-details-modal">
          <motion.div
            className="modal-content glass-strong"
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.97 }}
            transition={{ duration: 0.3, type: 'spring', damping: 25 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button className="modal-close" onClick={onClose} id="modal-close-btn"><X size={20} /></button>

            {/* Header */}
            <div className="modal-header">
              <div className="modal-company-logo"><Building2 size={24} /></div>
              <div className="modal-header-info">
                <h2 className="modal-job-title">{job.jobTitle || job.title || 'Hiring Lead'}</h2>
                <div className="modal-company-row">
                  <span>{job.company}</span>
                  {job.department && <span className="modal-dept-badge">{job.department}</span>}
                  <span className="modal-urgency" style={{ color: urg.color }}>{urg.label}</span>
                </div>
              </div>
            </div>

            {/* AI Score Section */}
            <div className="ai-match-analysis" id="ai-match-analysis">
              <div className="analysis-header">
                <Sparkles size={18} /><h3>AI Analysis</h3>
              </div>
              <div className="analysis-body">
                <div className="match-circle-large" style={{ '--match-color': getScoreColor(job.aiScore) }}>
                  <svg viewBox="0 0 120 120" className="match-ring-large">
                    <circle cx="60" cy="60" r="52" className="ring-bg-large" />
                    <circle cx="60" cy="60" r="52" className="ring-fill-large"
                      strokeDasharray={`${(job.aiScore / 100) * 326.7} ${326.7 - (job.aiScore / 100) * 326.7}`}
                      strokeDashoffset="81.7" />
                  </svg>
                  <div className="match-circle-text">
                    <span className="match-percent">{job.aiScore}%</span>
                    <span className="match-subtitle">Score</span>
                  </div>
                </div>
                <div className="analysis-details">
                  <p className="ai-insight"><Sparkles size={14} />{job.aiSummary || 'No AI summary available.'}</p>
                  {job.skills?.length > 0 && (
                    <div className="skill-match-section">
                      <h4>Skills Detected</h4>
                      <div className="modal-skills">
                        {job.skills.map(skill => (
                          <span key={skill} className="skill-tag matched"><CheckCircle2 size={12} /> {skill}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* HR / Contact Section */}
            <div className="modal-section">
              <h3><Users size={18} /> HR / Contact Information</h3>
              <div className="contact-grid">
                <div className="contact-item">
                  <span className="contact-label">HR Name</span>
                  <span className="contact-value">{job.hrName || 'Not available'}</span>
                </div>
                {job.hrProfileUrl && (
                  <div className="contact-item">
                    <span className="contact-label">Profile</span>
                    <a href={job.hrProfileUrl} target="_blank" rel="noopener noreferrer" className="contact-link">
                      View Profile <ExternalLink size={12} />
                    </a>
                  </div>
                )}
                {job.emails?.length > 0 && (
                  <div className="contact-item">
                    <span className="contact-label"><Mail size={14} /> Email</span>
                    <div className="contact-values">
                      {job.emails.map((email, i) => (
                        <span key={i} className="contact-value copyable" onClick={() => copyText(email)}>
                          {email} <Copy size={11} />
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {job.phones?.length > 0 && (
                  <div className="contact-item">
                    <span className="contact-label"><Phone size={14} /> Phone</span>
                    <div className="contact-values">
                      {job.phones.map((phone, i) => (
                        <span key={i} className="contact-value copyable" onClick={() => copyText(phone)}>
                          {phone} <Copy size={11} />
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Job Details Grid */}
            <div className="modal-meta-grid">
              <div className="modal-meta-item">
                <MapPin size={18} />
                <div><span className="meta-label">Location</span><span className="meta-value">{job.location || 'Not specified'}</span></div>
              </div>
              <div className="modal-meta-item">
                <DollarSign size={18} />
                <div><span className="meta-label">Salary</span><span className="meta-value">{job.salary || 'Not specified'}</span></div>
              </div>
              <div className="modal-meta-item">
                <Clock size={18} />
                <div><span className="meta-label">Experience</span><span className="meta-value">{job.experience || 'Not specified'}</span></div>
              </div>
              <div className="modal-meta-item">
                <Briefcase size={18} />
                <div><span className="meta-label">Vacancies</span><span className="meta-value">{job.vacancies || 'Not specified'}</span></div>
              </div>
              <div className="modal-meta-item">
                <Calendar size={18} />
                <div><span className="meta-label">Posted</span><span className="meta-value">{job.postedDate || 'Recently'}</span></div>
              </div>
              <div className="modal-meta-item">
                <Building2 size={18} />
                <div><span className="meta-label">Category</span><span className="meta-value">{job.category || 'Job'} · {job.source}</span></div>
              </div>
            </div>

            {/* Engagement */}
            {(job.likes > 0 || job.comments > 0) && (
              <div className="modal-engagement">
                <span>👍 {job.likes} likes</span>
                <span>💬 {job.comments} comments</span>
              </div>
            )}

            {/* Description */}
            <div className="modal-description">
              <h3>Full Description</h3>
              <div className="description-content">
                {(job.description || 'No description available.').split('\n').map((line, i) => {
                  if (!line.trim()) return <br key={i} />;
                  return <p key={i}>{line}</p>;
                })}
              </div>
            </div>

            {/* Actions */}
            <div className="modal-actions">
              {(job.applyLink || job.url) && (
                <a href={job.applyLink || job.url} target="_blank" rel="noopener noreferrer" className="btn-primary apply-btn" id="apply-btn">
                  <ExternalLink size={16} /> Open Post / Apply
                </a>
              )}
              {onSave && (
                <button className="btn-secondary" onClick={() => onSave(job)}>
                  <Bookmark size={16} /> Save Lead
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
