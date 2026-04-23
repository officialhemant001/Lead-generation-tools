import requests
import time
import re
import traceback
import hashlib
from django.conf import settings
from django.core.cache import cache


def scrape_linkedin_posts(query, country='', mode='', jobtype='', date_restrict='w1'):
    """
    Scrape LinkedIn posts using Apify actor with caching.
    Returns normalized list of post data.
    """
    token = getattr(settings, 'APIFY_TOKEN', '')

    if not token:
        raise ValueError("Apify token not configured. Set APIFY_TOKEN in .env file.")

    # Build search query
    search_query = query
    if mode == 'remote':
        search_query += ' remote'
    if jobtype:
        search_query += f' {jobtype}'
    if country:
        search_query += f' {country}'

    # Check cache
    cache_key = f"linkedin_{hashlib.md5(search_query.encode()).hexdigest()}"
    cached = cache.get(cache_key)
    if cached:
        print(f"[CACHE HIT] LinkedIn results for: {search_query}")
        return cached

    # Date filter map
    date_map = {
        'd1': 'past-24h',
        'w1': 'past-week',
        'm1': 'past-month',
        'm3': 'past-month',
    }
    date_param = date_map.get(date_restrict, 'past-week')

    try:
        # Step 1: Start Actor Run
        actor_id = 'harvestapi~linkedin-post-search'
        run_url = f"https://api.apify.com/v2/acts/{actor_id}/runs?token={token}"

        payload = {
            "searchQueries": [
                f'"{search_query}" OR "hiring {query}"'
            ],
            "maxPostsPerQuery": 30,
            "postedLimit": "month"
        }

        run_res = requests.post(run_url, json=payload, timeout=30)

        if run_res.status_code not in (200, 201):
            raise Exception(f"Apify error: {run_res.status_code} — {run_res.text[:200]}")

        run_data = run_res.json()
        run_id = run_data['data']['id']
        dataset_id = run_data['data']['defaultDatasetId']

        # Step 2: Poll for completion
        for i in range(30):
            time.sleep(5)
            status_url = f"https://api.apify.com/v2/actor-runs/{run_id}?token={token}"
            status_res = requests.get(status_url, timeout=15)
            run_status = status_res.json()['data']['status']
            if run_status == 'SUCCEEDED':
                break
            elif run_status in ('FAILED', 'ABORTED', 'TIMED-OUT'):
                raise Exception(f"Apify actor failed with status: {run_status}")
        else:
            raise Exception("Apify actor timed out after 150 seconds")

        # Step 3: Fetch Results
        dataset_url = (
            f"https://api.apify.com/v2/datasets/{dataset_id}/items"
            f"?token={token}&format=json&clean=true"
        )
        items_res = requests.get(dataset_url, timeout=15)
        results = items_res.json()

        # Step 4: Normalize + extract contact info
        email_pattern = re.compile(r'[\w\.\-\+]+@[\w\.\-]+\.\w+')
        phone_pattern = re.compile(r'[\+\(]?[0-9][0-9\s\-\(\)]{7,}[0-9]')

        normalized = []
        for item in results:
            text = item.get('text', '') or ''
            author = item.get('author', {}) or {}

            normalized.append({
                'source': 'linkedin',
                'text': text,
                'author_name': author.get('name', '') or item.get('authorName', ''),
                'author_url': author.get('url', '') or item.get('authorProfileUrl', ''),
                'author_headline': author.get('headline', ''),
                'post_url': item.get('url', '') or item.get('linkedinUrl', '') or item.get('postUrl', ''),
                'published_at': item.get('publishedAt', '') or item.get('timeSincePosted', ''),
                'likes': item.get('numLikes', 0) or item.get('socialCount', {}).get('numLikes', 0),
                'comments': item.get('numComments', 0) or item.get('socialCount', {}).get('numComments', 0),
                'extracted_emails': email_pattern.findall(text)[:5],
                'extracted_phones': phone_pattern.findall(text)[:5],
            })

        # Cache results for 30 minutes
        cache.set(cache_key, normalized, 1800)

        return normalized

    except Exception as e:
        print(f"[ERROR] Scrape LinkedIn Posts: {traceback.format_exc()}")
        raise e
