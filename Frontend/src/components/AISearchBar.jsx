import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Sparkles, X, Loader2, MapPin, Clock, Code, DollarSign } from 'lucide-react';
import './AISearchBar.css';

const sampleQueries = [
  'React developer jobs in San Francisco with 3 years experience',
  'Remote Python engineer salary above $150k',
  'Entry level UI/UX designer positions',
  'Full stack developer Node.js and React hybrid',
  'Machine learning engineer at startups',
];

export default function AISearchBar({ onSearch, size = 'default', autoFocus = false }) {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [parsedFilters, setParsedFilters] = useState([]);
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    if (autoFocus && inputRef.current) inputRef.current.focus();
  }, [autoFocus]);

  useEffect(() => {
    const interval = setInterval(() => {
      setPlaceholderIndex(prev => (prev + 1) % sampleQueries.length);
    }, 3500);
    return () => clearInterval(interval);
  }, []);

  const parseQuery = (q) => {
    const filters = [];
    const lower = q.toLowerCase();
    
    // Skills
    const skills = ['react', 'python', 'node.js', 'typescript', 'aws', 'docker', 'vue.js', 'machine learning', 'ui/ux'];
    skills.forEach(s => {
      if (lower.includes(s)) filters.push({ type: 'skill', value: s, icon: 'code' });
    });

    // Location
    const locations = ['san francisco', 'new york', 'austin', 'seattle', 'chicago', 'los angeles', 'boston', 'denver', 'miami', 'delhi', 'remote'];
    locations.forEach(l => {
      if (lower.includes(l)) filters.push({ type: 'location', value: l, icon: 'location' });
    });

    // Experience
    const expMatch = lower.match(/(\d+)\s*(?:years?|yrs?)/);
    if (expMatch) {
      filters.push({ type: 'experience', value: `${expMatch[1]}+ years`, icon: 'clock' });
    }

    // Salary
    const salaryMatch = lower.match(/\$(\d+)k?/i);
    if (salaryMatch) {
      filters.push({ type: 'salary', value: `$${salaryMatch[1]}k+`, icon: 'dollar' });
    }

    return filters;
  };

  const handleSearch = async () => {
    if (!query.trim()) return;
    
    setIsSearching(true);
    const filters = parseQuery(query);
    setParsedFilters(filters);

    // Simulate AI processing
    await new Promise(resolve => setTimeout(resolve, 1200));
    setIsSearching(false);
    
    if (onSearch) onSearch(query, filters);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSearch();
  };

  const removeFilter = (index) => {
    setParsedFilters(prev => prev.filter((_, i) => i !== index));
  };

  const clearSearch = () => {
    setQuery('');
    setParsedFilters([]);
    if (inputRef.current) inputRef.current.focus();
  };

  const filterIcon = (type) => {
    switch (type) {
      case 'location': return <MapPin size={12} />;
      case 'clock': return <Clock size={12} />;
      case 'code': return <Code size={12} />;
      case 'dollar': return <DollarSign size={12} />;
      default: return <Sparkles size={12} />;
    }
  };

  return (
    <div className={`ai-search-wrapper ${size} ${focused ? 'focused' : ''}`} id="ai-search-bar">
      <div className="ai-search-container glass">
        <div className="search-input-row">
          <div className="search-icon-wrapper">
            {isSearching ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              >
                <Loader2 size={20} className="search-loading-icon" />
              </motion.div>
            ) : (
              <Sparkles size={20} className="search-ai-icon" />
            )}
          </div>
          <input
            ref={inputRef}
            type="text"
            className="search-input"
            placeholder={sampleQueries[placeholderIndex]}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setTimeout(() => setFocused(false), 200)}
            onKeyDown={handleKeyDown}
            id="ai-search-input"
          />
          {query && (
            <button className="search-clear" onClick={clearSearch} aria-label="Clear search">
              <X size={16} />
            </button>
          )}
          <button
            className="search-submit btn-primary"
            onClick={handleSearch}
            disabled={isSearching || !query.trim()}
            id="ai-search-submit"
          >
            {isSearching ? 'Analyzing...' : <><Search size={16} /> Search</>}
          </button>
        </div>

        {/* Parsed Filters Chips */}
        <AnimatePresence>
          {parsedFilters.length > 0 && (
            <motion.div
              className="parsed-filters"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
            >
              <span className="filter-label">
                <Sparkles size={13} /> AI Parsed:
              </span>
              {parsedFilters.map((filter, i) => (
                <motion.span
                  key={i}
                  className={`filter-chip ${filter.type}`}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  transition={{ delay: i * 0.06 }}
                >
                  {filterIcon(filter.icon)}
                  {filter.value}
                  <button onClick={() => removeFilter(i)} className="chip-remove" aria-label="Remove filter">
                    <X size={10} />
                  </button>
                </motion.span>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* AI Badge */}
      <div className="ai-badge">
        <Sparkles size={12} />
        <span>Powered by AI — Natural language search</span>
      </div>
    </div>
  );
}
