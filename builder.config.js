// Builder.io Configuration for Supabase Integration
// This file configures Builder.io to work with your Supabase data models

export const builderConfig = {
  // Your Builder.io public API key (get this from Builder.io dashboard)
  apiKey: process.env.VITE_BUILDER_PUBLIC_KEY || 'your-builder-public-key',
  
  // Supabase configuration
  supabase: {
    url: process.env.VITE_SUPABASE_URL,
    anonKey: process.env.VITE_SUPABASE_ANON_KEY
  },

  // Custom components available in Builder.io visual editor
  customComponents: [
    {
      name: 'ExpertsList',
      component: 'ExpertsList',
      inputs: [
        { name: 'filters', type: 'object', defaultValue: {} },
        { name: 'limit', type: 'number', defaultValue: 10 },
        { name: 'showFilters', type: 'boolean', defaultValue: true }
      ],
      description: 'Display a list of approved experts with filtering options'
    },
    {
      name: 'ExpertApplicationForm',
      component: 'ExpertApplicationForm',
      inputs: [],
      description: 'Form for users to apply to become experts'
    },
    {
      name: 'BookingRequestForm',
      component: 'BookingRequestForm',
      inputs: [
        { name: 'expertId', type: 'string', required: true }
      ],
      description: 'Form for booking an expert'
    },
    {
      name: 'UserBookingsList',
      component: 'UserBookingsList',
      inputs: [
        { name: 'userId', type: 'string' }
      ],
      description: 'Display user\'s bookings'
    },
    {
      name: 'ExpertBookingsList',
      component: 'ExpertBookingsList',
      inputs: [
        { name: 'expertId', type: 'string', required: true }
      ],
      description: 'Display expert\'s bookings'
    },
    {
      name: 'FeedbackForm',
      component: 'FeedbackForm',
      inputs: [
        { name: 'bookingId', type: 'string', required: true },
        { name: 'expertId', type: 'string', required: true }
      ],
      description: 'Form for submitting feedback after a booking'
    },
    {
      name: 'ExpertFeedbacksList',
      component: 'ExpertFeedbacksList',
      inputs: [
        { name: 'expertId', type: 'string', required: true }
      ],
      description: 'Display reviews and feedback for an expert'
    },
    {
      name: 'MessageForm',
      component: 'MessageForm',
      inputs: [
        { name: 'bookingId', type: 'string', required: true }
      ],
      description: 'Form for sending messages in a booking'
    },
    {
      name: 'BookingMessagesList',
      component: 'BookingMessagesList',
      inputs: [
        { name: 'bookingId', type: 'string', required: true }
      ],
      description: 'Display messages for a booking'
    },
    {
      name: 'AnalyticsDashboard',
      component: 'AnalyticsDashboard',
      inputs: [],
      description: 'Admin dashboard showing platform analytics'
    },
    {
      name: 'BuilderForm',
      component: 'BuilderForm',
      inputs: [
        { name: 'model', type: 'string', required: true },
        { name: 'fields', type: 'list', required: true },
        { name: 'title', type: 'string', defaultValue: 'Form' },
        { name: 'submitText', type: 'string', defaultValue: 'Submit' }
      ],
      description: 'Generic form component for any data model'
    },
    {
      name: 'BuilderDataList',
      component: 'BuilderDataList',
      inputs: [
        { name: 'model', type: 'string', required: true },
        { name: 'where', type: 'object', defaultValue: {} },
        { name: 'orderBy', type: 'object' },
        { name: 'limit', type: 'number' },
        { name: 'title', type: 'string' },
        { name: 'emptyMessage', type: 'string', defaultValue: 'No data found' }
      ],
      description: 'Generic data list component for any data model'
    }
  ],

  // Data sources configuration
  dataSources: [
    {
      name: 'Supabase Users',
      id: 'users',
      api: '/api/builder/query?model=users',
      fields: [
        { name: 'id', type: 'string' },
        { name: 'email', type: 'string' },
        { name: 'name', type: 'string' },
        { name: 'avatar_url', type: 'string' },
        { name: 'role', type: 'string' },
        { name: 'created_at', type: 'date' },
        { name: 'updated_at', type: 'date' }
      ]
    },
    {
      name: 'Supabase Experts',
      id: 'experts',
      api: '/api/builder/experts',
      fields: [
        { name: 'id', type: 'string' },
        { name: 'name', type: 'string' },
        { name: 'email', type: 'string' },
        { name: 'field_of_expertise', type: 'string' },
        { name: 'location', type: 'string' },
        { name: 'rating', type: 'number' },
        { name: 'fees_min', type: 'number' },
        { name: 'fees_max', type: 'number' },
        { name: 'status', type: 'string' },
        { name: 'bio', type: 'longText' }
      ]
    },
    {
      name: 'Supabase Bookings',
      id: 'bookings',
      api: '/api/builder/query?model=bookings',
      fields: [
        { name: 'id', type: 'string' },
        { name: 'client_name', type: 'string' },
        { name: 'expert_name', type: 'string' },
        { name: 'event_type', type: 'string' },
        { name: 'event_date', type: 'date' },
        { name: 'duration', type: 'number' },
        { name: 'location', type: 'string' },
        { name: 'status', type: 'string' },
        { name: 'agreed_fee', type: 'number' }
      ]
    },
    {
      name: 'Supabase Messages',
      id: 'messages',
      api: '/api/builder/query?model=messages',
      fields: [
        { name: 'id', type: 'string' },
        { name: 'sender_name', type: 'string' },
        { name: 'message', type: 'longText' },
        { name: 'timestamp', type: 'date' },
        { name: 'is_read', type: 'boolean' }
      ]
    },
    {
      name: 'Supabase Feedbacks',
      id: 'feedbacks',
      api: '/api/builder/query?model=feedbacks',
      fields: [
        { name: 'id', type: 'string' },
        { name: 'rating', type: 'number' },
        { name: 'comment', type: 'longText' },
        { name: 'created_at', type: 'date' }
      ]
    }
  ],

  // Actions configuration for Builder.io
  actions: [
    {
      name: 'Create Expert Application',
      id: 'create-expert',
      api: '/api/builder/create',
      method: 'POST',
      data: {
        model: 'experts',
        data: {
          name: '{{form.name}}',
          email: '{{form.email}}',
          phone: '{{form.phone}}',
          location: '{{form.location}}',
          bio: '{{form.bio}}',
          field_of_expertise: '{{form.field_of_expertise}}',
          experience_years: '{{form.experience_years}}',
          fees_min: '{{form.fees_min}}',
          fees_max: '{{form.fees_max}}'
        }
      }
    },
    {
      name: 'Create Booking',
      id: 'create-booking',
      api: '/api/builder/create',
      method: 'POST',
      data: {
        model: 'bookings',
        data: {
          expert_id: '{{form.expert_id}}',
          event_type: '{{form.event_type}}',
          event_date: '{{form.event_date}}',
          duration: '{{form.duration}}',
          location: '{{form.location}}',
          description: '{{form.description}}',
          agreed_fee: '{{form.agreed_fee}}'
        }
      }
    },
    {
      name: 'Submit Feedback',
      id: 'create-feedback',
      api: '/api/builder/create',
      method: 'POST',
      data: {
        model: 'feedbacks',
        data: {
          booking_id: '{{form.booking_id}}',
          expert_id: '{{form.expert_id}}',
          rating: '{{form.rating}}',
          comment: '{{form.comment}}'
        }
      }
    },
    {
      name: 'Send Message',
      id: 'create-message',
      api: '/api/builder/create',
      method: 'POST',
      data: {
        model: 'messages',
        data: {
          booking_id: '{{form.booking_id}}',
          message: '{{form.message}}'
        }
      }
    },
    {
      name: 'Update Booking Status',
      id: 'update-booking-status',
      api: '/api/builder/update',
      method: 'PUT',
      data: {
        model: 'bookings',
        data: {
          status: '{{form.status}}'
        },
        where: {
          id: '{{booking.id}}'
        }
      }
    },
    {
      name: 'Update Expert Status',
      id: 'update-expert-status',
      api: '/api/builder/update',
      method: 'PUT',
      data: {
        model: 'experts',
        data: {
          status: '{{form.status}}'
        },
        where: {
          id: '{{expert.id}}'
        }
      }
    }
  ],

  // Preview URLs for different content types
  preview: {
    expert: '/expert/{{expert.id}}',
    booking: '/booking/{{booking.id}}',
    user: '/profile/{{user.id}}'
  },

  // SEO and meta configuration
  seo: {
    titleFormat: '{{title}} | STAGECRAFT',
    descriptionFormat: '{{description}}',
    imageFormat: '{{image}}'
  }
};

// Export individual configurations for easier import
export const customComponents = builderConfig.customComponents;
export const dataSources = builderConfig.dataSources;
export const actions = builderConfig.actions;

export default builderConfig;
