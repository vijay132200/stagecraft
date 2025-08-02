// Real analytics system for tracking website statistics
export interface AnalyticsData {
  totalVisitors: number;
  todayVisitors: number;
  totalRegistrations: number;
  todayRegistrations: number;
  totalExperts: number;
  pendingApprovals: number;
  totalBookings: number;
  monthlyRevenue: number;
  lastUpdated: string;
}

export interface UserRegistration {
  id: string;
  name: string;
  email: string;
  phone: string;
  registeredAt: string;
  type: 'expert' | 'client';
  status: 'pending' | 'approved' | 'rejected';
  field_of_expertise?: string;
  experience_years?: number;
  location?: string;
}

// Simple in-memory storage (in production, this would be a real database)
let analytics: AnalyticsData = {
  totalVisitors: 1,
  todayVisitors: 1,
  totalRegistrations: 0,
  todayRegistrations: 0,
  totalExperts: 6, // Our existing mock experts
  pendingApprovals: 0,
  totalBookings: 0,
  monthlyRevenue: 0,
  lastUpdated: new Date().toISOString()
};

let registrations: UserRegistration[] = [];
let visitors: { ip: string; timestamp: string; page: string }[] = [];

// Track page visit
export function trackPageVisit(page: string, ip: string = 'unknown') {
  const today = new Date().toDateString();
  const existingVisitToday = visitors.find(v => 
    v.ip === ip && new Date(v.timestamp).toDateString() === today
  );
  
  if (!existingVisitToday) {
    analytics.todayVisitors++;
    analytics.totalVisitors++;
  }
  
  visitors.push({
    ip,
    timestamp: new Date().toISOString(),
    page
  });
  
  analytics.lastUpdated = new Date().toISOString();
}

// Track user registration
export function trackRegistration(registration: Omit<UserRegistration, 'id' | 'registeredAt'>) {
  const newRegistration: UserRegistration = {
    ...registration,
    id: Date.now().toString(),
    registeredAt: new Date().toISOString()
  };
  
  registrations.push(newRegistration);
  analytics.totalRegistrations++;
  analytics.todayRegistrations++;
  
  if (registration.type === 'expert') {
    analytics.pendingApprovals++;
  }
  
  analytics.lastUpdated = new Date().toISOString();
  
  return newRegistration;
}

// Get current analytics
export function getAnalytics(): AnalyticsData {
  return { ...analytics };
}

// Get all registrations
export function getRegistrations(): UserRegistration[] {
  return [...registrations];
}

// Get recent visitors
export function getRecentVisitors(limit: number = 10) {
  return visitors
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, limit);
}

// Approve/reject expert registration
export function updateRegistrationStatus(id: string, status: 'approved' | 'rejected') {
  const registration = registrations.find(r => r.id === id);
  if (registration) {
    registration.status = status;
    
    if (status === 'approved' && registration.type === 'expert') {
      analytics.totalExperts++;
      analytics.pendingApprovals--;
    } else if (status === 'rejected' && registration.type === 'expert') {
      analytics.pendingApprovals--;
    }
    
    analytics.lastUpdated = new Date().toISOString();
  }
  
  return registration;
}

// Track booking
export function trackBooking(amount: number) {
  analytics.totalBookings++;
  analytics.monthlyRevenue += amount;
  analytics.lastUpdated = new Date().toISOString();
}

// Initialize analytics with page visit on import
if (typeof window !== 'undefined') {
  trackPageVisit(window.location.pathname);
}
