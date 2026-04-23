from django.urls import path
from .views import LeadListView, SaveLeadView, DeleteLeadView, SearchHistoryView

urlpatterns = [
    path('leads/', LeadListView.as_view(), name='leads'),
    path('leads/save/', SaveLeadView.as_view(), name='save_lead'),
    path('leads/<int:lead_id>/', DeleteLeadView.as_view(), name='delete_lead'),
    path('history/', SearchHistoryView.as_view(), name='search_history'),
]
