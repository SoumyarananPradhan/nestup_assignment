from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import UserViewSet, WorkItemViewSet, DependencyViewSet

router = DefaultRouter()
router.register(r'users', UserViewSet)
router.register(r'work-items', WorkItemViewSet)
router.register(r'dependencies', DependencyViewSet)

urlpatterns = [
    path('api/', include(router.urls)),
]