#!/usr/bin/env python
import os
import sys
import django

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'dymbooking.settings')
django.setup()

from django.contrib.auth.models import User
from booking.models import Business

def create_super_admin():
    # Create super admin user
    try:
        # Check if super admin already exists
        super_admin = User.objects.filter(username='superadmin').first()
        if super_admin:
            print("Super admin already exists!")
            print(f"Username: {super_admin.username}")
            print(f"Email: {super_admin.email}")
            return
        
        # Create super admin user
        super_admin = User.objects.create_user(
            username='superadmin',
            email='superadmin@dymbooking.com',
            password='superadmin123',
            is_staff=True,
            is_superuser=True
        )
        
        # Create super admin business
        business = Business.objects.create(
            name='Super Admin',
            email='superadmin@dymbooking.com',
            user=super_admin,
            is_active=True
        )
        
        print("✅ Super admin account created successfully!")
        print(f"Username: {super_admin.username}")
        print(f"Email: {super_admin.email}")
        print(f"Password: superadmin123")
        print(f"Business: {business.name}")
        
    except Exception as e:
        print(f"❌ Error creating super admin: {e}")

if __name__ == '__main__':
    create_super_admin() 