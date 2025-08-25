// Builder.io Data Models for Supabase Integration
export const builderDataModels = {
  // Users table model
  users: {
    name: 'Users',
    fields: [
      { name: 'id', type: 'string', required: true, readOnly: true },
      { name: 'email', type: 'email', required: true },
      { name: 'name', type: 'string', required: true },
      { name: 'avatar_url', type: 'string' },
      { name: 'role', type: 'enum', enum: ['client', 'expert', 'admin'] },
      { name: 'created_at', type: 'datetime', readOnly: true },
      { name: 'updated_at', type: 'datetime', readOnly: true }
    ],
    permissions: {
      read: ['public'],
      create: ['authenticated'],
      update: ['owner', 'admin'],
      delete: ['admin']
    }
  },

  // Experts table model
  experts: {
    name: 'Experts',
    fields: [
      { name: 'id', type: 'string', required: true, readOnly: true },
      { name: 'user_id', type: 'reference', ref: 'users', required: true },
      { name: 'name', type: 'string', required: true },
      { name: 'email', type: 'email', required: true },
      { name: 'phone', type: 'string' },
      { name: 'location', type: 'string' },
      { name: 'bio', type: 'longText' },
      { name: 'field_of_expertise', type: 'string', required: true },
      { name: 'experience_years', type: 'number' },
      { name: 'fees_min', type: 'number' },
      { name: 'fees_max', type: 'number' },
      { name: 'availability_start', type: 'time' },
      { name: 'availability_end', type: 'time' },
      { name: 'topics', type: 'list', subFields: [{ name: 'topic', type: 'string' }] },
      { name: 'languages', type: 'list', subFields: [{ name: 'language', type: 'string' }] },
      { name: 'social_links', type: 'list', subFields: [
        { name: 'platform', type: 'string' },
        { name: 'url', type: 'url' }
      ]},
      { name: 'avatar', type: 'file' },
      { name: 'status', type: 'enum', enum: ['pending', 'approved', 'rejected', 'suspended'] },
      { name: 'rating', type: 'number', readOnly: true },
      { name: 'total_bookings', type: 'number', readOnly: true },
      { name: 'created_at', type: 'datetime', readOnly: true },
      { name: 'updated_at', type: 'datetime', readOnly: true }
    ],
    permissions: {
      read: ['public'],
      create: ['authenticated'],
      update: ['owner', 'admin'],
      delete: ['admin']
    }
  },

  // Bookings table model
  bookings: {
    name: 'Bookings',
    fields: [
      { name: 'id', type: 'string', required: true, readOnly: true },
      { name: 'client_id', type: 'reference', ref: 'users', required: true },
      { name: 'expert_id', type: 'reference', ref: 'experts', required: true },
      { name: 'expert_name', type: 'string', required: true },
      { name: 'client_name', type: 'string', required: true },
      { name: 'client_email', type: 'email', required: true },
      { name: 'event_type', type: 'string', required: true },
      { name: 'event_date', type: 'datetime', required: true },
      { name: 'duration', type: 'number', required: true },
      { name: 'location', type: 'string' },
      { name: 'description', type: 'longText' },
      { name: 'agreed_fee', type: 'number' },
      { name: 'status', type: 'enum', enum: ['pending', 'confirmed', 'completed', 'cancelled'] },
      { name: 'payment_status', type: 'enum', enum: ['pending', 'paid', 'refunded'] },
      { name: 'created_at', type: 'datetime', readOnly: true },
      { name: 'updated_at', type: 'datetime', readOnly: true }
    ],
    permissions: {
      read: ['owner', 'admin'],
      create: ['authenticated'],
      update: ['owner', 'expert', 'admin'],
      delete: ['admin']
    }
  },

  // Messages table model
  messages: {
    name: 'Messages',
    fields: [
      { name: 'id', type: 'string', required: true, readOnly: true },
      { name: 'booking_id', type: 'reference', ref: 'bookings', required: true },
      { name: 'sender_id', type: 'reference', ref: 'users', required: true },
      { name: 'sender_name', type: 'string', required: true },
      { name: 'message', type: 'longText', required: true },
      { name: 'timestamp', type: 'datetime', readOnly: true },
      { name: 'is_read', type: 'boolean', default: false }
    ],
    permissions: {
      read: ['booking_participants', 'admin'],
      create: ['booking_participants'],
      update: ['sender', 'admin'],
      delete: ['admin']
    }
  },

  // Feedbacks table model
  feedbacks: {
    name: 'Feedbacks',
    fields: [
      { name: 'id', type: 'string', required: true, readOnly: true },
      { name: 'booking_id', type: 'reference', ref: 'bookings', required: true },
      { name: 'expert_id', type: 'reference', ref: 'experts', required: true },
      { name: 'client_id', type: 'reference', ref: 'users', required: true },
      { name: 'rating', type: 'number', required: true, min: 1, max: 5 },
      { name: 'comment', type: 'longText' },
      { name: 'created_at', type: 'datetime', readOnly: true }
    ],
    permissions: {
      read: ['public'],
      create: ['booking_client'],
      update: ['owner', 'admin'],
      delete: ['admin']
    }
  },

  // Analytics table model
  analytics: {
    name: 'Analytics',
    fields: [
      { name: 'id', type: 'string', required: true, readOnly: true },
      { name: 'event_type', type: 'string', required: true },
      { name: 'user_id', type: 'reference', ref: 'users' },
      { name: 'metadata', type: 'object' },
      { name: 'timestamp', type: 'datetime', readOnly: true }
    ],
    permissions: {
      read: ['admin'],
      create: ['system'],
      update: ['admin'],
      delete: ['admin']
    }
  },

  // User passwords table model (admin only)
  user_passwords: {
    name: 'User Passwords',
    fields: [
      { name: 'id', type: 'string', required: true, readOnly: true },
      { name: 'user_id', type: 'reference', ref: 'users', required: true },
      { name: 'password_hash', type: 'string', required: true, hidden: true },
      { name: 'created_at', type: 'datetime', readOnly: true },
      { name: 'updated_at', type: 'datetime', readOnly: true }
    ],
    permissions: {
      read: ['admin'],
      create: ['system'],
      update: ['system'],
      delete: ['admin']
    }
  }
};

// Builder.io query configurations for common use cases
export const builderQueries = {
  // Get approved experts with pagination
  approvedExperts: {
    model: 'experts',
    query: {
      where: { status: 'approved' },
      orderBy: { rating: 'desc' },
      limit: 10,
      offset: 0
    }
  },

  // Get user's bookings
  userBookings: {
    model: 'bookings',
    query: {
      where: { client_id: '{{user.id}}' },
      orderBy: { created_at: 'desc' }
    }
  },

  // Get expert's bookings
  expertBookings: {
    model: 'bookings',
    query: {
      where: { expert_id: '{{expert.id}}' },
      orderBy: { created_at: 'desc' }
    }
  },

  // Get messages for a booking
  bookingMessages: {
    model: 'messages',
    query: {
      where: { booking_id: '{{booking.id}}' },
      orderBy: { timestamp: 'asc' }
    }
  },

  // Get expert feedbacks
  expertFeedbacks: {
    model: 'feedbacks',
    query: {
      where: { expert_id: '{{expert.id}}' },
      orderBy: { created_at: 'desc' },
      limit: 20
    }
  },

  // Search experts by field and location
  searchExperts: {
    model: 'experts',
    query: {
      where: {
        status: 'approved',
        field_of_expertise: '{{filters.field}}',
        location: { contains: '{{filters.location}}' }
      },
      orderBy: { rating: 'desc' }
    }
  }
};

// Builder.io form configurations
export const builderForms = {
  expertApplication: {
    model: 'experts',
    fields: [
      'name', 'email', 'phone', 'location', 'bio', 
      'field_of_expertise', 'experience_years', 'fees_min', 'fees_max',
      'availability_start', 'availability_end', 'topics', 'languages', 'social_links'
    ],
    validation: {
      name: { required: true, minLength: 2 },
      email: { required: true, email: true },
      field_of_expertise: { required: true },
      experience_years: { required: true, min: 0 }
    }
  },

  bookingRequest: {
    model: 'bookings',
    fields: [
      'expert_id', 'event_type', 'event_date', 'duration', 
      'location', 'description', 'agreed_fee'
    ],
    validation: {
      expert_id: { required: true },
      event_type: { required: true },
      event_date: { required: true },
      duration: { required: true, min: 1 }
    }
  },

  feedback: {
    model: 'feedbacks',
    fields: ['booking_id', 'expert_id', 'rating', 'comment'],
    validation: {
      rating: { required: true, min: 1, max: 5 },
      comment: { maxLength: 1000 }
    }
  },

  message: {
    model: 'messages',
    fields: ['booking_id', 'message'],
    validation: {
      message: { required: true, minLength: 1, maxLength: 2000 }
    }
  }
};
