import requests
import hashlib
import traceback
from django.conf import settings
from django.core.cache import cache


def scrape_jobs(query, location=''):
    """
    Scrape job listings from Google Jobs via SerpAPI.
    Falls back gracefully if no API key configured.
    """
    api_key = getattr(settings, 'SERPAPI_KEY', '')

    if not api_key:
        print("[INFO] SerpAPI key not configured. Skipping job scraping.")
        return []

    # Check cache
    cache_key = f"serpapi_{hashlib.md5(f'{query}_{location}'.encode()).hexdigest()}"
    cached = cache.get(cache_key)
    if cached:
        print(f"[CACHE HIT] SerpAPI results for: {query}")
        return cached

    try:
        params = {
            'engine': 'google_jobs',
            'q': f'{query} hiring',
            'api_key': api_key,
            'num': 20,
        }
        if location:
            params['location'] = location

        response = requests.get('https://serpapi.com/search.json', params=params, timeout=30)

        if response.status_code != 200:
            print(f"[ERROR] SerpAPI returned status {response.status_code}")
            return []

        data = response.json()
        jobs = data.get('jobs_results', [])

        # Normalize to our format
        normalized = []
        for job in jobs:
            description = job.get('description', '')
            normalized.append({
                'source': 'indeed',
                'text': description,
                'author_name': job.get('company_name', ''),
                'author_url': '',
                'author_headline': '',
                'post_url': job.get('share_link', '') or job.get('apply_link', ''),
                'published_at': job.get('detected_extensions', {}).get('posted_at', ''),
                'likes': 0,
                'comments': 0,
                'extracted_emails': [],
                'extracted_phones': [],
                # Extra SerpAPI fields
                'job_title': job.get('title', ''),
                'company_name': job.get('company_name', ''),
                'location': job.get('location', ''),
                'salary': job.get('detected_extensions', {}).get('salary', ''),
                'job_type': job.get('detected_extensions', {}).get('schedule_type', ''),
                'apply_link': (job.get('apply_options', [{}])[0].get('link', '')
                               if job.get('apply_options') else ''),
            })

        # Cache for 30 minutes
        cache.set(cache_key, normalized, 1800)

        return normalized

    except Exception as e:
        print(f"[ERROR] SerpAPI scrape_jobs: {traceback.format_exc()}")
        return []
