// AI Intelligence Layer — ported from Lead/static/js/ai.js
// Local scoring, tagging, summarization (no API key needed)

// Hiring signal patterns — from ai.js line 112-125
const HIRING_PATTERNS = [
  /we(?:'re| are) hiring/i,
  /looking for (a |an )?[\w\s]+/i,
  /join (our|the) team/i,
  /open position/i,
  /job opening/i,
  /apply (now|today|below)/i,
  /send (your |a )?resume/i,
  /dm (me|us)/i,
  /drop (your |a )?cv/i,
  /exciting opportunity/i,
];

export function detectHiringIntent(text) {
  return HIRING_PATTERNS.some(p => p.test(text));
}

// Local relevance scoring — from ai.js line 44-79
export function localScore(item, userIntent) {
  let score = 50;
  const text = ((item.fullText || item.snippet || '') + ' ' + (item.title || '')).toLowerCase();
  const intent = (userIntent || '').toLowerCase();

  // Intent keyword match
  const intentWords = intent.split(/\s+/).filter(w => w.length > 3);
  intentWords.forEach(w => { if (text.includes(w)) score += 8; });

  // Hiring signal detection
  const hiringTerms = ['hiring', 'looking for', 'we need', 'needed', 'vacancy', 'opening', 'apply', 'join us', 'urgent', 'immediate'];
  hiringTerms.forEach(t => { if (text.includes(t)) score += 12; });

  // Contact info bonus
  if (item.emails?.length) score += 10;
  if (item.phones?.length) score += 8;

  return Math.min(Math.round(score), 99);
}

// Local tags — from ai.js line 82-100
export function localTags(item) {
  const text = ((item.fullText || item.snippet || '') + ' ' + (item.title || '')).toLowerCase();
  const tags = [];

  if (/hiring|we are hiring|looking for|vacancy|opening/i.test(text)) tags.push('hiring');
  if (/job|position|role|apply/i.test(text)) tags.push('job');
  if (/remote|work from home|wfh/i.test(text)) tags.push('remote');
  if (/freelance|contract|part.time/i.test(text)) tags.push('freelance');
  if (/urgent|asap|immediate/i.test(text)) tags.push('urgent');
  if (item.emails?.length || item.phones?.length) tags.push('has-contact');

  return [...new Set(tags)];
}

// Local summary — from ai.js line 103-108
export function localSummary(item) {
  const text = item.fullText || item.snippet || item.title || '';
  if (!text) return '';
  const sentences = text.match(/[^.!?]+[.!?]*/g) || [];
  return sentences.slice(0, 2).join(' ').trim().slice(0, 200);
}

// Process all results with local AI — from ai.js line 128-136
export function processResults(items, userIntent) {
  return items.map(item => ({
    ...item,
    aiScore: localScore(item, userIntent),
    aiTags: localTags(item),
    aiSummary: localSummary(item),
    hiringIntent: detectHiringIntent(item.fullText || item.snippet || ''),
  }));
}

// Ranking helpers — from ai.js line 196-214
export function rankByScore(items) {
  return [...items].sort((a, b) => (b.aiScore || 0) - (a.aiScore || 0));
}

export function rankByDate(items) {
  return [...items].sort((a, b) => {
    const da = a.dateLabel ? new Date(a.dateLabel) : new Date(0);
    const db = b.dateLabel ? new Date(b.dateLabel) : new Date(0);
    return db - da;
  });
}

// Score color — from ai.js line 233-238
export function scoreColor(score) {
  if (score >= 85) return '#10b981';
  if (score >= 70) return '#6366f1';
  if (score >= 50) return '#f59e0b';
  return '#94a3b8';
}

// Format date — from ai.js line 217-230
export function formatDate(dateStr) {
  if (!dateStr) return '';
  try {
    const date = new Date(dateStr);
    if (isNaN(date)) return dateStr;
    const diff = Math.floor((Date.now() - date) / 86400000);
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Yesterday';
    if (diff < 7) return `${diff}d ago`;
    if (diff < 30) return `${Math.floor(diff / 7)}w ago`;
    if (diff < 365) return `${Math.floor(diff / 30)}mo ago`;
    return date.toLocaleDateString();
  } catch (e) { return dateStr; }
}

// Parse natural language query into structured filters
export function parseNaturalQuery(query) {
  const lower = query.toLowerCase();
  const filters = {};

  // Skills detection
  const skills = ['react', 'python', 'node.js', 'typescript', 'aws', 'docker', 'vue.js', 'angular', 'java', 'go', 'rust', 'machine learning', 'ui/ux', 'devops', 'kubernetes', 'graphql', 'postgresql', 'mongodb'];
  filters.skills = skills.filter(s => lower.includes(s));

  // Work mode
  if (/remote/i.test(lower)) filters.mode = 'remote';
  else if (/hybrid/i.test(lower)) filters.mode = 'hybrid';
  else if (/onsite|on-site|on site/i.test(lower)) filters.mode = 'onsite';

  // Job type
  if (/freelance/i.test(lower)) filters.jobtype = 'freelance';
  else if (/contract/i.test(lower)) filters.jobtype = 'contract';
  else if (/part.time/i.test(lower)) filters.jobtype = 'part time';
  else if (/intern/i.test(lower)) filters.jobtype = 'internship';
  else if (/full.time/i.test(lower)) filters.jobtype = 'full time';

  // Experience
  const expMatch = lower.match(/(\d+)\s*(?:years?|yrs?)/);
  if (expMatch) filters.experience = `${expMatch[1]}+ years`;

  // Country/location
  const countries = { 'india': 'India', 'usa': 'United States', 'us': 'United States', 'uk': 'United Kingdom', 'uae': 'UAE Dubai', 'dubai': 'UAE Dubai', 'singapore': 'Singapore', 'australia': 'Australia', 'canada': 'Canada', 'germany': 'Germany', 'delhi': 'India', 'mumbai': 'India', 'bangalore': 'India', 'san francisco': 'United States', 'new york': 'United States' };
  Object.entries(countries).forEach(([key, val]) => {
    if (lower.includes(key)) filters.country = val;
  });

  return filters;
}
