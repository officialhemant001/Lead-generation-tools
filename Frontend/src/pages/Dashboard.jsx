import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, LayoutGrid, List, Download, Table2 } from 'lucide-react';
import AISearchBar from '../components/AISearchBar';
import JobCard from '../components/JobCard';
import FilterSidebar from '../components/FilterSidebar';
import JobDetailsModal from '../components/JobDetailsModal';
import StatsBar from '../components/StatsBar';
import ResultsTable from '../components/ResultsTable';
import { JobCardSkeleton } from '../components/SkeletonLoader';
import { searchJobs, exportLeads, saveLead } from '../services/api';
import './Dashboard.css';

export default function Dashboard() {
  const location = useLocation();
  const [jobs, setJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(window.innerWidth > 1024);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // grid, list, table
  const [selectedIds, setSelectedIds] = useState([]);
  const [searchError, setSearchError] = useState('');
  const [filters, setFilters] = useState({
    urgency: '', department: '', jobType: '', vacancyRange: '', location: '', hasContact: '',
  });

  // Apply client-side filters
  useEffect(() => {
    let result = [...jobs];

    if (filters.urgency) {
      result = result.filter(j => j.urgency === filters.urgency);
    }
    if (filters.department) {
      result = result.filter(j => j.department === filters.department);
    }
    if (filters.jobType) {
      result = result.filter(j => j.category === filters.jobType);
    }
    if (filters.location) {
      const loc = filters.location.toLowerCase();
      result = result.filter(j => (j.location || '').toLowerCase().includes(loc));
    }
    if (filters.hasContact === 'yes') {
      result = result.filter(j => (j.emails?.length > 0) || (j.phones?.length > 0));
    }
    if (filters.vacancyRange) {
      const [min, max] = filters.vacancyRange === '100+'
        ? [100, Infinity]
        : filters.vacancyRange.split('-').map(Number);
      result = result.filter(j => j.vacancies >= min && j.vacancies <= (max || Infinity));
    }

    setFilteredJobs(result);
  }, [jobs, filters]);

  // Fetch data from API
  const fetchJobs = async (query) => {
    if (!query?.trim()) return;
    setLoading(true);
    setSearchError('');
    try {
      const results = await searchJobs({ query });
      setJobs(results);
      if (results.length === 0) {
        setSearchError('No hiring leads found. Try a different search query or check your API keys.');
      }
    } catch (err) {
      console.error("Failed to fetch jobs:", err);
      setSearchError(err.response?.data?.error || 'Search failed. Make sure the backend is running.');
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (location.state?.query) {
      setSearchQuery(location.state.query);
      fetchJobs(location.state.query);
    }
  }, [location.state]);

  const handleSearch = (query) => {
    setSearchQuery(query);
    setSelectedIds([]);
    fetchJobs(query);
  };

  const handleExport = async () => {
    const toExport = selectedIds.length > 0
      ? filteredJobs.filter(j => selectedIds.includes(j.id))
      : filteredJobs;
    if (toExport.length === 0) return;
    try {
      await exportLeads(toExport);
    } catch (err) {
      console.error("Failed to export:", err);
    }
  };

  const handleSaveLead = async (job) => {
    try {
      await saveLead({
        source: job.source,
        company: job.company,
        job_title: job.jobTitle || job.title,
        hr_name: job.hrName,
        hr_profile_url: job.hrProfileUrl,
        vacancies: job.vacancies,
        department: job.department,
        location: job.location,
        salary: job.salary,
        experience_required: job.experience,
        skills_required: job.skills,
        description: job.description,
        url: job.url,
        post_url: job.url,
        apply_link: job.applyLink,
        urgency: job.urgency,
        ai_score: job.aiScore,
        ai_summary: job.aiSummary,
        emails: job.emails,
        phones: job.phones,
        category: job.category,
        posted_date: job.postedDate,
        engagement_likes: job.likes,
        engagement_comments: job.comments,
      });
      alert('Lead saved successfully!');
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to save lead';
      alert(msg);
    }
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  const openJobDetails = (job) => {
    setSelectedJob(job);
    setModalOpen(true);
  };

  const toggleSelect = (id) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const selectAll = (select) => {
    setSelectedIds(select ? filteredJobs.map(j => j.id) : []);
  };

  return (
    <div className="dashboard-page">
      {/* Search Header */}
      <div className="dashboard-search-header">
        <div className="container">
          <AISearchBar onSearch={handleSearch} />
        </div>
      </div>

      {/* Stats Bar */}
      {filteredJobs.length > 0 && (
        <div className="container">
          <StatsBar jobs={filteredJobs} />
        </div>
      )}

      {/* Main Content */}
      <div className="dashboard-content container">
        {/* Filters */}
        <FilterSidebar
          filters={filters}
          onFilterChange={handleFilterChange}
          isOpen={filtersOpen}
          onToggle={() => setFiltersOpen(!filtersOpen)}
        />

        {/* Job Feed */}
        <main className="job-feed">
          {/* Feed Header */}
          <div className="feed-header">
            <div className="feed-info">
              <h2>
                {searchQuery ? (
                  <>Results for "<span className="gradient-text">{searchQuery}</span>"</>
                ) : (
                  <>Search for <span className="gradient-text">Hiring Leads</span></>
                )}
              </h2>
              <span className="feed-count">
                {filteredJobs.length} leads found
                {selectedIds.length > 0 && ` · ${selectedIds.length} selected`}
              </span>
            </div>
            <div className="feed-controls">
              <button
                className="btn-primary export-btn"
                onClick={handleExport}
                disabled={filteredJobs.length === 0 || loading}
                id="export-btn"
              >
                <Download size={16} />
                Export {selectedIds.length > 0 ? `(${selectedIds.length})` : 'All'}
              </button>
              <div className="view-toggle">
                <button className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                  onClick={() => setViewMode('grid')} aria-label="Grid view">
                  <LayoutGrid size={16} />
                </button>
                <button className={`view-btn ${viewMode === 'table' ? 'active' : ''}`}
                  onClick={() => setViewMode('table')} aria-label="Table view">
                  <Table2 size={16} />
                </button>
              </div>
            </div>
          </div>

          {/* Error State */}
          {searchError && !loading && (
            <motion.div className="search-error" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <span className="error-icon">⚠️</span>
              <p>{searchError}</p>
            </motion.div>
          )}

          {/* Job Cards / Table */}
          {loading ? (
            <JobCardSkeleton count={6} />
          ) : filteredJobs.length > 0 ? (
            viewMode === 'table' ? (
              <ResultsTable
                jobs={filteredJobs}
                onJobClick={openJobDetails}
                selectedIds={selectedIds}
                onToggleSelect={toggleSelect}
                onSelectAll={selectAll}
              />
            ) : (
              <div className={`job-grid ${viewMode}`}>
                {filteredJobs.map((job, i) => (
                  <JobCard key={job.id} job={job} onClick={openJobDetails} onSave={handleSaveLead} index={i} />
                ))}
              </div>
            )
          ) : !searchError && searchQuery && (
            <motion.div className="empty-state" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="empty-icon">🔍</div>
              <h3>No leads match your filters</h3>
              <p>Try adjusting your filters or search query</p>
            </motion.div>
          )}

          {/* Initial State */}
          {!loading && !searchQuery && jobs.length === 0 && (
            <motion.div className="empty-state initial" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="empty-icon">
                <Sparkles size={48} />
              </div>
              <h3>Search for Hiring Intelligence</h3>
              <p>Try queries like "React developer hiring", "SQL developer jobs", "bulk hiring company"</p>
            </motion.div>
          )}
        </main>
      </div>

      {/* Job Details Modal */}
      <JobDetailsModal
        job={selectedJob}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveLead}
      />
    </div>
  );
}
