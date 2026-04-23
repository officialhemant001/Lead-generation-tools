from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated

from .services.apify_service import scrape_linkedin_posts
from .services.serpapi_service import scrape_jobs
from .services.filter_service import filter_relevant_results
from .services.ai_service import process_with_ai

from apps.leads.models import SearchHistory


class SearchView(APIView):
    """
    Main search endpoint.
    Scrapes LinkedIn + Indeed, filters, runs AI extraction, returns structured results.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        query = request.data.get('query', '').strip()
        country = request.data.get('country', '')
        mode = request.data.get('mode', '')
        jobtype = request.data.get('jobtype', '')
        date_restrict = request.data.get('date_restrict', 'w1')

        if not query:
            return Response({'error': 'Query is required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            # 1. Scrape from all sources
            raw_results = []

            # LinkedIn via Apify
            try:
                linkedin_results = scrape_linkedin_posts(query, country, mode, jobtype, date_restrict)
                raw_results.extend(linkedin_results)
            except Exception as e:
                print(f"[WARN] LinkedIn scraping failed: {e}")

            # Indeed/Google Jobs via SerpAPI (optional)
            try:
                job_results = scrape_jobs(query, country)
                raw_results.extend(job_results)
            except Exception as e:
                print(f"[WARN] SerpAPI scraping failed: {e}")

            if not raw_results:
                return Response({
                    'results': [],
                    'total': 0,
                    'message': 'No results found. Check your API keys in .env file.'
                })

            # 2. Filter relevant results
            filtered = filter_relevant_results(raw_results)

            # 3. AI extraction & scoring
            final_results = process_with_ai(filtered)

            # 4. Save search history
            SearchHistory.objects.create(
                user=request.user,
                query=query,
                results_count=len(final_results)
            )

            return Response({
                'results': final_results,
                'total': len(final_results),
                'raw_count': len(raw_results),
                'filtered_count': len(filtered),
            })

        except Exception as e:
            import traceback
            print(f"[ERROR] Search failed: {traceback.format_exc()}")
            return Response(
                {'error': f'Search failed: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
