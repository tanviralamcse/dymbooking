from django.db import models
from django.contrib.auth.models import User

class Business(models.Model):
    name = models.CharField(max_length=100, unique=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    is_active = models.BooleanField(default=True)

class LandingPage(models.Model):
    business = models.OneToOneField(Business, on_delete=models.CASCADE)
    logo = models.URLField(blank=True)
    text = models.TextField(blank=True)
    pricing = models.JSONField(default=list)

class Slot(models.Model):
    business = models.ForeignKey(Business, on_delete=models.CASCADE)
    time = models.CharField(max_length=50)
    booked = models.BooleanField(default=False)

class Booking(models.Model):
    slot = models.OneToOneField(Slot, on_delete=models.CASCADE)
    customer_name = models.CharField(max_length=100)
    customer_email = models.EmailField()
    created_at = models.DateTimeField(auto_now_add=True)
    cancelled = models.BooleanField(default=False)
    cancelled_at = models.DateTimeField(null=True, blank=True)