from rest_framework import serializers
from .models import Announcement, Request, MeterReading, CallLog
from accounts.serializers import UserSerializer

class AnnouncementSerializer(serializers.ModelSerializer):
    class Meta:
        model = Announcement
        fields = '__all__'

class RequestSerializer(serializers.ModelSerializer):
    user_details = UserSerializer(source='user', read_only=True)

    class Meta:
        model = Request
        fields = '__all__'
        read_only_fields = ('user',)

class MeterReadingSerializer(serializers.ModelSerializer):
    user_details = UserSerializer(source='user', read_only=True)

    class Meta:
        model = MeterReading
        fields = '__all__'
        read_only_fields = ('user', 'is_confirmed')

class CallLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = CallLog
        fields = '__all__'
        read_only_fields = ('call_time',)