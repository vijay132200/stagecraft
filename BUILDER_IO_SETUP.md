# Builder.io + Supabase Integration Setup

This document provides a complete guide for integrating Builder.io CMS with your Supabase database to enable visual data binding and CRUD operations.

## 🚀 Quick Start

### Step 1: Connect to Builder.io CMS
1. [Connect to Builder CMS](#open-mcp-popover) through the MCP integration
2. Get your Builder.io public API key from the dashboard
3. Set the environment variable: `VITE_BUILDER_PUBLIC_KEY=your-key-here`

### Step 2: Automatic Setup
All Supabase tables and models have been automatically configured:
- ✅ Data models created for all 6 tables
- ✅ API endpoints configured
- ✅ CRUD operations enabled
- ✅ Authentication context integrated
- ✅ React components ready for use

## 📊 Available Data Models

### Tables Integrated:
1. **Users** - User accounts and profiles
2. **Experts** - Expert profiles and information  
3. **Bookings** - Booking requests and confirmations
4. **Messages** - Communication between users
5. **Feedbacks** - Reviews and ratings
6. **Analytics** - Platform usage data

## 🔧 API Endpoints

All endpoints are available at `/api/builder/`:

### Query Endpoints
- `GET /api/builder/query` - Generic query with filters
- `GET /api/builder/experts` - Expert filtering and search
- `GET /api/builder/bookings/:userId` - User-specific bookings
- `GET /api/builder/messages/:bookingId` - Booking messages
- `GET /api/builder/feedbacks/:expertId` - Expert reviews
- `GET /api/builder/analytics` - Platform analytics

### CRUD Endpoints
- `POST /api/builder/create` - Create new records
- `PUT /api/builder/update` - Update existing records
- `DELETE /api/builder/delete` - Delete records
- `GET /api/builder/models` - Get available data models

## 🎨 Ready-to-Use Components

### Data Display Components
All components are drag-and-drop ready in Builder.io:

```tsx
// Display approved experts with filtering
<ExpertsList filters={{ field: "Technology" }} />

// Show user's bookings
<UserBookingsList userId="user-id" />

// Display expert's bookings
<ExpertBookingsList expertId="expert-id" />

// Show messages for a booking
<BookingMessagesList bookingId="booking-id" />

// Display reviews for an expert
<ExpertFeedbacksList expertId="expert-id" />

// Analytics dashboard
<AnalyticsDashboard />
```

### Form Components
Auto-generated forms with validation:

```tsx
// Expert application form
<ExpertApplicationForm />

// Booking request form
<BookingRequestForm expertId="expert-id" />

// Feedback submission form
<FeedbackForm bookingId="booking-id" expertId="expert-id" />

// Message form
<MessageForm bookingId="booking-id" />

// Generic form for any model
<BuilderForm 
  model="experts" 
  fields={["name", "email", "bio"]}
  title="Expert Application"
/>
```

### Generic Components
Flexible components for any data model:

```tsx
// Generic data list
<BuilderDataList 
  model="bookings"
  where={{ status: "pending" }}
  orderBy={{ created_at: "desc" }}
  renderItem={(booking) => <BookingCard booking={booking} />}
/>

// Generic form
<BuilderForm 
  model="messages"
  fields={["message"]}
  onSuccess={(data) => console.log("Message sent:", data)}
/>
```

## 🔐 Authentication & Permissions

### User Context
All components automatically have access to:
- Current user information
- Authentication status
- User role (client, expert, admin)

### Permission System
Built-in permissions for each table:
- **Read**: Who can view records
- **Create**: Who can create new records
- **Update**: Who can modify records
- **Delete**: Who can delete records

### User-Specific Data
Components automatically filter data based on user context:
- Users see only their own bookings
- Experts see bookings for their services
- Messages are filtered by booking participants

## 📋 Form Validation

### Automatic Validation
Forms include built-in validation:
- Required fields
- Email format validation
- Number range validation
- String length limits
- Custom validation rules

### Error Handling
- User-friendly error messages
- Success notifications
- Loading states
- Form reset after success

## 🔍 Filtering & Sorting

### Query Filters
```javascript
// Filter experts by field and location
{
  where: {
    status: 'approved',
    field_of_expertise: 'Technology',
    location: { contains: 'New York' }
  }
}

// Complex filtering
{
  where: {
    created_at: { gte: '2024-01-01' },
    rating: { gt: 4 },
    status: { in: ['approved', 'featured'] }
  }
}
```

### Sorting Options
```javascript
{
  orderBy: { 
    rating: 'desc',     // High to low rating
    created_at: 'asc'   // Oldest first
  }
}
```

### Pagination
```javascript
{
  limit: 10,    // Number of records
  offset: 20    // Skip first 20 records
}
```

## 🎯 Common Use Cases

### 1. Expert Directory Page
```tsx
function ExpertDirectory() {
  return (
    <BuilderDataProvider>
      <ExpertsList 
        filters={{ status: 'approved' }}
        limit={12}
        showFilters={true}
      />
    </BuilderDataProvider>
  );
}
```

### 2. User Dashboard
```tsx
function UserDashboard() {
  const { user } = useBuilderData();
  
  return (
    <div>
      <UserBookingsList userId={user?.id} />
      <h2>Recent Messages</h2>
      {/* Messages will be filtered by user's bookings */}
    </div>
  );
}
```

### 3. Booking Management
```tsx
function BookingDetail({ bookingId }) {
  return (
    <div>
      <BookingMessagesList bookingId={bookingId} />
      <MessageForm bookingId={bookingId} />
      <FeedbackForm bookingId={bookingId} />
    </div>
  );
}
```

### 4. Admin Dashboard
```tsx
function AdminDashboard() {
  return (
    <div>
      <AnalyticsDashboard />
      <BuilderDataList 
        model="experts"
        where={{ status: 'pending' }}
        title="Pending Expert Applications"
      />
    </div>
  );
}
```

## 🔄 Real-time Updates

### Automatic Cache Invalidation
- Forms automatically refresh related data after submission
- Updates trigger cache invalidation
- Real-time UI updates without page refresh

### Manual Cache Control
```tsx
function MyComponent() {
  const { invalidateCache } = useBuilderData();
  
  const handleRefresh = () => {
    invalidateCache(); // Clear all cache
    // or
    invalidateCache('specific-query-key'); // Clear specific cache
  };
}
```

## 🛠️ Customization

### Custom Components
Create your own data-bound components:

```tsx
function CustomExpertCard({ expert }) {
  const { mutate } = useBuilderMutation();
  
  const handleStatusUpdate = async () => {
    await mutate('update', {
      model: 'experts',
      data: { status: 'approved' },
      where: { id: expert.id }
    });
  };
  
  return (
    <div>
      <h3>{expert.name}</h3>
      <button onClick={handleStatusUpdate}>
        Approve Expert
      </button>
    </div>
  );
}
```

### Custom Hooks
Use the built-in hooks for data operations:

```tsx
function useExpertData(expertId) {
  const { data, loading, error } = useBuilderQuery({
    model: 'experts',
    where: { id: expertId }
  }, [expertId]);
  
  return { expert: data?.[0], loading, error };
}
```

## 📁 File Structure

```
├── shared/
│   ├── builder-models.ts      # Data model definitions
│   ├── builder-api.ts         # API functions
│   └── builder-config.js      # Builder.io configuration
├── client/
│   └── components/
│       └── builder/
│           ├── BuilderDataProvider.tsx    # Data context
│           ├── BuilderForms.tsx           # Form components
│           └── BuilderDataDisplay.tsx     # Display components
├── server/
│   └── routes/
│       └── builder-api.ts     # API endpoints
└── BUILDER_IO_SETUP.md       # This documentation
```

## 🚦 Example Page

Visit `/builder-example` to see all components in action with live data!

## 🔧 Environment Variables

Required environment variables:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_BUILDER_PUBLIC_KEY=your-builder-key
```

## 📞 Support

If you need help with the Builder.io integration:
1. Check the example page at `/builder-example`
2. Review the API documentation above
3. Test components individually before combining
4. Use browser dev tools to inspect API calls

## 🎉 You're Ready!

Your Builder.io + Supabase integration is complete! You can now:
- ✅ Visually build pages with live data
- ✅ Create forms that save to Supabase
- ✅ Display filtered and sorted data
- ✅ Handle user authentication
- ✅ Build admin interfaces
- ✅ Create real-time applications

Connect to Builder.io CMS and start building amazing data-driven experiences!
