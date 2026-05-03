from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'announcements', views.AnnouncementViewSet, basename='announcement')
router.register(r'requests', views.RequestViewSet, basename='request')
router.register(r'meter-readings', views.MeterReadingViewSet, basename='meterreading')
router.register(r'call-logs', views.CallLogViewSet, basename='calllog')

urlpatterns = [
    path('', include(router.urls)),
]