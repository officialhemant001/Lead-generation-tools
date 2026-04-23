"""
AI Hiring Intelligence Engine
Extracts structured hiring data from raw post/job text using
regex patterns, NLP heuristics, and keyword classification.
"""
import re
from collections import Counter


# ============================================================
# PATTERN LIBRARIES
# ============================================================

# Job title extraction patterns
JOB_TITLE_PATTERNS = [
    r'(?:hiring|looking for|need|required|wanted|seeking|opening for|position[:\s]+)\s*(?:a |an )?([\w\s/\-\+\#\.]{3,50}?)(?:\s*(?:with|having|in|at|for|–|-|\.|,|\n|$))',
    r'(?:role|position|vacancy|opening)[:\s]+\s*([\w\s/\-\+\#\.]{3,50}?)(?:\s*(?:at|in|for|–|-|\.|,|\n|$))',
    r'(?:join us as|join as|we need)\s+(?:a |an )?([\w\s/\-\+\#\.]{3,50}?)(?:\s*(?:with|having|in|at|–|-|\.|,|\n|$))',
]

# Vacancy count extraction
VACANCY_PATTERNS = [
    r'(\d+)\s*\+?\s*(?:openings?|positions?|vacancies|roles?|candidates?|people|employees?|developers?|engineers?|designers?|resources?)',
    r'(?:hiring|need|require|looking for)\s*(\d+)\s*\+?\s*(?:\w+)',
    r'(?:bulk|mass)\s*hiring\s*(?:of\s*)?(\d+)',
    r'(\d{2,})\s*\+?\s*(?:hiring|recruitment)',
]

# Salary extraction
SALARY_PATTERNS = [
    r'(?:salary|ctc|compensation|pay|package)[:\s]*(?:₹|rs\.?|inr)?\s*([\d,\.]+\s*(?:k|K|lpa|LPA|lac|lakh|cr|crore|per month|p\.m\.|pm|per annum|pa)?(?:\s*[-–to]+\s*(?:₹|rs\.?|inr)?\s*[\d,\.]+\s*(?:k|K|lpa|LPA|lac|lakh|cr|crore|per month|p\.m\.|pm|per annum|pa)?)?)',
    r'(?:₹|rs\.?|inr|\$|usd)\s*([\d,\.]+\s*(?:k|K|lpa|LPA|lac|lakh|cr|crore|per month|p\.m\.|pm|per annum|pa)?(?:\s*[-–to]+\s*(?:₹|rs\.?|inr|\$|usd)?\s*[\d,\.]+\s*(?:k|K|lpa|LPA|lac|lakh|cr|crore|per month|p\.m\.|pm|per annum|pa)?)?)',
    r'\$([\d,]+(?:\s*[-–to]+\s*\$?[\d,]+)?)\s*(?:per year|annually|/yr|/year|k)',
]

# Experience extraction
EXPERIENCE_PATTERNS = [
    r'(\d+)\s*[-–to]+\s*(\d+)\s*(?:years?|yrs?)\s*(?:of\s*)?(?:experience|exp)?',
    r'(\d+)\s*\+?\s*(?:years?|yrs?)\s*(?:of\s*)?(?:experience|exp)',
    r'(?:experience|exp)[:\s]*(\d+)\s*[-–to]+\s*(\d+)\s*(?:years?|yrs?)',
    r'(?:fresher|freshers?|entry.?level|0.?experience)',
]

# Location extraction
LOCATION_PATTERNS = [
    r'(?:location|based in|located at|work from|office in|city)[:\s]*([\w\s,]{3,40}?)(?:\s*(?:\.|,|\n|$|–|-))',
    r'(?:bangalore|bengaluru|mumbai|delhi|noida|gurgaon|gurugram|hyderabad|chennai|pune|kolkata|ahmedabad|jaipur|lucknow|chandigarh|indore|kochi|coimbatore)',
    r'(?:new york|san francisco|london|dubai|singapore|toronto|sydney|berlin|amsterdam|austin|seattle|chicago|boston|los angeles|remote)',
]

# Department classification keywords
DEPARTMENT_MAP = {
    'IT': ['developer', 'engineer', 'software', 'programming', 'coding', 'tech', 'devops', 'sre', 'backend', 'frontend', 'fullstack', 'full stack', 'data', 'cloud', 'ml', 'ai', 'machine learning'],
    'Marketing': ['marketing', 'seo', 'sem', 'social media', 'content', 'digital marketing', 'brand', 'advertising', 'growth'],
    'HR': ['hr', 'human resource', 'recruitment', 'talent acquisition', 'people operations'],
    'Design': ['design', 'ui', 'ux', 'graphic', 'visual', 'creative', 'figma', 'photoshop'],
    'Sales': ['sales', 'business development', 'bd', 'account executive', 'account manager', 'revenue'],
    'Finance': ['finance', 'accounting', 'ca', 'chartered accountant', 'audit', 'tax', 'payroll'],
    'Operations': ['operations', 'supply chain', 'logistics', 'warehouse', 'procurement'],
    'Support': ['support', 'customer service', 'helpdesk', 'customer success'],
    'Management': ['manager', 'director', 'vp', 'head', 'lead', 'chief', 'cto', 'ceo', 'coo'],
}

# Skills extraction keywords
TECH_SKILLS = [
    'python', 'java', 'javascript', 'react', 'angular', 'vue', 'node.js', 'nodejs',
    'django', 'flask', 'fastapi', 'spring', '.net', 'c#', 'c++', 'go', 'golang',
    'rust', 'ruby', 'php', 'laravel', 'swift', 'kotlin', 'flutter', 'react native',
    'typescript', 'html', 'css', 'sass', 'tailwind', 'bootstrap',
    'sql', 'mysql', 'postgresql', 'mongodb', 'redis', 'elasticsearch',
    'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'terraform',
    'git', 'jenkins', 'ci/cd', 'linux', 'bash',
    'machine learning', 'deep learning', 'nlp', 'computer vision', 'tensorflow', 'pytorch',
    'power bi', 'tableau', 'excel', 'figma', 'adobe', 'photoshop', 'illustrator',
    'salesforce', 'sap', 'oracle', 'jira', 'agile', 'scrum',
    'video editing', 'premiere pro', 'after effects', 'final cut',
    'wordpress', 'shopify', 'magento', 'woocommerce',
]

# Urgency signal words
URGENCY_HIGH_KEYWORDS = [
    'urgent', 'urgently', 'immediate', 'immediately', 'asap', 'right away',
    'today', 'walk-in', 'walkin', 'walk in', 'joining asap', 'immediate joiner',
    'immediate joining', 'start immediately', 'quick hire',
]

URGENCY_MEDIUM_KEYWORDS = [
    'hiring', 'looking for', 'opening', 'vacancy', 'required', 'needed',
]

# Category detection
CATEGORY_MAP = {
    'internship': ['intern', 'internship', 'trainee', 'apprentice', 'summer intern'],
    'freelance': ['freelance', 'freelancer', 'gig', 'project based', 'project-based'],
    'contract': ['contract', 'contractual', 'temporary', 'temp position'],
    'job': ['full time', 'full-time', 'permanent', 'regular', 'fte'],
}


# ============================================================
# EXTRACTION FUNCTIONS
# ============================================================

def extract_job_title(text):
    """Extract the job title/role being hired for."""
    for pattern in JOB_TITLE_PATTERNS:
        match = re.search(pattern, text, re.IGNORECASE)
        if match:
            title = match.group(1).strip()
            # Clean up
            title = re.sub(r'\s+', ' ', title)
            if 3 <= len(title) <= 60 and not title.lower().startswith(('the ', 'a ', 'an ')):
                return title.title()
    return ''


def extract_vacancies(text):
    """Extract the number of vacancies/positions available."""
    for pattern in VACANCY_PATTERNS:
        match = re.search(pattern, text, re.IGNORECASE)
        if match:
            try:
                return int(match.group(1))
            except (ValueError, IndexError):
                continue

    # Check for general bulk hiring indicators
    if re.search(r'bulk\s*hiring|mass\s*hiring|multiple\s*(?:openings|positions|vacancies)', text, re.IGNORECASE):
        return 10  # Estimate for bulk hiring

    return 0


def extract_salary(text):
    """Extract salary information."""
    for pattern in SALARY_PATTERNS:
        match = re.search(pattern, text, re.IGNORECASE)
        if match:
            return match.group(1).strip()
    return ''


def extract_experience(text):
    """Extract experience requirement."""
    # Check for fresher first
    if re.search(r'fresher|freshers?|0\s*[-–]\s*1\s*year|entry.?level|no\s*experience', text, re.IGNORECASE):
        return 'Fresher / Entry Level'

    # Range pattern: 2-5 years
    match = re.search(r'(\d+)\s*[-–to]+\s*(\d+)\s*(?:years?|yrs?)', text, re.IGNORECASE)
    if match:
        return f"{match.group(1)}-{match.group(2)} years"

    # Single value: 3+ years
    match = re.search(r'(\d+)\s*\+?\s*(?:years?|yrs?)\s*(?:of\s*)?(?:experience|exp)?', text, re.IGNORECASE)
    if match:
        return f"{match.group(1)}+ years"

    return ''


def extract_location(text):
    """Extract job location."""
    # Check for explicit location mentions
    for pattern in LOCATION_PATTERNS[:1]:  # Label-based pattern
        match = re.search(pattern, text, re.IGNORECASE)
        if match:
            loc = match.group(1).strip().rstrip('.')
            if len(loc) > 2:
                return loc.title()

    # Check for known cities
    known_cities = {
        'bangalore': 'Bangalore', 'bengaluru': 'Bangalore',
        'mumbai': 'Mumbai', 'delhi': 'Delhi', 'new delhi': 'New Delhi',
        'noida': 'Noida', 'gurgaon': 'Gurgaon', 'gurugram': 'Gurugram',
        'hyderabad': 'Hyderabad', 'chennai': 'Chennai', 'pune': 'Pune',
        'kolkata': 'Kolkata', 'ahmedabad': 'Ahmedabad', 'jaipur': 'Jaipur',
        'lucknow': 'Lucknow', 'chandigarh': 'Chandigarh', 'indore': 'Indore',
        'kochi': 'Kochi', 'coimbatore': 'Coimbatore',
        'new york': 'New York', 'san francisco': 'San Francisco',
        'london': 'London', 'dubai': 'Dubai', 'singapore': 'Singapore',
        'toronto': 'Toronto', 'sydney': 'Sydney', 'berlin': 'Berlin',
        'amsterdam': 'Amsterdam', 'austin': 'Austin', 'seattle': 'Seattle',
        'chicago': 'Chicago', 'boston': 'Boston', 'los angeles': 'Los Angeles',
    }

    text_lower = text.lower()
    found = []
    for city_key, city_name in known_cities.items():
        if city_key in text_lower:
            found.append(city_name)

    if found:
        return ', '.join(found[:3])

    # Check for remote
    if re.search(r'\bremote\b|\bwork from home\b|\bwfh\b', text, re.IGNORECASE):
        return 'Remote'

    return ''


def extract_department(text):
    """Classify the department based on keywords."""
    text_lower = text.lower()
    scores = {}

    for dept, keywords in DEPARTMENT_MAP.items():
        score = sum(1 for kw in keywords if kw in text_lower)
        if score > 0:
            scores[dept] = score

    if scores:
        return max(scores, key=scores.get)
    return ''


def extract_skills(text):
    """Extract technical/professional skills mentioned."""
    text_lower = text.lower()
    found = []

    for skill in TECH_SKILLS:
        # Use word boundary for short skills
        if len(skill) <= 3:
            if re.search(r'\b' + re.escape(skill) + r'\b', text_lower):
                found.append(skill.upper() if len(skill) <= 3 else skill.title())
        else:
            if skill in text_lower:
                found.append(skill.title() if not skill.startswith('.') else skill)

    return list(dict.fromkeys(found))[:10]  # Deduplicate, max 10


def detect_urgency(text):
    """Detect hiring urgency level."""
    text_lower = text.lower()

    for kw in URGENCY_HIGH_KEYWORDS:
        if kw in text_lower:
            return 'HIGH'

    for kw in URGENCY_MEDIUM_KEYWORDS:
        if kw in text_lower:
            return 'MEDIUM'

    return 'LOW'


def detect_category(text):
    """Detect job category (job, internship, freelance, contract)."""
    text_lower = text.lower()

    for category, keywords in CATEGORY_MAP.items():
        for kw in keywords:
            if kw in text_lower:
                return category

    return 'job'


def generate_summary(text):
    """Generate a concise AI summary of the post."""
    if not text:
        return ''

    # Get first 2-3 meaningful sentences
    sentences = re.split(r'[.!?\n]+', text)
    meaningful = [s.strip() for s in sentences if len(s.strip()) > 20]

    summary = '. '.join(meaningful[:3])
    if len(summary) > 250:
        summary = summary[:247] + '...'

    return summary


def calculate_score(lead_data):
    """
    Calculate AI relevance/quality score (0-100).
    Weighted scoring based on multiple signals.
    """
    score = 30  # Base score (it passed the filter, so it's somewhat relevant)

    text = lead_data.get('text', '').lower()

    # Hiring intent (+20 max)
    hiring_terms = ['hiring', 'looking for', 'we need', 'needed', 'vacancy', 'opening',
                    'apply', 'join us', 'join our team', 'we are hiring']
    intent_hits = sum(1 for t in hiring_terms if t in text)
    score += min(intent_hits * 5, 20)

    # Contact info bonus (+15 max)
    if lead_data.get('emails'):
        score += 10
    if lead_data.get('phones'):
        score += 5

    # Vacancy mentioned (+10)
    if lead_data.get('vacancies', 0) > 0:
        score += 10

    # Skills mentioned (+10)
    if lead_data.get('skills_required'):
        score += min(len(lead_data['skills_required']) * 2, 10)

    # Salary mentioned (+5)
    if lead_data.get('salary'):
        score += 5

    # Urgency bonus (+10)
    if lead_data.get('urgency') == 'HIGH':
        score += 10
    elif lead_data.get('urgency') == 'MEDIUM':
        score += 5

    # Engagement bonus (+5)
    likes = lead_data.get('engagement_likes', 0)
    if likes > 50:
        score += 5
    elif likes > 10:
        score += 3

    return min(score, 99)


# ============================================================
# MAIN PROCESSING FUNCTION
# ============================================================

def process_with_ai(results):
    """
    Main AI processing pipeline.
    Takes raw filtered results and extracts structured hiring intelligence.
    Returns enriched lead data ready for the frontend.
    """
    processed = []

    for item in results:
        text = item.get('text', '') or ''

        # Extract all structured data
        lead_data = {
            # Source info
            'source': item.get('source', 'linkedin'),
            'post_url': item.get('post_url', ''),
            'url': item.get('post_url', ''),

            # Company / HR info
            'company': item.get('author_name', '') or item.get('company_name', ''),
            'hr_name': item.get('author_name', ''),
            'hr_profile_url': item.get('author_url', ''),

            # Extracted fields
            'job_title': item.get('job_title', '') or extract_job_title(text),
            'vacancies': extract_vacancies(text),
            'department': extract_department(text),
            'location': item.get('location', '') or extract_location(text),
            'salary': item.get('salary', '') or extract_salary(text),
            'experience_required': extract_experience(text),
            'skills_required': extract_skills(text),
            'category': detect_category(text),

            # Content
            'description': text,
            'ai_summary': generate_summary(text),

            # Contact
            'emails': item.get('extracted_emails', []),
            'phones': item.get('extracted_phones', []),

            # Links
            'apply_link': item.get('apply_link', '') or item.get('post_url', ''),

            # Engagement
            'engagement_likes': item.get('likes', 0),
            'engagement_comments': item.get('comments', 0),

            # Intelligence
            'urgency': detect_urgency(text),
            'posted_date': item.get('published_at', ''),
        }

        # Calculate AI score based on all extracted data
        lead_data['ai_score'] = calculate_score(lead_data)

        processed.append(lead_data)

    # Sort by score descending
    processed.sort(key=lambda x: x.get('ai_score', 0), reverse=True)

    return processed
