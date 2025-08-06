from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.authtoken.models import Token
from django.core.mail import send_mail
from django.shortcuts import render, get_object_or_404
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from django.utils import timezone
import json
from .models import Business, LandingPage, Slot, Booking
from .serializers import UserSerializer, BusinessSerializer, LandingPageSerializer, SlotSerializer, BookingSerializer
from rest_framework.permissions import IsAuthenticated, IsAdminUser, AllowAny

class RegisterView(APIView):
    permission_classes = [AllowAny]
    def post(self, request):
        user_data = request.data
        serializer = UserSerializer(data=user_data)
        if serializer.is_valid():
            user = serializer.save()
            user.set_password(user_data['password'])
            user.save()
            business = Business.objects.create(name=user_data['business_name'], user=user)
            Token.objects.create(user=user)
            return Response({'token': Token.objects.get(user=user).key, 'subdomain': f"{business.name}.dymbooking.com"})
        return Response(serializer.errors, status=400)

class LoginView(APIView):
    permission_classes = [AllowAny]
    def post(self, request):
        from django.contrib.auth import authenticate
        user = authenticate(email=request.data['email'], password=request.data['password'])
        if user:
            token, _ = Token.objects.get_or_create(user=user)
            return Response({'token': token.key, 'role': 'super' if user.is_superuser else 'vendor'})
        return Response({'error': 'Invalid credentials'}, status=400)

class MeView(APIView):
    permission_classes = [IsAuthenticated]
    def get(self, request):
        try:
            business = Business.objects.get(user=request.user)
            return Response({
                'business_name': business.name,
                'business_id': business.id,
                'is_active': business.is_active
            })
        except Business.DoesNotExist:
            return Response({'error': 'No business found for this user'}, status=404)

class UserControlView(APIView):
    permission_classes = [IsAdminUser]
    def get(self, request):
        businesses = Business.objects.all()
        return Response(BusinessSerializer(businesses, many=True).data)
    def post(self, request):
        business = Business.objects.get(id=request.data['id'])
        business.is_active = request.data['is_active']
        business.save()
        return Response({'success': True})

class LandingPageView(APIView):
    permission_classes = [IsAuthenticated]
    def get(self, request, business_name):
        business = Business.objects.get(name=business_name)
        landing_page, _ = LandingPage.objects.get_or_create(business=business)
        return Response(LandingPageSerializer(landing_page).data)
    def post(self, request, business_name):
        business = Business.objects.get(name=business_name, user=request.user)
        landing_page, _ = LandingPage.objects.get_or_create(business=business)
        serializer = LandingPageSerializer(landing_page, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response({'success': True})
        return Response(serializer.errors, status=400)

class SlotView(APIView):
    permission_classes = [IsAuthenticated]
    def get(self, request, business_name):
        business = Business.objects.get(name=business_name)
        slots = Slot.objects.filter(business=business)
        return Response(SlotSerializer(slots, many=True).data)
    def post(self, request, business_name):
        business = Business.objects.get(name=business_name, user=request.user)
        serializer = SlotSerializer(data={'business': business.id, 'time': request.data['time'], 'booked': False})
        if serializer.is_valid():
            slot = serializer.save()
            return Response(SlotSerializer(slot).data)
        return Response(serializer.errors, status=400)

class BookSlotView(APIView):
    permission_classes = [IsAuthenticated]
    def post(self, request, business_name):
        slot = Slot.objects.get(id=request.data['slot_id'])
        if not slot.booked:
            slot.booked = True
            slot.save()
            
            # Create booking record
            booking = Booking.objects.create(
                slot=slot,
                customer_name=customer_name,
                customer_email=customer_email
            )
            # Send confirmation email to customer
            customer_email = request.data.get('customer_email', 'customer@example.com')
            customer_name = request.data.get('customer_name', 'Customer')
            
            customer_subject = f'Booking Confirmation - {slot.business.name}'
            customer_message = f"""
Dear {customer_name},

Your booking has been confirmed successfully!

Booking Details:
- Business: {slot.business.name}
- Date & Time: {slot.time}
- Booking ID: {slot.id}

Please arrive 5 minutes before your scheduled time.

If you need to cancel or reschedule, please contact {slot.business.name} directly.

Thank you for choosing {slot.business.name}!

Best regards,
{slot.business.name} Team
            """
            
            try:
                send_mail(
                    customer_subject,
                    customer_message,
                    'tanviralam.cse@gmail.com',
                    [customer_email],
                    fail_silently=False
                )
                print(f"✅ Customer email sent successfully to {customer_email}")
            except Exception as e:
                print(f"❌ Failed to send customer email: {e}")
            
            # Send notification email to vendor
            vendor_subject = f'New Booking - {customer_name}'
            vendor_message = f"""
New booking received!

Customer Details:
- Name: {customer_name}
- Email: {customer_email}

Booking Details:
- Date & Time: {slot.time}
- Booking ID: {slot.id}

Please confirm this booking and prepare for the appointment.

Best regards,
DymBooking System
            """
            
            try:
                send_mail(
                    vendor_subject,
                    vendor_message,
                    'tanviralam.cse@gmail.com',
                    [slot.business.user.email],
                    fail_silently=False
                )
                print(f"✅ Vendor email sent successfully to {slot.business.user.email}")
            except Exception as e:
                print(f"❌ Failed to send vendor email: {e}")
            return Response(SlotSerializer(slot).data)
        return Response({'error': 'Slot already booked'}, status=400)

class CancelSlotView(APIView):
    permission_classes = [IsAuthenticated]
    def post(self, request, slot_id):
        slot = Slot.objects.get(id=slot_id)
        slot.booked = False
        slot.save()
        
        customer_email = request.data.get('customer_email', 'customer@example.com')
        customer_name = request.data.get('customer_name', 'Customer')
        
        # Send cancellation email to customer
        customer_subject = f'Booking Cancelled - {slot.business.name}'
        customer_message = f"""
Dear {customer_name},

Your booking has been cancelled.

Cancelled Booking Details:
- Business: {slot.business.name}
- Date & Time: {slot.time}
- Booking ID: {slot.id}

If you would like to reschedule, please visit our booking page again.

Thank you for your understanding.

Best regards,
{slot.business.name} Team
        """
        
        try:
            send_mail(
                customer_subject,
                customer_message,
                'tanviralam.cse@gmail.com',
                [customer_email],
                fail_silently=False
            )
            print(f"✅ Cancellation email sent successfully to {customer_email}")
        except Exception as e:
            print(f"❌ Failed to send cancellation email: {e}")
        
        # Send cancellation notification to vendor
        vendor_subject = f'Booking Cancelled - {customer_name}'
        vendor_message = f"""
Booking cancelled.

Customer Details:
- Name: {customer_name}
- Email: {customer_email}

Cancelled Booking Details:
- Date & Time: {slot.time}
- Booking ID: {slot.id}

The slot is now available for new bookings.

Best regards,
DymBooking System
        """
        
        try:
            send_mail(
                vendor_subject,
                vendor_message,
                'tanviralam.cse@gmail.com',
                [slot.business.user.email],
                fail_silently=False
            )
            print(f"✅ Vendor cancellation notification sent successfully to {slot.business.user.email}")
        except Exception as e:
            print(f"❌ Failed to send vendor cancellation email: {e}")
        return Response(SlotSerializer(slot).data)

# Public views for customer booking
def public_landing_page(request, business_name):
    """Public landing page for customers to view and book slots"""
    business = get_object_or_404(Business, name=business_name, is_active=True)
    landing_page, _ = LandingPage.objects.get_or_create(business=business)
    slots = Slot.objects.filter(business=business, booked=False)
    
    context = {
        'business': business,
        'landing_page': landing_page,
        'slots': slots,
    }
    return render(request, 'booking/public_landing.html', context)

@method_decorator(csrf_exempt, name='dispatch')
class PublicBookSlotView(APIView):
    permission_classes = [AllowAny]
    
    def post(self, request, business_name):
        try:
            business = get_object_or_404(Business, name=business_name, is_active=True)
            slot_id = request.data.get('slot_id')
            customer_email = request.data.get('customer_email')
            customer_name = request.data.get('customer_name')
            
            if not slot_id or not customer_email:
                return Response({'error': 'Slot ID and customer email are required'}, status=400)
            
            slot = get_object_or_404(Slot, id=slot_id, business=business, booked=False)
            slot.booked = True
            slot.save()
            
            # Create booking record
            booking = Booking.objects.create(
                slot=slot,
                customer_name=customer_name,
                customer_email=customer_email
            )
            
            # Send confirmation email to customer
            customer_subject = f'Booking Confirmation - {business.name}'
            customer_message = f"""
Dear {customer_name},

Your booking has been confirmed successfully!

Booking Details:
- Business: {business.name}
- Date & Time: {slot.time}
- Booking ID: {slot.id}

Please arrive 5 minutes before your scheduled time.

If you need to cancel or reschedule, please contact {business.name} directly.

Thank you for choosing {business.name}!

Best regards,
{business.name} Team
            """
            
            try:
                send_mail(
                    customer_subject,
                    customer_message,
                    'tanviralam.cse@gmail.com',
                    [customer_email],
                    fail_silently=False
                )
                print(f"✅ Customer email sent successfully to {customer_email}")
            except Exception as e:
                print(f"❌ Failed to send customer email: {e}")
            
            # Send notification email to vendor
            vendor_subject = f'New Booking - {customer_name}'
            vendor_message = f"""
New booking received!

Customer Details:
- Name: {customer_name}
- Email: {customer_email}

Booking Details:
- Date & Time: {slot.time}
- Booking ID: {slot.id}

Please confirm this booking and prepare for the appointment.

Best regards,
DymBooking System
            """
            
            try:
                send_mail(
                    vendor_subject,
                    vendor_message,
                    'tanviralam.cse@gmail.com',
                    [business.user.email],
                    fail_silently=False
                )
                print(f"✅ Vendor email sent successfully to {business.user.email}")
            except Exception as e:
                print(f"❌ Failed to send vendor email: {e}")
            
            return Response({
                'success': True,
                'message': 'Booking confirmed successfully!',
                'slot': SlotSerializer(slot).data
            })
            
        except Exception as e:
            return Response({'error': str(e)}, status=400)

def get_available_slots(request, business_name):
    """API endpoint to get available slots for a business"""
    try:
        business = get_object_or_404(Business, name=business_name, is_active=True)
        slots = Slot.objects.filter(business=business, booked=False)
        return JsonResponse({
            'slots': list(slots.values('id', 'time'))
        })
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=400)

class BookingDetailsView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request, business_name):
        """Get all bookings for a business"""
        try:
            business = get_object_or_404(Business, name=business_name, user=request.user)
            bookings = Booking.objects.filter(slot__business=business).select_related('slot')
            
            booking_data = []
            for booking in bookings:
                booking_data.append({
                    'id': booking.id,
                    'slot_id': booking.slot.id,
                    'slot_time': booking.slot.time,
                    'customer_name': booking.customer_name,
                    'customer_email': booking.customer_email,
                    'created_at': booking.created_at,
                    'cancelled': booking.cancelled,
                    'cancelled_at': booking.cancelled_at
                })
            
            return Response(booking_data)
        except Exception as e:
            return Response({'error': str(e)}, status=400)

class VendorCancelBookingView(APIView):
    permission_classes = [IsAuthenticated]
    
    def post(self, request, booking_id):
        """Cancel a booking by vendor"""
        try:
            booking = get_object_or_404(Booking, id=booking_id, slot__business__user=request.user)
            
            # Mark booking as cancelled
            booking.cancelled = True
            booking.cancelled_at = timezone.now()
            booking.save()
            
            # Mark slot as available
            slot = booking.slot
            slot.booked = False
            slot.save()
            
            # Send cancellation email to customer
            customer_subject = f'Booking Cancelled - {slot.business.name}'
            customer_message = f"""
Dear {booking.customer_name},

Your booking has been cancelled by the vendor.

Cancelled Booking Details:
- Business: {slot.business.name}
- Date & Time: {slot.time}
- Booking ID: {booking.id}

If you would like to reschedule, please visit our booking page again.

Thank you for your understanding.

Best regards,
{slot.business.name} Team
            """
            
            try:
                send_mail(
                    customer_subject,
                    customer_message,
                    'tanviralam.cse@gmail.com',
                    [booking.customer_email],
                    fail_silently=False
                )
                print(f"✅ Cancellation email sent successfully to {booking.customer_email}")
            except Exception as e:
                print(f"❌ Failed to send cancellation email: {e}")
            
            return Response({
                'success': True,
                'message': 'Booking cancelled successfully'
            })
            
        except Exception as e:
            return Response({'error': str(e)}, status=400)