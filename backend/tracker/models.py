from django.db import models
from django.contrib.auth.models import AbstractUser
from django.core.exceptions import ValidationError

class User(AbstractUser):
    ROLE_CHOICES = (
        ('admin', 'Admin'),
        ('member', 'Member'),
    )
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='member')
    skills = models.JSONField(default=list, blank=True) 

class WorkItem(models.Model):
    PRIORITY_CHOICES = (
        ('low', 'Low'),
        ('medium', 'Medium'),
        ('high', 'High'),
        ('critical', 'Critical'),
    )
    STATUS_CHOICES = (
        ('blocked', 'Blocked'),
        ('in-progress', 'In-Progress'),
        ('done', 'Done'),
    )
    title = models.CharField(max_length=200)
    description = models.TextField()
    priority = models.CharField(max_length=10, choices=PRIORITY_CHOICES)
    progress = models.IntegerField(default=0)
    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default='blocked')
    assigned_to = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='tasks')
    required_skills = models.JSONField(default=list, blank=True)

    def __str__(self):
        return self.title

class Dependency(models.Model):
    TYPE_CHOICES = (
        ('partial', 'Partial'),
        ('full', 'Full'),
    )
    predecessor = models.ForeignKey(WorkItem, related_name='blocking', on_delete=models.CASCADE)
    successor = models.ForeignKey(WorkItem, related_name='blocked_by', on_delete=models.CASCADE)
    dependency_type = models.CharField(max_length=10, choices=TYPE_CHOICES)
    threshold = models.IntegerField(default=100)

    def clean(self):
        if self.threshold <= 0 or self.threshold > 100:
            raise ValidationError("Threshold must be between 1 and 100.")
        if self.dependency_type == 'full' and self.threshold != 100:
            raise ValidationError("Full dependencies must have a 100% threshold.")

    def __str__(self):
        return f"{self.predecessor.title} blocks {self.successor.title} at {self.threshold}%"