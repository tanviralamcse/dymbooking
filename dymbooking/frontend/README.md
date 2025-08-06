# DymBooking Frontend

A React-based frontend for the DymBooking system with a clean, component-based architecture.

## 📁 Project Structure

```
src/
├── components/          # React components
│   ├── Login.jsx       # Login form component
│   ├── Register.jsx    # Registration form component
│   ├── SuperAdminPanel.jsx  # Super admin dashboard
│   ├── VendorAdminPanel.jsx # Vendor admin dashboard
│   └── BookingPage.jsx # Public booking page
├── contexts/           # React contexts
│   └── AuthContext.jsx # Authentication context
├── services/           # API services
│   └── api.js         # Centralized API calls
├── utils/              # Utility functions
├── App.jsx            # Main application component
└── main.jsx           # Application entry point
```

## 🏗️ Architecture Overview

### **Components**
- **Login.jsx**: Handles user authentication
- **Register.jsx**: New user registration
- **SuperAdminPanel.jsx**: Super admin dashboard for managing businesses
- **VendorAdminPanel.jsx**: Vendor dashboard with booking management
- **BookingPage.jsx**: Public booking interface

### **Contexts**
- **AuthContext.jsx**: Manages authentication state globally

### **Services**
- **api.js**: Centralized API service with organized endpoints

## 🔧 Key Features

### **Authentication System**
- Token-based authentication
- Automatic token injection in API requests
- Persistent login state
- Role-based access control

### **API Service Layer**
```javascript
// Organized API calls
authAPI.login(credentials)
authAPI.register(userData)
vendorAPI.getBookings(businessName)
vendorAPI.cancelBooking(bookingId)
```

### **Component Benefits**
- **Modularity**: Each component has a single responsibility
- **Reusability**: Components can be easily reused
- **Maintainability**: Easy to update and debug
- **Testability**: Components can be tested in isolation

## 🚀 Getting Started

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start development server**:
   ```bash
   npm run dev
   ```

3. **Build for production**:
   ```bash
   npm run build
   ```

## 📋 Component Details

### **Login Component**
- Email/password authentication
- Form validation
- Error handling
- Navigation to register/booking pages

### **Register Component**
- Business registration form
- Email, password, and business name fields
- Automatic login after successful registration

### **SuperAdminPanel Component**
- View all businesses
- Toggle business active/inactive status
- Manage business permissions

### **VendorAdminPanel Component**
- **Booking Management**: View and cancel customer bookings
- **Slot Management**: Add and manage time slots
- **Landing Page Settings**: Customize business landing page
- **Email Notifications**: Automatic email confirmations

### **BookingPage Component**
- Public booking interface
- View available slots
- Book appointments with customer details
- Real-time slot updates

## 🔐 Authentication Flow

1. **User visits app** → AuthContext checks localStorage
2. **If logged in** → Redirect to appropriate dashboard
3. **If not logged in** → Show login page
4. **After login** → Store token, redirect to dashboard
5. **API calls** → Automatically include auth token

## 📧 Email Integration

- **Customer confirmations**: Sent when bookings are made
- **Vendor notifications**: Sent when new bookings arrive
- **Cancellation emails**: Sent when bookings are cancelled
- **Professional templates**: Formatted with booking details

## 🎨 UI/UX Features

- **Responsive design**: Works on all device sizes
- **Modern styling**: Tailwind CSS with custom components
- **Loading states**: User feedback during operations
- **Error handling**: Clear error messages
- **Confirmation dialogs**: Prevent accidental actions

## 🔄 State Management

- **AuthContext**: Global authentication state
- **Component state**: Local component state
- **API state**: Loading and error states
- **Form state**: Input validation and submission

## 🛡️ Security Features

- **Token-based auth**: Secure API communication
- **Role-based access**: Different views for different users
- **Input validation**: Client-side form validation
- **Error boundaries**: Graceful error handling

## 📱 Responsive Design

- **Mobile-first**: Optimized for mobile devices
- **Tablet support**: Responsive grid layouts
- **Desktop optimization**: Full-featured desktop experience
- **Touch-friendly**: Large buttons and touch targets

## 🚀 Performance Optimizations

- **Component splitting**: Lazy loading of components
- **API caching**: Efficient data fetching
- **State optimization**: Minimal re-renders
- **Bundle optimization**: Tree shaking and code splitting

## 🔧 Development

### **Adding New Components**
1. Create component in `components/` directory
2. Import and use in `App.jsx`
3. Add any necessary API calls to `services/api.js`

### **Adding New API Endpoints**
1. Add to appropriate section in `services/api.js`
2. Use in components with proper error handling
3. Update TypeScript types if using TypeScript

### **Styling Guidelines**
- Use Tailwind CSS classes
- Follow component-specific color schemes
- Maintain consistent spacing and typography
- Ensure accessibility compliance

## 📊 Testing

- **Component testing**: Test individual components
- **Integration testing**: Test component interactions
- **API testing**: Test API service functions
- **E2E testing**: Test complete user flows

## 🚀 Deployment

1. **Build the project**:
   ```bash
   npm run build
   ```

2. **Deploy to hosting service**:
   - Vercel, Netlify, or similar
   - Configure environment variables
   - Set up custom domain if needed

## 📈 Future Enhancements

- **Real-time updates**: WebSocket integration
- **Offline support**: Service worker implementation
- **Advanced analytics**: User behavior tracking
- **Multi-language support**: Internationalization
- **Advanced booking features**: Recurring appointments, waitlists

## 🤝 Contributing

1. Follow the component structure
2. Add proper error handling
3. Include loading states
4. Test thoroughly
5. Update documentation

## 📄 License

This project is part of the DymBooking system.
