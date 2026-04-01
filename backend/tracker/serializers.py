from rest_framework import serializers
from .models import User, WorkItem, Dependency

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'role', 'skills']

class DependencySerializer(serializers.ModelSerializer):
    class Meta:
        model = Dependency
        fields = '__all__'

class WorkItemSerializer(serializers.ModelSerializer):
    blocking = DependencySerializer(many=True, read_only=True)
    blocked_by = DependencySerializer(many=True, read_only=True)

    class Meta:
        model = WorkItem
        fields = '__all__'