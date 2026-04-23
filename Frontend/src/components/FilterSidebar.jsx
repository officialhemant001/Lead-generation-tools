import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SlidersHorizontal, X, ChevronDown, MapPin, Briefcase, AlertTriangle, Users, Building2 } from 'lucide-react';
import './FilterSidebar.css';

const departments = ['IT', 'Marketing', 'HR', 'Design', 'Sales', 'Finance', 'Operations', 'Support', 'Management'];
const urgencyOptions = ['HIGH', 'MEDIUM', 'LOW'];
const jobTypes = ['job', 'internship', 'freelance', 'contract'];
const vacancyRanges = ['1-5', '5-20', '20-100', '100+'];

export default function FilterSidebar({ filters, onFilterChange, isOpen, onToggle }) {
  const [expandedSections, setExpandedSections] = useState({
    urgency: true, department: true, jobType: true, vacancies: false, contact: true,
  });

  const toggleSection = (key) => {
    setExpandedSections(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleChange = (key, value) => {
    onFilterChange({ ...filters, [key]: value === filters[key] ? '' : value });
  };

  const handleLocationChange = (e) => {
    onFilterChange({ ...filters, location: e.target.value });
  };

  const handleContactFilter = (val) => {
    onFilterChange({ ...filters, hasContact: filters.hasContact === val ? '' : val });
  };

  const clearAll = () => {
    onFilterChange({ urgency: '', department: '', jobType: '', vacancyRange: '', location: '', hasContact: '' });
  };

  const activeCount = Object.values(filters).filter(v => v && v !== '').length;

  const FilterSection = ({ title, icon: Icon, sectionKey, children }) => (
    <div className="filter-section">
      <button className="filter-section-header" onClick={() => toggleSection(sectionKey)}>
        <div className="section-title"><Icon size={16} /><span>{title}</span></div>
        <ChevronDown size={16} className={`section-chevron ${expandedSections[sectionKey] ? 'open' : ''}`} />
      </button>
      <AnimatePresence>
        {expandedSections[sectionKey] && (
          <motion.div className="filter-section-body"
            initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }}>
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  return (
    <>
      <button className="filter-toggle-mobile" onClick={onToggle} id="filter-toggle-mobile">
        <SlidersHorizontal size={18} /> Filters
        {activeCount > 0 && <span className="filter-count">{activeCount}</span>}
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div className="filter-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onToggle} />
            <motion.aside className="filter-sidebar"
              initial={{ x: -300, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -300, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }} id="filter-sidebar">
              <div className="filter-header">
                <h3><SlidersHorizontal size={18} /> Filters</h3>
                <div className="filter-header-right">
                  {activeCount > 0 && <button className="clear-all-btn" onClick={clearAll}>Clear all</button>}
                  <button className="filter-close-mobile" onClick={onToggle}><X size={20} /></button>
                </div>
              </div>

              <div className="filter-scroll">
                {/* Urgency */}
                <FilterSection title="Urgency" icon={AlertTriangle} sectionKey="urgency">
                  <div className="filter-options">
                    {urgencyOptions.map(opt => (
                      <label key={opt} className={`filter-option ${filters.urgency === opt ? 'active' : ''}`}>
                        <input type="radio" name="urgency" checked={filters.urgency === opt} onChange={() => handleChange('urgency', opt)} />
                        <span className="option-radio" />
                        <span>{opt === 'HIGH' ? '🔴 High' : opt === 'MEDIUM' ? '🟡 Medium' : '🟢 Low'}</span>
                      </label>
                    ))}
                  </div>
                </FilterSection>

                {/* Department */}
                <FilterSection title="Department" icon={Building2} sectionKey="department">
                  <div className="skill-chips-filter">
                    {departments.map(dept => (
                      <button key={dept}
                        className={`skill-chip-btn ${filters.department === dept ? 'active' : ''}`}
                        onClick={() => handleChange('department', dept)}>
                        {dept}
                      </button>
                    ))}
                  </div>
                </FilterSection>

                {/* Job Type */}
                <FilterSection title="Job Type" icon={Briefcase} sectionKey="jobType">
                  <div className="filter-options">
                    {jobTypes.map(type => (
                      <label key={type} className={`filter-option ${filters.jobType === type ? 'active' : ''}`}>
                        <input type="radio" name="jobType" checked={filters.jobType === type} onChange={() => handleChange('jobType', type)} />
                        <span className="option-radio" />
                        <span style={{ textTransform: 'capitalize' }}>{type}</span>
                      </label>
                    ))}
                  </div>
                </FilterSection>

                {/* Vacancy Size */}
                <FilterSection title="Vacancy Size" icon={Users} sectionKey="vacancies">
                  <div className="filter-options">
                    {vacancyRanges.map(range => (
                      <label key={range} className={`filter-option ${filters.vacancyRange === range ? 'active' : ''}`}>
                        <input type="radio" name="vacancyRange" checked={filters.vacancyRange === range} onChange={() => handleChange('vacancyRange', range)} />
                        <span className="option-radio" />
                        <span>{range} openings</span>
                      </label>
                    ))}
                  </div>
                </FilterSection>

                {/* Location Search */}
                <FilterSection title="Location" icon={MapPin} sectionKey="contact">
                  <div className="filter-search-input">
                    <MapPin size={14} />
                    <input type="text" placeholder="Filter by location..." value={filters.location || ''} onChange={handleLocationChange} />
                  </div>
                  <div className="filter-options" style={{ marginTop: '8px' }}>
                    <label className={`filter-option ${filters.hasContact === 'yes' ? 'active' : ''}`}>
                      <input type="radio" name="hasContact" checked={filters.hasContact === 'yes'} onChange={() => handleContactFilter('yes')} />
                      <span className="option-radio" />
                      <span>Has Contact Info</span>
                    </label>
                  </div>
                </FilterSection>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
