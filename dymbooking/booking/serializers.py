from rest_framework import serializers
from .models import Business, LandingPage, Slot, Booking
from django.contrib.auth.models import User

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'password']
        extra_kwargs = {
            'password': {'write_only': True},
            'username': {'required': False}
        }
    
    def create(self, validated_data):
        # Generate unique username from email if not provided
        if 'username' not in validated_data or not validated_data['username']:
            base_username = validated_data['email'].split('@')[0]
            username = base_username
            counter = 1
            while User.objects.filter(username=username).exists():
                username = f"{base_username}{counter}"
                counter += 1
            validated_data['username'] = username
        return super().create(validated_data)

class BusinessSerializer(serializers.ModelSerializer):
    class Meta:
        model = Business
        fields = ['id', 'name', 'is_active']

class LandingPageSerializer(serializers.ModelSerializer):
    class Meta:
        model = LandingPage
        fields = ['logo', 'text', 'pricing']

class SlotSerializer(serializers.ModelSerializer):
    class Meta:
        model = Slot
        fields = ['id', 'time', 'booked', 'business']
        extra_kwargs = {
            'business': {'required': False}
        }

class BookingSerializer(serializers.ModelSerializer):
    class Meta:
        model = Booking
        fields = ['id', 'slot', 'customer_name', 'customer_email', 'created_at', 'cancelled', 'cancelled_at']