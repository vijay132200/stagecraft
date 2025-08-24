// Mock authentication and data system to replace Supabase
import { mockProfessionals, fieldsOfExpertise } from "./mockData";

// Mock user types
export interface MockUser {
  id: string;
  email: string;
  name: string;
  role: "admin" | "expert" | "client";
  status: "active" | "pending" | "suspended" | "rejected";
  phone?: string;
  created_at: string;
  updated_at: string;
}

export interface MockExpert {
  id: string;
  user_id: string;
  name: string;
  email: string;
  phone?: string;
  bio: string;
  field_of_expertise: string;
  topics: string[];
  experience_years: number;
  fees_min: number;
  fees_max: number;
  location: string;
  availability: "available" | "busy" | "unavailable";
  availability_start?: string;
  availability_end?: string;
  status: "pending" | "approved" | "rejected";
  avatar?: string;
  social_links?: { platform: string; url: string }[];
  languages?: string[];
  created_at: string;
  updated_at: string;
}

export interface MockBooking {
  id: string;
  client_id: string;
  expert_id: string;
  client_name: string;
  client_email: string;
  client_phone?: string;
  organization?: string;
  event_type: string;
  event_date?: string;
  duration_hours?: number;
  audience_size?: number;
  budget_range?: string;
  message: string;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  created_at: string;
  updated_at: string;
}

// Mock users data
export const mockUsers: MockUser[] = [
  {
    id: "user-1",
    email: "admin@stagecraft.com",
    name: "Admin User",
    role: "admin",
    status: "active",
    phone: "+1-555-0001",
    created_at: "2024-01-01T00:00:00Z",
    updated_at: "2024-01-01T00:00:00Z",
  },
  {
    id: "user-2",
    email: "client@example.com",
    name: "John Client",
    role: "client",
    status: "active",
    phone: "+1-555-0002",
    created_at: "2024-01-02T00:00:00Z",
    updated_at: "2024-01-02T00:00:00Z",
  },
  {
    id: "user-3",
    email: "sarah.chen@example.com",
    name: "Dr. Sarah Chen",
    role: "expert",
    status: "active",
    phone: "+1-555-0003",
    created_at: "2024-01-03T00:00:00Z",
    updated_at: "2024-01-03T00:00:00Z",
  },
  {
    id: "user-4",
    email: "maria.rodriguez@example.com",
    name: "Maria Rodriguez",
    role: "expert",
    status: "active",
    phone: "+1-555-0004",
    created_at: "2024-01-04T00:00:00Z",
    updated_at: "2024-01-04T00:00:00Z",
  },
  {
    id: "user-5",
    email: "james.wilson@example.com",
    name: "Prof. James Wilson",
    role: "expert",
    status: "active",
    phone: "+1-555-0005",
    created_at: "2024-01-05T00:00:00Z",
    updated_at: "2024-01-05T00:00:00Z",
  },
];

// Convert mock professionals to mock experts
export const mockExperts: MockExpert[] = mockProfessionals.map((prof, index) => ({
  id: prof.id,
  user_id: `user-${parseInt(prof.id) + 2}`, // Offset to match user IDs
  name: prof.name,
  email: prof.name.toLowerCase().replace(/[^a-z ]/g, '').replace(/ /g, '.') + '@example.com',
  bio: prof.bio,
  field_of_expertise: prof.field_of_expertise,
  topics: prof.topics,
  experience_years: prof.experience_years || 10,
  fees_min: prof.fees_min,
  fees_max: prof.fees_max,
  location: prof.location,
  availability: prof.currently_available ? "available" : "busy",
  availability_start: prof.availability_start,
  availability_end: prof.availability_end,
  status: "approved",
  avatar: prof.photo,
  social_links: prof.social_links,
  languages: prof.languages,
  created_at: `2024-01-${String(index + 3).padStart(2, '0')}T00:00:00Z`,
  updated_at: `2024-01-${String(index + 3).padStart(2, '0')}T00:00:00Z`,
}));

// Mock bookings data
export const mockBookings: MockBooking[] = [
  {
    id: "booking-1",
    client_id: "user-2",
    expert_id: "1",
    client_name: "John Client",
    client_email: "client@example.com",
    client_phone: "+1-555-0002",
    organization: "Tech Corp",
    event_type: "Corporate Workshop",
    event_date: "2024-03-15",
    duration_hours: 3,
    audience_size: 50,
    budget_range: "5000-10000",
    message: "Looking for an AI workshop for our development team.",
    status: "pending",
    created_at: "2024-01-15T00:00:00Z",
    updated_at: "2024-01-15T00:00:00Z",
  },
  {
    id: "booking-2",
    client_id: "user-2",
    expert_id: "2",
    client_name: "John Client",
    client_email: "client@example.com",
    organization: "Arts Foundation",
    event_type: "Performance",
    event_date: "2024-04-20",
    duration_hours: 2,
    audience_size: 100,
    budget_range: "3000-5000",
    message: "Need a contemporary dance performance for our gala.",
    status: "confirmed",
    created_at: "2024-01-20T00:00:00Z",
    updated_at: "2024-01-22T00:00:00Z",
  },
];

// Current mock session state
let currentMockUser: MockUser | null = null;
let isAuthenticated = false;

// Mock authentication functions
export const mockAuth = {
  // Sign up function
  signUp: async (email: string, password: string, userData: {
    name: string;
    role: "admin" | "expert" | "client";
    phone?: string;
  }) => {
    await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network delay
    
    // Check if user already exists
    const existingUser = mockUsers.find(u => u.email === email);
    if (existingUser) {
      return {
        success: false,
        error: "User with this email already exists"
      };
    }

    // Create new user
    const newUser: MockUser = {
      id: `user-${Date.now()}`,
      email,
      name: userData.name,
      role: userData.role,
      status: userData.role === "expert" ? "pending" : "active",
      phone: userData.phone,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    mockUsers.push(newUser);
    currentMockUser = newUser;
    isAuthenticated = true;

    return {
      success: true,
      user: { id: newUser.id, email: newUser.email },
      profile: newUser,
      needsEmailVerification: false,
    };
  },

  // Sign in function
  signIn: async (email: string, password: string) => {
    await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network delay
    
    const user = mockUsers.find(u => u.email === email);
    if (!user) {
      return {
        success: false,
        error: "Invalid email or password"
      };
    }

    currentMockUser = user;
    isAuthenticated = true;

    return {
      success: true,
      user: { id: user.id, email: user.email },
      profile: user,
      session: { access_token: "mock-token" },
    };
  },

  // Sign out function
  signOut: async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    currentMockUser = null;
    isAuthenticated = false;
    return { success: true };
  },

  // Get current user
  getCurrentUser: async () => {
    await new Promise(resolve => setTimeout(resolve, 100));
    return {
      success: true,
      user: currentMockUser ? { id: currentMockUser.id, email: currentMockUser.email } : null,
      profile: currentMockUser,
    };
  },

  // Check if authenticated
  isAuthenticated: () => isAuthenticated,

  // Get current session
  getSession: async () => {
    return {
      success: true,
      session: isAuthenticated ? { access_token: "mock-token" } : null
    };
  }
};

// Mock data functions
export const mockData = {
  // Expert functions
  getExperts: async (filters?: {
    status?: string;
    field?: string;
    location?: string;
    search?: string;
  }) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    let experts = [...mockExperts];

    if (filters?.status) {
      experts = experts.filter(e => e.status === filters.status);
    }

    if (filters?.field && filters.field !== "all") {
      experts = experts.filter(e => e.field_of_expertise === filters.field);
    }

    if (filters?.location && filters.location !== "all") {
      experts = experts.filter(e => 
        e.location.toLowerCase().includes(filters.location!.toLowerCase())
      );
    }

    if (filters?.search) {
      const searchLower = filters.search.toLowerCase();
      experts = experts.filter(e =>
        e.name.toLowerCase().includes(searchLower) ||
        e.bio.toLowerCase().includes(searchLower) ||
        e.topics.some(topic => topic.toLowerCase().includes(searchLower))
      );
    }

    return {
      success: true,
      experts: experts.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    };
  },

  getExpertById: async (id: string) => {
    await new Promise(resolve => setTimeout(resolve, 200));
    const expert = mockExperts.find(e => e.id === id);
    if (!expert) {
      return { success: false, error: "Expert not found" };
    }
    return { success: true, expert };
  },

  updateExpertStatus: async (expertId: string, status: "pending" | "approved" | "rejected") => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const expert = mockExperts.find(e => e.id === expertId);
    if (!expert) {
      return { success: false, error: "Expert not found" };
    }
    expert.status = status;
    expert.updated_at = new Date().toISOString();
    return { success: true, expert };
  },

  createExpertProfile: async (expertData: Omit<MockExpert, "id" | "created_at" | "updated_at">) => {
    await new Promise(resolve => setTimeout(resolve, 400));
    const newExpert: MockExpert = {
      ...expertData,
      id: `expert-${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    mockExperts.push(newExpert);
    return { success: true, expert: newExpert };
  },

  // Booking functions
  getBookings: async (userId?: string, userRole?: string) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    let bookings = [...mockBookings];

    if (userId && userRole === "expert") {
      bookings = bookings.filter(b => b.expert_id === userId);
    } else if (userId && userRole === "client") {
      bookings = bookings.filter(b => b.client_id === userId);
    }

    // Add expert info to bookings
    const bookingsWithExperts = bookings.map(booking => ({
      ...booking,
      expert: mockExperts.find(e => e.id === booking.expert_id)
    }));

    return {
      success: true,
      bookings: bookingsWithExperts.sort((a, b) => 
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )
    };
  },

  createBooking: async (bookingData: Omit<MockBooking, "id" | "created_at" | "updated_at">) => {
    await new Promise(resolve => setTimeout(resolve, 400));
    const newBooking: MockBooking = {
      ...bookingData,
      id: `booking-${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    mockBookings.push(newBooking);
    return { success: true, booking: newBooking };
  },

  // User functions
  getUsers: async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return {
      success: true,
      users: [...mockUsers].sort((a, b) => 
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )
    };
  },

  updateUser: async (userId: string, updates: Partial<MockUser>) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const userIndex = mockUsers.findIndex(u => u.id === userId);
    if (userIndex === -1) {
      return { success: false, error: "User not found" };
    }
    mockUsers[userIndex] = {
      ...mockUsers[userIndex],
      ...updates,
      updated_at: new Date().toISOString()
    };
    return { success: true, user: mockUsers[userIndex] };
  },

  // Analytics functions
  getAnalytics: async () => {
    await new Promise(resolve => setTimeout(resolve, 200));
    return {
      success: true,
      analytics: {
        totalUsers: mockUsers.length,
        totalExperts: mockExperts.length,
        totalBookings: mockBookings.length,
        pendingApprovals: mockExperts.filter(e => e.status === "pending").length,
        monthlyRevenue: 0,
        lastUpdated: new Date().toISOString(),
      }
    };
  },

  // Track event function (no-op for mock)
  trackEvent: async (eventType: string, metadata?: any, userId?: string) => {
    return { success: true };
  }
};

// Database initialization function (always succeeds for mock)
export const mockInitializeDatabase = async () => {
  await new Promise(resolve => setTimeout(resolve, 100));
  return { success: true };
};

// Mock subscription functions (no-op)
export const mockSubscriptions = {
  subscribeToExperts: (callback: (payload: any) => void) => ({
    unsubscribe: () => {}
  }),
  subscribeToBookings: (callback: (payload: any) => void) => ({
    unsubscribe: () => {}
  })
};
