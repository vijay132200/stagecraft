// Mock integration that replaces supabaseIntegration.ts with static data
import { 
  mockAuth, 
  mockData, 
  mockInitializeDatabase, 
  mockSubscriptions,
  type MockUser,
  type MockExpert,
  type MockBooking
} from "./mockAuth";

// Re-export types for compatibility
export type DatabaseUser = MockUser;
export type DatabaseExpert = MockExpert;
export type DatabaseBooking = MockBooking;

// Mock User interface for compatibility with Supabase User type
export interface User {
  id: string;
  email?: string;
}

// Authentication Functions
export async function signUpWithEmail(
  email: string,
  password: string,
  userData: {
    name: string;
    role: "admin" | "expert" | "client";
    phone?: string;
  },
) {
  return await mockAuth.signUp(email, password, userData);
}

export async function signInWithEmail(email: string, password: string) {
  return await mockAuth.signIn(email, password);
}

export async function signOut() {
  return await mockAuth.signOut();
}

export async function getCurrentUser() {
  return await mockAuth.getCurrentUser();
}

// Expert Management Functions
export async function createExpertProfile(
  expertData: Omit<DatabaseExpert, "id" | "created_at" | "updated_at">,
) {
  return await mockData.createExpertProfile(expertData);
}

export async function getExperts(filters?: {
  status?: string;
  field?: string;
  location?: string;
  search?: string;
}) {
  return await mockData.getExperts(filters);
}

export async function getExpertById(id: string) {
  return await mockData.getExpertById(id);
}

export async function updateExpertStatus(
  expertId: string,
  status: "pending" | "approved" | "rejected",
) {
  return await mockData.updateExpertStatus(expertId, status);
}

// Booking Management Functions
export async function createBooking(
  bookingData: Omit<DatabaseBooking, "id" | "created_at" | "updated_at">,
) {
  return await mockData.createBooking(bookingData);
}

export async function getBookings(userId?: string, userRole?: string) {
  return await mockData.getBookings(userId, userRole);
}

// User Management Functions
export async function createUser(userData: {
  email: string;
  password: string;
  name: string;
  phone?: string;
  role: "expert" | "client";
}) {
  // Use the mock auth system to create a user
  const result = await mockAuth.signUp(userData.email, userData.password, {
    name: userData.name,
    role: userData.role,
    phone: userData.phone,
  });

  if (result.success && result.user) {
    return {
      success: true,
      user: {
        id: result.user.id,
        email: result.user.email,
        name: userData.name,
        role: userData.role,
      },
    };
  }

  return {
    success: false,
    error: result.error || "Failed to create user",
  };
}

export async function getUsers() {
  return await mockData.getUsers();
}

export async function updateUser(
  userId: string,
  updates: Partial<DatabaseUser>,
) {
  return await mockData.updateUser(userId, updates);
}

// Analytics Functions
export async function trackEvent(
  eventType: string,
  metadata?: any,
  userId?: string,
) {
  return await mockData.trackEvent(eventType, metadata, userId);
}

export async function getAnalytics() {
  return await mockData.getAnalytics();
}

// Database initialization
export async function initializeDatabase() {
  return await mockInitializeDatabase();
}

// Real-time subscriptions (mock)
export function subscribeToExperts(callback: (payload: any) => void) {
  return mockSubscriptions.subscribeToExperts(callback);
}

export function subscribeToBookings(callback: (payload: any) => void) {
  return mockSubscriptions.subscribeToBookings(callback);
}
