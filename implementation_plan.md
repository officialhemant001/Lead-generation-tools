# Real-Time Hiring & Lead Intelligence Dashboard — Implementation Plan

## Current State Analysis

**Backend (Django)** — Partially working, good bones:
- ✅ JWT auth with `simplejwt` (signup + login)
- ✅ Apify LinkedIn scraping (working but needs enhancement)
- ✅ Basic filter service (keyword-based)
- ✅ Basic AI scoring (heuristic only — no real extraction)
- ✅ Excel export (minimal fields)
- ⚠️ SerpAPI service is a stub (returns hardcoded data)
- ⚠️ `accounts/models.py` has a broken `UserProfile` class (extends `OneToOneField` instead of `Model`)
- ⚠️ No `.env` file or `requirements.txt`
- ⚠️ No `__init__.py` in `services/` directories

**Frontend (React/Vite)** — Scaffold exists, but needs major rework:
- ✅ Routing, theme toggle, auth context already working
- ✅ Search bar, job cards, modal, filter sidebar exist
- ⚠️ Auth forms bypass the actual API (just do `login({ email })` without calling backend)
- ⚠️ Mock data (`mockJobs.js`) used on landing page — should use real API
- ⚠️ No hiring-specific intelligence display (HR name, vacancies, urgency, etc.)
- ⚠️ Export button is wired but the data fields are minimal

**"lead" folder** — Only `backend/apps/leads/` exists. Already integrated into the app structure. No separate standalone "lead" Django project found.

---

## User Review Required

> [!IMPORTANT]
> **API Keys Required**: The system needs `APIFY_TOKEN` (and optionally `SERPAPI_KEY`) in a `.env` file. Do you have these keys ready?

> [!IMPORTANT]  
> **Scraping Source Priority**: The current Apify actor is `harvestapi~linkedin-post-search`. Should I keep this actor, or do you have a preferred Apify actor ID? Also, should I implement the SerpAPI Indeed job scraper as well, or focus solely on LinkedIn?

> [!WARNING]
> **No Database Migrations Exist**: The current DB has no migration files. I'll run `makemigrations` and `migrate` during setup. Any existing `db.sqlite3` data will be preserved if the schema is compatible.

## Open Questions

1. **Apify Actor**: Confirm the LinkedIn scraping actor (`harvestapi~linkedin-post-search`) is correct and your Apify token has access to it.
2. **SerpAPI**: Should I implement the Indeed job scraper via SerpAPI (requires API key), or keep it as a future enhancement?
3. **AI Backend**: For intelligent data extraction (company name, HR name, vacancies, urgency, etc.), I'll use regex + NLP heuristics on the backend. Do you want me to also integrate an LLM API (e.g., OpenAI/Gemini) for smarter extraction, or keep it fully offline/free?

---

## Proposed Changes

### Phase 1: Project Cleanup & Configuration

#### [NEW] [.env](file:///c:/Users/heman/OneDrive/Documents/Lead%20generation/backend/.env)
Create environment file with placeholders for API keys:
```
APIFY_TOKEN=your_apify_token_here
SERPAPI_KEY=your_serpapi_key_here
SECRET_KEY=django-secure-random-key-here
DEBUG=True
```

#### [NEW] [requirements.txt](file:///c:/Users/heman/OneDrive/Documents/Lead%20generation/backend/requirements.txt)
Pin all Python dependencies:
```
django>=5.0
djangorestframework
djangorestframework-simplejwt
django-cors-headers
python-dotenv
requests
pandas
openpyxl
```

#### [MODIFY] [settings.py](file:///c:/Users/heman/OneDrive/Documents/Lead%20generation/backend/backend/settings.py)
- Move `SECRET_KEY` to `.env`
- Add `MEDIA_ROOT`/`MEDIA_URL` for resume uploads
- Add caching configuration (in-memory for now)

#### [DELETE] Mock data dependency
- Remove `Frontend/src/data/mockJobs.js` usage from Landing page (replace with static featured examples or API call)

---

### Phase 2: Backend Models & Serializers

#### [MODIFY] [accounts/models.py](file:///c:/Users/heman/OneDrive/Documents/Lead%20generation/backend/apps/accounts/models.py)
Fix broken `UserProfile` — create proper model:
```python
class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    resume = models.FileField(upload_to='resumes/', blank=True, null=True)
    skills = models.JSONField(default=list, blank=True)
    preferred_locations = models.JSONField(default=list, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
```

#### [NEW] [accounts/serializers.py](file:///c:/Users/heman/OneDrive/Documents/Lead%20generation/backend/apps/accounts/serializers.py)
Add DRF serializers for user profile and resume upload.

#### [MODIFY] [accounts/views.py](file:///c:/Users/heman/OneDrive/Documents/Lead%20generation/backend/apps/accounts/views.py)
- Add `ProfileView` (GET/PUT for profile data)
- Add `ResumeUploadView` (POST for resume file)
- Fix signup to return username in response correctly

#### [MODIFY] [accounts/urls.py](file:///c:/Users/heman/OneDrive/Documents/Lead%20generation/backend/apps/accounts/urls.py)
Add profile and resume upload endpoints.

#### [MODIFY] [leads/models.py](file:///c:/Users/heman/OneDrive/Documents/Lead%20generation/backend/apps/leads/models.py)
Expand `Lead` model with full hiring intelligence fields:
```python
class Lead(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    source = models.CharField(max_length=50)
    url = models.URLField()
    post_url = models.URLField(blank=True)
    company = models.CharField(max_length=255, blank=True)
    job_title = models.CharField(max_length=255, blank=True)
    hr_name = models.CharField(max_length=255, blank=True)
    hr_profile_url = models.URLField(blank=True)
    vacancies = models.IntegerField(default=0)
    department = models.CharField(max_length=100, blank=True)
    location = models.CharField(max_length=255, blank=True)
    salary = models.CharField(max_length=100, blank=True)
    experience_required = models.CharField(max_length=100, blank=True)
    skills_required = models.JSONField(default=list)
    description = models.TextField(blank=True)
    apply_link = models.URLField(blank=True)
    engagement_likes = models.IntegerField(default=0)
    engagement_comments = models.IntegerField(default=0)
    urgency = models.CharField(max_length=20, choices=[
        ('HIGH', 'High'), ('MEDIUM', 'Medium'), ('LOW', 'Low')
    ], default='MEDIUM')
    ai_score = models.IntegerField(default=0)
    ai_summary = models.TextField(blank=True)
    emails = models.JSONField(default=list)
    phones = models.JSONField(default=list)
    category = models.CharField(max_length=50, blank=True)  # Job, Internship, Freelance
    posted_date = models.CharField(max_length=100, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
```

#### [NEW] [leads/serializers.py](file:///c:/Users/heman/OneDrive/Documents/Lead%20generation/backend/apps/leads/serializers.py)
Full serializers for Lead and SearchHistory models.

---

### Phase 3: Scraping Services Enhancement

#### [MODIFY] [apify_service.py](file:///c:/Users/heman/OneDrive/Documents/Lead%20generation/backend/apps/scraping/services/apify_service.py)
Enhance to:
- Better error handling and timeout management
- Add result caching (cache by query for 30 minutes)
- Normalize raw Apify response into a consistent format
- Extract richer data from LinkedIn posts (author info, engagement metrics)

#### [MODIFY] [serpapi_service.py](file:///c:/Users/heman/OneDrive/Documents/Lead%20generation/backend/apps/scraping/services/serpapi_service.py)
Replace stub with real SerpAPI implementation (or graceful fallback if no key):
- Search Google Jobs via SerpAPI
- Normalize results to match the same schema as LinkedIn results
- Return empty list gracefully if no API key configured

#### [NEW] [scraping/services/__init__.py](file:///c:/Users/heman/OneDrive/Documents/Lead%20generation/backend/apps/scraping/services/__init__.py)
Add proper package init.

---

### Phase 4: AI Extraction & Intelligence

#### [MODIFY] [ai_service.py](file:///c:/Users/heman/OneDrive/Documents/Lead%20generation/backend/apps/scraping/services/ai_service.py)
Complete rewrite — this is the **core intelligence engine**:

```
process_with_ai(raw_results) → structured_leads[]
```

For each result, extract:
1. **Company Name** — from author info, text parsing
2. **Job Title** — regex patterns for "hiring [ROLE]", "looking for [ROLE]"
3. **HR Name** — from post author if it's a hiring post
4. **HR Profile URL** — from author URL
5. **Vacancies** — regex for "hiring 1000+", "multiple openings", numbers
6. **Department** — keyword classification (IT, Marketing, HR, etc.)
7. **Location** — location extraction from text
8. **Salary** — regex for salary patterns (LPA, per month, $X-Y)
9. **Experience** — regex for "X years", "fresher", "experienced"
10. **Skills** — keyword extraction from tech/skill lists
11. **Urgency** — HIGH/MEDIUM/LOW based on signal words
12. **Category** — Job/Internship/Freelance/Contract
13. **AI Summary** — First 2-3 meaningful sentences
14. **AI Score** — Weighted scoring based on all signals

#### [MODIFY] [filter_service.py](file:///c:/Users/heman/OneDrive/Documents/Lead%20generation/backend/apps/scraping/services/filter_service.py)
Enhance filtering:
- Add spam detection (promotional, irrelevant content)
- Better deduplication (fuzzy URL + content matching)
- Add more include/exclude keyword patterns
- Filter by hiring intent strength

---

### Phase 5: API Views & URLs

#### [MODIFY] [scraping/views.py](file:///c:/Users/heman/OneDrive/Documents/Lead%20generation/backend/apps/scraping/views.py)
Enhance `SearchView`:
- Add query caching (return cached results if same query within 30 mins)
- Combine LinkedIn + Indeed results
- Apply AI extraction pipeline
- Return fully structured data with all hiring fields
- Add pagination support

#### [MODIFY] [leads/views.py](file:///c:/Users/heman/OneDrive/Documents/Lead%20generation/backend/apps/leads/views.py)
- Add `SaveLeadView` (POST — save a lead to user's collection)
- Enhance `LeadView` to return all enriched fields
- Add delete lead functionality

#### [MODIFY] [export/services/export_service.py](file:///c:/Users/heman/OneDrive/Documents/Lead%20generation/backend/apps/export/services/export_service.py)
Enhance Excel export to include ALL structured fields:
- Company, Job Title, HR Name, HR Profile, Vacancies
- Department, Location, Salary, Experience, Skills
- Description, Apply Link, Post URL
- Urgency, AI Score, Category, Emails, Phones

#### [MODIFY] [backend/urls.py](file:///c:/Users/heman/OneDrive/Documents/Lead%20generation/backend/backend/urls.py)
Update URL routing to include all new endpoints:
```
/api/auth/login/
/api/auth/login/refresh/
/api/auth/signup/
/api/auth/profile/
/api/auth/resume/
/api/search/
/api/leads/           (GET saved leads)
/api/leads/save/      (POST save a lead)
/api/user/history/
/api/export/
```

---

### Phase 6: Frontend Rebuild

#### [MODIFY] [services/api.js](file:///c:/Users/heman/OneDrive/Documents/Lead%20generation/Frontend/src/services/api.js)
- Fix `searchJobs` to map ALL new fields from backend response
- Add `saveLead`, `deleteLead`, `uploadResume`, `getProfile`, `updateProfile` functions
- Add token refresh interceptor for expired JWT

#### [MODIFY] [context/AuthContext.jsx](file:///c:/Users/heman/OneDrive/Documents/Lead%20generation/Frontend/src/context/AuthContext.jsx)
- Fix login/signup to actually call the backend API (currently bypassed)
- Add saved leads state management
- Add profile data state

#### [MODIFY] [pages/Auth.jsx](file:///c:/Users/heman/OneDrive/Documents/Lead%20generation/Frontend/src/pages/Auth.jsx)
- Wire Login form to actual backend API call
- Wire Register form to actual backend API call
- Add proper error display

#### [MODIFY] [pages/Dashboard.jsx](file:///c:/Users/heman/OneDrive/Documents/Lead%20generation/Frontend/src/pages/Dashboard.jsx)
Major redesign to show hiring intelligence:
- Add **Stats Bar** at top (total results, high urgency count, average vacancies)
- Redesign job cards to show: Company, HR Name, Vacancies, Urgency badge, Department, Skills
- Add **Table View** option (alongside grid) with sortable columns
- Add urgency/location/department filters
- Wire Excel export with full data

#### [MODIFY] [components/JobCard.jsx](file:///c:/Users/heman/OneDrive/Documents/Lead%20generation/Frontend/src/components/JobCard.jsx)
Redesign to display hiring intelligence:
- Company Name + HR Name
- Job Title + Department
- Vacancy count badge
- Urgency indicator (🔴 HIGH / 🟡 MEDIUM / 🟢 LOW)
- Skills tags
- Location + Salary
- AI Score ring
- Save lead button

#### [MODIFY] [components/JobDetailsModal.jsx](file:///c:/Users/heman/OneDrive/Documents/Lead%20generation/Frontend/src/components/JobDetailsModal.jsx)
Full redesign with:
- All 15+ data fields displayed in organized sections
- HR contact section (name, profile link, emails, phones)
- Hiring intelligence section (vacancies, urgency, department)
- Full description with AI summary
- Apply link button
- Save lead + Export single lead buttons

#### [MODIFY] [components/FilterSidebar.jsx](file:///c:/Users/heman/OneDrive/Documents/Lead%20generation/Frontend/src/components/FilterSidebar.jsx)
Replace mock data filters with hiring-relevant filters:
- **Urgency**: High, Medium, Low
- **Location**: Text search
- **Department**: IT, Marketing, HR, Finance, etc.
- **Job Type**: Full-time, Part-time, Internship, Freelance, Contract
- **Vacancy Size**: 1-5, 5-20, 20-100, 100+
- **Has Contact Info**: Yes/No

#### [NEW] [components/ResultsTable.jsx](file:///c:/Users/heman/OneDrive/Documents/Lead%20generation/Frontend/src/components/ResultsTable.jsx)
New table view component with:
- Sortable columns (Company, HR, Vacancies, Urgency, Score)
- Click row to open detail modal
- Checkbox selection for batch export

#### [NEW] [components/StatsBar.jsx](file:///c:/Users/heman/OneDrive/Documents/Lead%20generation/Frontend/src/components/StatsBar.jsx)
Dashboard stats strip showing:
- Total Results
- High Urgency Leads
- Companies Found
- Average AI Score
- Total Vacancies

#### [MODIFY] [pages/Landing.jsx](file:///c:/Users/heman/OneDrive/Documents/Lead%20generation/Frontend/src/pages/Landing.jsx)
- Remove `mockJobs` dependency
- Use static example data for trending section
- Update copy to reflect "Hiring Intelligence" positioning

#### [MODIFY] [index.css](file:///c:/Users/heman/OneDrive/Documents/Lead%20generation/Frontend/src/index.css)
Add new design tokens for:
- Urgency colors (red/yellow/green)
- Table styles
- Stats bar styles
- Enhanced card hover effects

---

### Phase 7: Integration & Testing

- Run Django migrations
- Test all API endpoints
- Verify frontend↔backend data flow
- Test Excel export with full fields
- Test auth flow end-to-end

---

## Verification Plan

### Automated Tests
1. `python manage.py makemigrations && python manage.py migrate` — ensure models are valid
2. `python manage.py runserver` — ensure backend starts without errors  
3. `npm run dev` (Frontend) — ensure React app compiles
4. Browser test: Full search → results → export flow

### Manual Verification
- Perform a test search with "video editor hiring"
- Verify all 15+ fields appear in results
- Verify Excel export contains all columns
- Verify auth flow (signup → login → search → export)
- Check responsive design on mobile viewport
