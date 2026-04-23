from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from .models import Lead, SearchHistory
from .serializers import LeadSerializer, SearchHistorySerializer


class LeadListView(APIView):
    """GET saved leads for the authenticated user."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        leads = Lead.objects.filter(user=request.user)
        serializer = LeadSerializer(leads, many=True)
        return Response(serializer.data)


class SaveLeadView(APIView):
    """POST to save a lead to user's collection."""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        data = request.data.copy()

        # Check for duplicate by URL
        url = data.get('url', '') or data.get('post_url', '')
        if url and Lead.objects.filter(user=request.user, url=url).exists():
            return Response({'error': 'Lead already saved'}, status=status.HTTP_400_BAD_REQUEST)

        serializer = LeadSerializer(data=data)
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class DeleteLeadView(APIView):
    """DELETE a saved lead."""
    permission_classes = [IsAuthenticated]

    def delete(self, request, lead_id):
        try:
            lead = Lead.objects.get(id=lead_id, user=request.user)
            lead.delete()
            return Response({'message': 'Lead deleted'}, status=status.HTTP_200_OK)
        except Lead.DoesNotExist:
            return Response({'error': 'Lead not found'}, status=status.HTTP_404_NOT_FOUND)


class SearchHistoryView(APIView):
    """GET user's search history."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        history = SearchHistory.objects.filter(user=request.user)[:20]
        serializer = SearchHistorySerializer(history, many=True)
        return Response(serializer.data)
