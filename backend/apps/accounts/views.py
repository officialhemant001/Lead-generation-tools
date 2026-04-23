from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser
from django.contrib.auth.models import User
from django.contrib.auth.hashers import make_password
from rest_framework_simplejwt.tokens import RefreshToken
from .models import UserProfile
from .serializers import UserProfileSerializer


class SignupView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        data = request.data
        username = data.get('username')
        password = data.get('password')
        email = data.get('email', '')

        if not username or not password:
            return Response({'error': 'Username and password are required'}, status=status.HTTP_400_BAD_REQUEST)

        if User.objects.filter(username=username).exists():
            return Response({'error': 'Username already exists'}, status=status.HTTP_400_BAD_REQUEST)

        user = User.objects.create(
            username=username,
            email=email,
            password=make_password(password)
        )

        # Create profile automatically
        UserProfile.objects.get_or_create(user=user)

        refresh = RefreshToken.for_user(user)

        return Response({
            'refresh': str(refresh),
            'access': str(refresh.access_token),
            'username': user.username
        }, status=status.HTTP_201_CREATED)


class ProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        profile, _ = UserProfile.objects.get_or_create(user=request.user)
        serializer = UserProfileSerializer(profile, context={'request': request})
        return Response(serializer.data)

    def put(self, request):
        profile, _ = UserProfile.objects.get_or_create(user=request.user)

        # Update user fields
        user = request.user
        if 'first_name' in request.data:
            user.first_name = request.data['first_name']
        if 'last_name' in request.data:
            user.last_name = request.data['last_name']
        if 'email' in request.data:
            user.email = request.data['email']
        user.save()

        # Update profile fields
        if 'skills' in request.data:
            profile.skills = request.data['skills']
        if 'preferred_locations' in request.data:
            profile.preferred_locations = request.data['preferred_locations']
        if 'preferred_job_types' in request.data:
            profile.preferred_job_types = request.data['preferred_job_types']
        profile.save()

        serializer = UserProfileSerializer(profile, context={'request': request})
        return Response(serializer.data)


class ResumeUploadView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        profile, _ = UserProfile.objects.get_or_create(user=request.user)
        resume_file = request.FILES.get('resume')

        if not resume_file:
            return Response({'error': 'No resume file provided'}, status=status.HTTP_400_BAD_REQUEST)

        # Validate file type
        allowed_types = ['.pdf', '.doc', '.docx']
        ext = '.' + resume_file.name.rsplit('.', 1)[-1].lower() if '.' in resume_file.name else ''
        if ext not in allowed_types:
            return Response({'error': f'Invalid file type. Allowed: {", ".join(allowed_types)}'},
                            status=status.HTTP_400_BAD_REQUEST)

        # Delete old resume if exists
        if profile.resume:
            profile.resume.delete(save=False)

        profile.resume = resume_file
        profile.save()

        serializer = UserProfileSerializer(profile, context={'request': request})
        return Response({
            'message': 'Resume uploaded successfully',
            'profile': serializer.data
        })
