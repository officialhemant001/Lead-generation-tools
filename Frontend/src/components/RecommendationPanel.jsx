import { motion } from 'framer-motion';
import { Sparkles, TrendingUp, Target, Lightbulb, ArrowRight } from 'lucide-react';
import './RecommendationPanel.css';

const recommendations = [
  {
    id: 1,
    type: 'match',
    icon: Target,
    title: 'Best Match: Senior React Developer',
    subtitle: 'TechNova Inc. · 95% match',
    description: 'Your React and TypeScript skills are a perfect fit for this role.',
    color: '#10b981',
  },
  {
    id: 2,
    type: 'trending',
    icon: TrendingUp,
    title: 'Trending: AI/ML Engineer',
    subtitle: 'NeuralPath Labs · $160k-$220k',
    description: 'AI roles have increased 240% this quarter. Your Python skills qualify.',
    color: '#6366f1',
  },
  {
    id: 3,
    type: 'skill-gap',
    icon: Lightbulb,
    title: 'Skill Gap: Learn Docker & K8s',
    subtitle: '78% of senior roles require these',
    description: 'Adding containerization skills could unlock 35+ more job matches.',
    color: '#f59e0b',
  },
];

export default function RecommendationPanel({ onJobClick }) {
  return (
    <div className="recommendation-panel" id="recommendation-panel">
      <div className="rec-header">
        <div className="rec-title">
          <Sparkles size={18} className="rec-icon" />
          <h3>AI Recommendations</h3>
        </div>
        <span className="rec-badge">Personalized</span>
      </div>

      <div className="rec-list">
        {recommendations.map((rec, i) => (
          <motion.div
            key={rec.id}
            className="rec-card"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 + 0.2 }}
            whileHover={{ x: 4 }}
            style={{ '--rec-color': rec.color }}
          >
            <div className="rec-card-icon">
              <rec.icon size={18} />
            </div>
            <div className="rec-card-content">
              <h4>{rec.title}</h4>
              <p className="rec-subtitle">{rec.subtitle}</p>
              <p className="rec-desc">{rec.description}</p>
            </div>
            <ArrowRight size={16} className="rec-arrow" />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
