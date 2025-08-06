# Public Landing Pages for Vendors

## Overview
Each vendor now has a public landing page where customers can view business information and book appointments without needing to log in.

## URL Structure
```
http://localhost:8000/api/public/{business_name}/
```

## Examples
- `http://localhost:8000/api/public/mybusiness/`
- `http://localhost:8000/api/public/hanauladen/`
- `http://localhost:8000/api/public/demobusiness/`

## Features

### 1. Business Information Display
- Business name and logo (if set)
- Welcome text (customizable by vendor)
- Service pricing (customizable by vendor)

### 2. Customer Booking
- Customer name and email collection
- Available time slots display
- Real-time booking with confirmation
- Email notifications

### 3. Real-time Updates
- Slots refresh automatically every 30 seconds
- Booked slots disappear immediately
- Loading states and success confirmations

## API Endpoints

### Public Landing Page
```
GET /api/public/{business_name}/
```
Returns the HTML landing page for customers.

### Available Slots
```
GET /api/public/{business_name}/slots/
```
Returns JSON with available slots:
```json
{
  "slots": [
    {"id": 1, "time": "2025-08-07T10:00:00"},
    {"id": 2, "time": "2025-08-07T11:00:00"}
  ]
}
```

### Book Slot
```
POST /api/public/{business_name}/book/
```
Request body:
```json
{
  "slot_id": 1,
  "customer_name": "John Doe",
  "customer_email": "john@example.com"
}
```

## Vendor Admin Panel Integration

### Landing Page Settings
Vendors can customize their public landing page through the admin panel:
- **Logo URL**: Add business logo
- **Welcome Text**: Custom welcome message
- **Pricing**: Add service offerings with prices

### Data Flow
1. Vendor updates settings in admin panel
2. Changes are saved to database
3. Public landing page displays updated information
4. Customers see real-time updates

## Security Features
- Only active businesses are accessible
- Business owners can only access their own data
- Public endpoints don't require authentication
- CSRF protection for booking submissions

## Email Notifications
When a customer books a slot:
- Confirmation email sent to customer
- Email includes booking details and business information
- Vendor receives notification of new booking

## Usage Instructions

### For Vendors:
1. Log into the admin panel
2. Customize your landing page settings
3. Add available time slots
4. Share your public URL with customers

### For Customers:
1. Visit the vendor's public landing page
2. Fill in name and email
3. Select an available time slot
4. Receive confirmation email

## Technical Details

### Template Location
- `booking/templates/booking/public_landing.html`

### Views
- `public_landing_page()`: Renders the landing page
- `PublicBookSlotView`: Handles booking requests
- `get_available_slots()`: Returns available slots

### Styling
- Uses Tailwind CSS for responsive design
- Modern, clean interface
- Mobile-friendly layout
- Loading states and animations

## Future Enhancements
- Calendar view for slot selection
- Multiple service types
- Payment integration
- Customer account creation
- Booking history
- Cancellation functionality 