import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  User, Mail, MapPin, Briefcase, Clock, Settings, LogOut,
  Edit3, BookmarkCheck, Code, Plus, X, ExternalLink, Trash2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ResumeUploader from '../components/ResumeUploader';
import { getLeads, deleteLead, getHistory } from '../services/api';
import './Profile.css';

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [newSkill, setNewSkill] = useState('');
  const [skills, setSkills] = useState([]);
  const [savedLeads, setSavedLeads] = useState([]);
  const [searchHistory, setSearchHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    loadData();
  }, [user]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [leads, history] = await Promise.all([
        getLeads().catch(() => []),
        getHistory().catch(() => []),
      ]);
      setSavedLeads(leads);
      setSearchHistory(history);
    } catch (err) {
      console.error('Failed to load profile data:', err);
    }
    setLoading(false);
  };

  const handleDeleteLead = async (leadId) => {
    try {
      await deleteLead(leadId);
      setSavedLeads(prev => prev.filter(l => l.id !== leadId));
    } catch (err) {
      console.error('Failed to delete lead:', err);
    }
  };

  if (!user) return null;

  const addSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill('');
    }
  };

  const removeSkill = (skill) => {
    setSkills(skills.filter(s => s !== skill));
  };

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'saved', label: `Saved Leads (${savedLeads.length})` },
    { id: 'history', label: 'Search History' },
    { id: 'resume', label: 'Resume' },
    { id: 'settings', label: 'Settings' },
  ];

  return (
    <div className="profile-page">
      <div className="container">
        {/* Profile Header */}
        <motion.div className="profile-header-card"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} id="profile-header">
          <div className="profile-cover"><div className="cover-gradient" /></div>
          <div className="profile-header-content">
            <div className="profile-avatar-large">{user.name.charAt(0).toUpperCase()}</div>
            <div className="profile-header-info">
              <h1>{user.name}</h1>
              <p className="profile-title">Lead Intelligence Professional</p>
            </div>
            <div className="profile-header-actions">
              <button className="btn-ghost" onClick={() => { logout(); navigate('/'); }}>
                <LogOut size={16} /> Sign Out
              </button>
            </div>
          </div>
        </motion.div>

        {/* Tabs */}
        <div className="profile-tabs">
          {tabs.map(tab => (
            <button key={tab.id}
              className={`profile-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="profile-content">
          {activeTab === 'overview' && (
            <motion.div className="profile-grid" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="profile-card">
                <div className="card-header"><h3><Code size={18} /> Skills</h3></div>
                <div className="skills-list">
                  {skills.map(skill => (
                    <span key={skill} className="profile-skill-tag">
                      {skill}
                      <button onClick={() => removeSkill(skill)} className="skill-remove"><X size={12} /></button>
                    </span>
                  ))}
                  <div className="add-skill-input">
                    <input type="text" placeholder="Add skill..." value={newSkill}
                      onChange={(e) => setNewSkill(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && addSkill()} />
                    <button onClick={addSkill} className="add-skill-btn"><Plus size={16} /></button>
                  </div>
                </div>
              </div>

              <div className="profile-card">
                <div className="card-header"><h3><Briefcase size={18} /> Activity</h3></div>
                <div className="stats-grid">
                  <div className="stat-block">
                    <span className="stat-number">{savedLeads.length}</span>
                    <span className="stat-text">Saved Leads</span>
                  </div>
                  <div className="stat-block">
                    <span className="stat-number">{searchHistory.length}</span>
                    <span className="stat-text">Searches</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'saved' && (
            <motion.div className="saved-jobs-list" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              {loading ? (
                <p style={{ textAlign: 'center', padding: '40px', color: 'var(--text-tertiary)' }}>Loading...</p>
              ) : savedLeads.length > 0 ? savedLeads.map((lead, i) => (
                <motion.div key={lead.id} className="saved-job-card"
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                  <div className="saved-job-info">
                    <div>
                      <h4>{lead.job_title || lead.company || 'Lead'}</h4>
                      <p>{lead.company} · {lead.location || 'Unknown'}</p>
                      {lead.hr_name && <p style={{ fontSize: '0.78rem', color: 'var(--accent-info)' }}>HR: {lead.hr_name}</p>}
                    </div>
                  </div>
                  <div className="saved-job-meta">
                    <span className="saved-salary">{lead.urgency}</span>
                    <span className="saved-match" style={{ color: lead.ai_score >= 70 ? '#10b981' : '#6366f1' }}>
                      {lead.ai_score}%
                    </span>
                  </div>
                  <div className="saved-job-actions">
                    {lead.url && (
                      <a href={lead.url} target="_blank" rel="noopener noreferrer" className="btn-ghost">
                        <ExternalLink size={14} /> View
                      </a>
                    )}
                    <button className="btn-ghost" onClick={() => handleDeleteLead(lead.id)}
                      style={{ color: 'var(--accent-danger)' }}>
                      <Trash2 size={14} /> Remove
                    </button>
                  </div>
                </motion.div>
              )) : (
                <div className="empty-state">
                  <BookmarkCheck size={48} className="empty-icon-svg" />
                  <h3>No saved leads yet</h3>
                  <p>Search for hiring leads and save the ones you're interested in</p>
                  <button className="btn-primary" onClick={() => navigate('/dashboard')}>Search Leads</button>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'history' && (
            <motion.div className="saved-jobs-list" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              {searchHistory.length > 0 ? searchHistory.map((item, i) => (
                <motion.div key={item.id || i} className="saved-job-card"
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                  style={{ cursor: 'pointer' }}
                  onClick={() => navigate('/dashboard', { state: { query: item.query } })}>
                  <div className="saved-job-info">
                    <div>
                      <h4>🔍 {item.query}</h4>
                      <p>{item.results_count || 0} results · {new Date(item.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                </motion.div>
              )) : (
                <div className="empty-state">
                  <Clock size={48} className="empty-icon-svg" />
                  <h3>No search history</h3>
                  <p>Your past searches will appear here</p>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'resume' && (
            <motion.div className="resume-tab" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <ResumeUploader />
            </motion.div>
          )}

          {activeTab === 'settings' && (
            <motion.div className="settings-tab" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="profile-card">
                <div className="card-header"><h3><Settings size={18} /> Account Settings</h3></div>
                <div className="settings-list">
                  <div className="setting-row">
                    <div><strong>Email Notifications</strong><p>Receive job alerts and updates</p></div>
                    <label className="toggle-switch"><input type="checkbox" defaultChecked /><span className="toggle-slider" /></label>
                  </div>
                  <div className="setting-row">
                    <div><strong>AI Recommendations</strong><p>Get personalized lead suggestions</p></div>
                    <label className="toggle-switch"><input type="checkbox" defaultChecked /><span className="toggle-slider" /></label>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
