import { motion } from 'framer-motion';
import { BarChart3, AlertTriangle, Building2, Zap, Users } from 'lucide-react';
import './StatsBar.css';

export default function StatsBar({ jobs }) {
  const total = jobs.length;
  const highUrgency = jobs.filter(j => j.urgency === 'HIGH').length;
  const companies = new Set(jobs.map(j => j.company).filter(Boolean)).size;
  const avgScore = total > 0 ? Math.round(jobs.reduce((a, b) => a + (b.aiScore || 0), 0) / total) : 0;
  const totalVacancies = jobs.reduce((a, b) => a + (b.vacancies || 0), 0);

  const stats = [
    { icon: BarChart3, value: total, label: 'Results', color: '#6366f1' },
    { icon: AlertTriangle, value: highUrgency, label: 'High Urgency', color: '#ef4444' },
    { icon: Building2, value: companies, label: 'Companies', color: '#8b5cf6' },
    { icon: Zap, value: avgScore, label: 'Avg Score', color: '#f59e0b', suffix: '%' },
    { icon: Users, value: totalVacancies, label: 'Vacancies', color: '#10b981' },
  ];

  return (
    <motion.div
      className="stats-bar"
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      id="stats-bar"
    >
      {stats.map((stat, i) => (
        <motion.div
          key={stat.label}
          className="stat-item"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: i * 0.05 }}
        >
          <div className="stat-icon-wrap" style={{ '--stat-color': stat.color }}>
            <stat.icon size={18} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stat.value.toLocaleString()}{stat.suffix || ''}</span>
            <span className="stat-label">{stat.label}</span>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}
