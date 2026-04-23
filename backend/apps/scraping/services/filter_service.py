import re


# Keywords that indicate relevant hiring content
INCLUDE_PATTERNS = [
    r'\bhiring\b', r'\blooking for\b', r'\brequired\b', r'\bneed\b',
    r'\bjob opening\b', r'\bvacancy\b', r'\bvacancies\b', r'\brecruiting\b',
    r'\bjoin our team\b', r'\bwe are hiring\b', r'\bapply now\b',
    r'\bsend (your |a )?resume\b', r'\bdrop (your |a )?cv\b',
    r'\bopen position\b', r'\bimmediate (joiner|joining|opening)\b',
    r'\bwalk.?in\b', r'\bbulk hiring\b', r'\bmass hiring\b',
    r'\bhiring multiple\b', r'\bexciting opportunity\b',
    r'\bjob role\b', r'\bcareer opportunity\b',
]

# Keywords that indicate spam/irrelevant content
SPAM_PATTERNS = [
    r'\bbuy now\b', r'\bdiscount\b', r'\bfree course\b',
    r'\bclick here to win\b', r'\baffiliate\b', r'\bcoupon\b',
    r'\bfollow for follow\b', r'\bf4f\b', r'\blike and share\b',
    r'\bsubscribe\b', r'\bgiveaway\b',
]

include_regex = re.compile('|'.join(INCLUDE_PATTERNS), re.IGNORECASE)
spam_regex = re.compile('|'.join(SPAM_PATTERNS), re.IGNORECASE)


def filter_relevant_results(results):
    """
    Filters raw scraped data to only include highly relevant hiring/lead data.
    Removes duplicates, spam, and irrelevant content.
    """
    filtered = []
    seen_urls = set()
    seen_text_hashes = set()

    for item in results:
        text = item.get('text', '') or ''
        url = item.get('post_url', '') or item.get('url', '') or ''

        # Skip empty content
        if len(text.strip()) < 30:
            continue

        # URL-based deduplication
        if url and url in seen_urls:
            continue

        # Content-based deduplication (fuzzy — first 200 chars)
        text_hash = hash(text[:200].lower().strip())
        if text_hash in seen_text_hashes:
            continue

        # Spam detection
        if spam_regex.search(text):
            continue

        # Relevance check — must contain hiring-related keywords
        if include_regex.search(text):
            if url:
                seen_urls.add(url)
            seen_text_hashes.add(text_hash)
            filtered.append(item)

    return filtered
