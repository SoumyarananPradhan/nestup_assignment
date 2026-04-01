from rest_framework import viewsets, status
from rest_framework.response import Response
from .models import User, WorkItem, Dependency
from .serializers import UserSerializer, WorkItemSerializer, DependencySerializer
from .utils import check_circular_dependency
from django.core.exceptions import ValidationError

class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer

class WorkItemViewSet(viewsets.ModelViewSet):
    queryset = WorkItem.objects.all()
    serializer_class = WorkItemSerializer

    def update(self, request, *args, **kwargs):
        instance = self.get_object()
        new_progress = int(request.data.get('progress', instance.progress))
        
        # Update current task
        instance.progress = new_progress
        if new_progress == 100:
            instance.status = 'done'
        elif instance.status != 'blocked':
            instance.status = 'in-progress'
        instance.save()

        # Cascade Unblock Logic
        downstream_deps = instance.blocking.all()
        for dep in downstream_deps:
            successor = dep.successor
            if successor.status == 'blocked':
                if instance.progress >= dep.threshold:
                    # Check if any OTHER dependencies are still blocking it
                    other_blockers = successor.blocked_by.all()
                    is_still_blocked = False
                    for other_dep in other_blockers:
                        if other_dep.predecessor.progress < other_dep.threshold:
                            is_still_blocked = True
                            break
                    
                    if not is_still_blocked:
                        successor.status = 'in-progress'
                        successor.save()

        serializer = self.get_serializer(instance)
        return Response(serializer.data)

class DependencyViewSet(viewsets.ModelViewSet):
    queryset = Dependency.objects.all()
    serializer_class = DependencySerializer

    def create(self, request, *args, **kwargs):
        pred_id = request.data.get('predecessor')
        succ_id = request.data.get('successor')

        if check_circular_dependency(pred_id, succ_id):
            return Response(
                {"error": "Cannot create dependency: Circular dependency detected."},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        return super().create(request, *args, **kwargs)