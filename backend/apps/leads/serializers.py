from rest_framework import serializers
from .models import Lead, SearchHistory


class LeadSerializer(serializers.ModelSerializer):
    class Meta:
        model = Lead
        fields = '__all__'
        read_only_fields = ['user', 'created_at']


class SearchHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = SearchHistory
        fields = ['id', 'query', 'results_count', 'created_at']
        read_only_fields = ['id', 'user', 'created_at']
