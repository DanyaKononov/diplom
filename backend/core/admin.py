from django.contrib import admin
from .models import Announcement, Request, MeterReading, CallLog

@admin.register(Announcement)
class AnnouncementAdmin(admin.ModelAdmin):
    list_display = ('title', 'created_at', 'is_published')
    list_filter = ('is_published',)

@admin.register(Request)
class RequestAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'title', 'status', 'created_at')
    list_filter = ('status',)

@admin.register(MeterReading)
class MeterReadingAdmin(admin.ModelAdmin):
    list_display = ('user', 'meter_type', 'value', 'date', 'is_confirmed')
    list_filter = ('meter_type', 'is_confirmed')

@admin.register(CallLog)
class CallLogAdmin(admin.ModelAdmin):
    list_display = ('phone_number', 'call_time', 'dtmf', 'action')
    list_filter = ('call_time',)