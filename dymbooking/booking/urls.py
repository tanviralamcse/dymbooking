from django.urls import path
from .views import (
    RegisterView, LoginView, MeView, UserControlView, LandingPageView, 
    SlotView, BookSlotView, CancelSlotView, public_landing_page, 
    PublicBookSlotView, get_available_slots, BookingDetailsView, VendorCancelBookingView
)

urlpatterns = [
    # API endpoints (require authentication)
    path('register/', RegisterView.as_view()),
    path('login/', LoginView.as_view()),
    path('me/', MeView.as_view()),
    path('users/', UserControlView.as_view()),
    path('<str:business_name>/landing/', LandingPageView.as_view()),
    path('<str:business_name>/slots/', SlotView.as_view()),
    path('<str:business_name>/book/', BookSlotView.as_view()),
    path('<str:business_name>/bookings/', BookingDetailsView.as_view()),
    path('cancel/<int:slot_id>/', CancelSlotView.as_view()),
    path('cancel-booking/<int:booking_id>/', VendorCancelBookingView.as_view()),
    
    # Public endpoints (no authentication required)
    path('public/<str:business_name>/', public_landing_page, name='public_landing'),
    path('public/<str:business_name>/book/', PublicBookSlotView.as_view(), name='public_book'),
    path('public/<str:business_name>/slots/', get_available_slots, name='public_slots'),
]