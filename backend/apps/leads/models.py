from django.db import models
from django.contrib.auth.models import User


class SearchHistory(models.Model):
    """Tracks user search queries."""
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='search_history')
    query = models.CharField(max_length=255)
    results_count = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username}: {self.query}"


class Lead(models.Model):
    """Full hiring intelligence lead with all extracted data."""

    URGENCY_CHOICES = [
        ('HIGH', 'High'),
        ('MEDIUM', 'Medium'),
        ('LOW', 'Low'),
    ]

    CATEGORY_CHOICES = [
        ('job', 'Job'),
        ('internship', 'Internship'),
        ('freelance', 'Freelance'),
        ('contract', 'Contract'),
        ('other', 'Other'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='saved_leads')
    source = models.CharField(max_length=50, default='linkedin')  # linkedin, indeed, google

    # Core job info
    company = models.CharField(max_length=255, blank=True, default='')
    job_title = models.CharField(max_length=255, blank=True, default='')
    department = models.CharField(max_length=100, blank=True, default='')
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default='job')

    # HR / Contact info
    hr_name = models.CharField(max_length=255, blank=True, default='')
    hr_profile_url = models.URLField(blank=True, default='')
    emails = models.JSONField(default=list, blank=True)
    phones = models.JSONField(default=list, blank=True)

    # Job details
    location = models.CharField(max_length=255, blank=True, default='')
    salary = models.CharField(max_length=100, blank=True, default='')
    experience_required = models.CharField(max_length=100, blank=True, default='')
    skills_required = models.JSONField(default=list, blank=True)
    vacancies = models.IntegerField(default=0)

    # Content
    description = models.TextField(blank=True, default='')
    ai_summary = models.TextField(blank=True, default='')

    # URLs
    url = models.URLField(blank=True, default='')
    post_url = models.URLField(blank=True, default='')
    apply_link = models.URLField(blank=True, default='')

    # Engagement
    engagement_likes = models.IntegerField(default=0)
    engagement_comments = models.IntegerField(default=0)

    # Intelligence
    urgency = models.CharField(max_length=10, choices=URGENCY_CHOICES, default='MEDIUM')
    ai_score = models.IntegerField(default=0)

    # Timestamps
    posted_date = models.CharField(max_length=100, blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-ai_score', '-created_at']

    def __str__(self):
        return f"{self.company} - {self.job_title} ({self.urgency})"
