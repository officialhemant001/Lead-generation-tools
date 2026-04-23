from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from django.http import HttpResponse

from .services.export_service import export_leads_to_excel

class ExportView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        leads = request.data.get('leads', [])
        
        if not leads:
            return Response({'error': 'No leads provided to export'}, status=status.HTTP_400_BAD_REQUEST)
            
        try:
            excel_data = export_leads_to_excel(leads)
            
            response = HttpResponse(
                excel_data,
                content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            )
            response['Content-Disposition'] = 'attachment; filename="leads_export.xlsx"'
            return response
            
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
