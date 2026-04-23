import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, TrendingUp, Shield, Zap, Users, BarChart3, Globe, Search } from 'lucide-react';
import AISearchBar from '../components/AISearchBar';
import './Landing.css';

const stats = [
  { icon: BarChart3, value: 'Real-Time', label: 'Live Data' },
  { icon: Users, value: '15+', label: 'Data Fields' },
  { icon: Globe, value: 'AI', label: 'Smart Scoring' },
];

const features = [
  { icon: Sparkles, title: 'AI-Powered Extraction', desc: 'Automatically extracts company name, HR details, vacancies, salary, and urgency from every post.' },
  { icon: Zap, title: 'Real-Time Scraping', desc: 'Live data from LinkedIn posts and job platforms, updated continuously for freshest hiring leads.' },
  { icon: Shield, title: 'Smart Filtering', desc: 'AI scores every lead, detects hiring intent, removes spam, and highlights high-urgency opportunities.' },
  { icon: TrendingUp, title: 'Excel Export', desc: 'Download all structured hiring data as Excel with 20+ columns — company, HR, vacancies, skills, and more.' },
];

const exampleSearches = [
  'React developer hiring',
  'SQL developer jobs India',
  'Bulk hiring company 2024',
  'Video editor hiring remote',
  'Python internship hiring',
  'Marketing manager vacancy',
];

export default function Landing() {
  const navigate = useNavigate();

  const handleSearch = (query) => {
    navigate('/dashboard', { state: { query } });
  };

  return (
    <div className="landing-page">
      {/* Hero */}
      <section className="hero-section" id="hero-section">
        <div className="hero-bg">
          <div className="hero-orb orb-1" />
          <div className="hero-orb orb-2" />
          <div className="hero-orb orb-3" />
          <div className="hero-grid" />
        </div>

        <div className="container hero-content">
          <motion.div className="hero-badge"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <Sparkles size={14} />
            <span>AI-Powered Hiring Intelligence Platform</span>
          </motion.div>

          <motion.h1 className="hero-title"
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}>
            Real-Time{' '}<span className="gradient-text">Hiring Intelligence</span>{' '}Dashboard
          </motion.h1>

          <motion.p className="hero-subtitle"
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}>
            Extract complete hiring insights from LinkedIn — company, HR name, vacancies, salary, skills,
            urgency — all powered by AI. Export as Excel instantly.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}>
            <AISearchBar onSearch={handleSearch} size="large" />
          </motion.div>

          {/* Example Searches */}
          <motion.div className="hero-examples"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
            <span className="examples-label"><Search size={13} /> Try:</span>
            {exampleSearches.map((q, i) => (
              <button key={i} className="example-chip" onClick={() => handleSearch(q)}>{q}</button>
            ))}
          </motion.div>

          {/* Stats */}
          <motion.div className="hero-stats"
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.45 }}>
            {stats.map((stat, i) => (
              <div key={i} className="hero-stat">
                <stat.icon size={20} className="stat-icon" />
                <span className="stat-value">{stat.value}</span>
                <span className="stat-label">{stat.label}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="features-section" id="features-section">
        <div className="container">
          <motion.div className="section-header"
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2>Why <span className="gradient-text">LeadGenius</span>?</h2>
            <p>Complete hiring intelligence extracted automatically from every post</p>
          </motion.div>

          <div className="features-grid">
            {features.map((feat, i) => (
              <motion.div key={i} className="feature-card"
                initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.1 }} whileHover={{ y: -6 }}>
                <div className="feature-icon"><feat.icon size={24} /></div>
                <h3>{feat.title}</h3>
                <p>{feat.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Data Fields Preview */}
      <section className="data-section" id="data-section">
        <div className="container">
          <motion.div className="section-header"
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2>Every Lead Includes <span className="gradient-text">15+ Fields</span></h2>
            <p>Structured data extracted automatically from every hiring post</p>
          </motion.div>

          <motion.div className="data-fields-grid"
            initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}>
            {[
              '🏢 Company Name', '👤 HR Name', '🔗 HR Profile Link',
              '📋 Job Title', '🏷️ Department', '📊 Vacancy Count',
              '📍 Location', '💰 Salary', '⏳ Experience Required',
              '🛠️ Skills Required', '🔴 Urgency Level', '📝 AI Summary',
              '📧 Email Contacts', '📞 Phone Numbers', '🔗 Apply Link',
              '👍 Engagement', '📅 Posted Date', '🎯 AI Score',
            ].map((field, i) => (
              <motion.div key={i} className="data-field-chip"
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.03 }}>
                {field}
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="container">
          <motion.div className="cta-content"
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2>Start Finding <span className="gradient-text">Hiring Leads</span> Now</h2>
            <p>Search any hiring keyword and get complete structured intelligence instantly.</p>
            <div className="cta-buttons">
              <button className="btn-primary" onClick={() => navigate('/dashboard')}>
                Open Dashboard <ArrowRight size={18} />
              </button>
              <button className="btn-secondary" onClick={() => navigate('/register')}>
                Create Free Account
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="container footer-content">
          <div className="footer-brand">
            <span className="footer-logo">
              <Sparkles size={18} /> Lead<span className="gradient-text">Genius</span>
            </span>
            <p>AI-powered hiring intelligence for lead generation professionals.</p>
          </div>
          <div className="footer-links">
            <div className="footer-col">
              <h5>Product</h5>
              <a href="#features-section">Features</a>
              <a href="#data-section">Data Fields</a>
              <a href="/dashboard">Dashboard</a>
            </div>
            <div className="footer-col">
              <h5>Account</h5>
              <a href="/login">Sign In</a>
              <a href="/register">Register</a>
              <a href="/profile">Profile</a>
            </div>
          </div>
        </div>
        <div className="footer-bottom container">
          <span>© 2026 LeadGenius. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
}
