// Complete backend database system for STAGECRAFT platform
import { trackRegistration } from "./analytics";

// Enhanced User interface
export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role: "admin" | "expert" | "client";
  status: "active" | "pending" | "suspended" | "rejected";
  profilePicture?: string;
  createdAt: string;
  lastLogin?: string;
  emailVerified: boolean;
  profile?: UserProfile;
}

export interface UserProfile {
  bio?: string;
  location?: string;
  website?: string;
  socialLinks?: { platform: string; url: string }[];
  preferences?: any;
}

// Expert interface with full details
export interface Expert {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  bio: string;
  field_of_expertise: string;
  experience_years: number;
  fees_min: number;
  fees_max: number;
  topics: string[];
  languages: string[];
  socialLinks: { platform: string; url: string }[];
  avatar?: string;
  status: "pending" | "approved" | "rejected" | "suspended";
  rating: number;
  totalBookings: number;
  availability: "available" | "busy" | "away";
  availabilityDetails?: {
    availableFrom?: string;
    availableTo?: string;
    timeZone?: string;
    workingHours?: { start: string; end: string };
  };
  documents?: { type: string; url: string; verified: boolean }[];
  verification: {
    emailVerified: boolean;
    phoneVerified: boolean;
    documentsVerified: boolean;
    backgroundCheck: boolean;
  };
  createdAt: string;
  updatedAt: string;
  approvedAt?: string;
  approvedBy?: string;
}

// Booking system
export interface Booking {
  id: string;
  clientId: string;
  expertId: string;
  expertName: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  eventType: string;
  eventDate: string;
  duration: number; // in hours
  location: string;
  isVirtual: boolean;
  description: string;
  requirements?: string;
  agreedFee: number;
  currency: string;
  status: "pending" | "confirmed" | "completed" | "cancelled" | "disputed";
  paymentStatus: "pending" | "paid" | "refunded" | "failed";
  paymentMethod?: string;
  transactionId?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  confirmedAt?: string;
  completedAt?: string;
}

// Message system
export interface Message {
  id: string;
  bookingId?: string;
  senderId: string;
  receiverId: string;
  senderName: string;
  subject?: string;
  message: string;
  type: "booking" | "support" | "general";
  attachments?: { filename: string; url: string; size: number }[];
  timestamp: string;
  isRead: boolean;
  readAt?: string;
}

// Review system
export interface Review {
  id: string;
  bookingId: string;
  expertId: string;
  clientId: string;
  clientName: string;
  rating: number; // 1-5
  comment: string;
  pros?: string[];
  cons?: string[];
  wouldRecommend: boolean;
  isAnonymous: boolean;
  isVerified: boolean;
  createdAt: string;
  response?: {
    message: string;
    timestamp: string;
  };
}

// Notification system
export interface Notification {
  id: string;
  userId: string;
  type: "booking" | "message" | "payment" | "system" | "review";
  title: string;
  message: string;
  priority: "low" | "medium" | "high" | "urgent";
  isRead: boolean;
  actionUrl?: string;
  metadata?: any;
  createdAt: string;
  readAt?: string;
  expiresAt?: string;
}

// Analytics interfaces
export interface PlatformAnalytics {
  totalUsers: number;
  totalExperts: number;
  totalClients: number;
  pendingExperts: number;
  approvedExperts: number;
  totalBookings: number;
  completedBookings: number;
  totalRevenue: number;
  monthlyRevenue: number;
  averageRating: number;
  totalReviews: number;
  activeUsers: number;
  newRegistrations: {
    today: number;
    thisWeek: number;
    thisMonth: number;
  };
  bookingStats: {
    pending: number;
    confirmed: number;
    completed: number;
    cancelled: number;
  };
  lastUpdated: string;
}

import {
  getStoredExperts,
  getStoredUsers,
  getStoredPasswords,
  saveExpertsToStorage,
  saveUsersToStorage,
  savePasswordsToStorage,
  debugStorageState,
} from "./persistentDatabase";

// Initialize from localStorage or use defaults
let users: User[] =
  getStoredUsers().length > 0
    ? getStoredUsers()
    : [
        {
          id: "admin-1",
          email: "grishab995@gmail.com",
          name: "Hardik Pandya",
          role: "admin",
          status: "active",
          emailVerified: true,
          createdAt: new Date().toISOString(),
          lastLogin: new Date().toISOString(),
        },
      ];

let passwords: { email: string; password: string }[] =
  getStoredPasswords().length > 0
    ? getStoredPasswords()
    : [{ email: "grishab995@gmail.com", password: "Vijaymallya735" }];

let experts: Expert[] = getStoredExperts();
let bookings: Booking[] = [];
let messages: Message[] = [];
let reviews: Review[] = [];
let notifications: Notification[] = [];

// Utility functions
function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function generateUniqueEmail(): string {
  return `user${Date.now()}@example.com`;
}

// User Management Functions
export function createUser(userData: {
  email: string;
  password: string;
  name: string;
  phone?: string;
  role: "expert" | "client";
}): { success: boolean; user?: User; error?: string } {
  try {
    // Check if user already exists
    const existingUser = users.find(
      (u) => u.email.toLowerCase() === userData.email.toLowerCase(),
    );
    if (existingUser) {
      return {
        success: false,
        error:
          "An account with this email already exists. Please sign in or use a different email.",
      };
    }

    const newUser: User = {
      id: generateId(),
      email: userData.email.toLowerCase(),
      name: userData.name,
      phone: userData.phone,
      role: userData.role,
      status: userData.role === "expert" ? "pending" : "active",
      emailVerified: false,
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    passwords.push({
      email: userData.email.toLowerCase(),
      password: userData.password,
    });

    // Save to persistent storage
    saveUsersToStorage(users);
    savePasswordsToStorage(passwords);

    // Track registration
    trackRegistration({
      name: userData.name,
      email: userData.email,
      phone: userData.phone || "",
      type: userData.role,
      status:
        newUser.status === "active"
          ? "approved"
          : (newUser.status as "pending" | "approved" | "rejected"),
    });

    // Create welcome notification
    createNotification(
      newUser.id,
      "system",
      "Welcome to STAGECRAFT!",
      `Welcome ${userData.name}! Your account has been created successfully.`,
      "medium",
    );

    return { success: true, user: newUser };
  } catch (error) {
    return {
      success: false,
      error: "Failed to create account. Please try again.",
    };
  }
}

export function loginUser(credentials: { email: string; password: string }): {
  success: boolean;
  user?: User;
  error?: string;
} {
  try {
    const email = credentials.email.toLowerCase();
    const user = users.find((u) => u.email === email);

    if (!user) {
      return {
        success: false,
        error: "No account found with this email address.",
      };
    }

    const passwordEntry = passwords.find((p) => p.email === email);
    if (!passwordEntry || passwordEntry.password !== credentials.password) {
      return { success: false, error: "Incorrect password. Please try again." };
    }

    if (user.status === "suspended") {
      return {
        success: false,
        error: "Your account has been suspended. Please contact support.",
      };
    }

    // Update last login
    user.lastLogin = new Date().toISOString();

    return { success: true, user };
  } catch (error) {
    return { success: false, error: "Login failed. Please try again." };
  }
}

export function getAllUsers(): User[] {
  return users;
}

export function getUserById(id: string): User | null {
  return users.find((u) => u.id === id) || null;
}

export function updateUserStatus(
  userId: string,
  status: User["status"],
): { success: boolean; user?: User; error?: string } {
  try {
    const user = users.find((u) => u.id === userId);
    if (!user) {
      return { success: false, error: "User not found" };
    }

    user.status = status;

    // Create notification for status change
    let notificationMessage = "";
    switch (status) {
      case "active":
        notificationMessage = "Your account has been activated!";
        break;
      case "suspended":
        notificationMessage =
          "Your account has been suspended. Please contact support.";
        break;
      case "rejected":
        notificationMessage =
          "Your application has been reviewed. Please contact support for details.";
        break;
    }

    if (notificationMessage) {
      createNotification(
        userId,
        "system",
        "Account Status Update",
        notificationMessage,
        "high",
      );
    }

    return { success: true, user };
  } catch (error) {
    return { success: false, error: "Failed to update user status" };
  }
}

// Expert Management Functions
export function createExpertProfile(
  expertData: Omit<
    Expert,
    | "id"
    | "status"
    | "rating"
    | "totalBookings"
    | "availability"
    | "verification"
    | "createdAt"
    | "updatedAt"
  >,
): Expert {
  const expert: Expert = {
    ...expertData,
    id: generateId(),
    status: "pending",
    rating: 0,
    totalBookings: 0,
    availability: "available",
    verification: {
      emailVerified: false,
      phoneVerified: false,
      documentsVerified: false,
      backgroundCheck: false,
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  experts.push(expert);

  // Save to persistent storage
  saveExpertsToStorage(experts);
  console.log(
    "💾 Expert saved to database:",
    expert.name,
    "- Status:",
    expert.status,
  );

  // Create notification for admin
  createNotification(
    "admin-1",
    "system",
    "New Expert Application",
    `${expert.name} has applied to join as an expert in ${expert.field_of_expertise}`,
    "medium",
  );

  return expert;
}

export function getAllExperts(): Expert[] {
  return experts.filter((expert) => expert.status === "approved");
}

export function getPendingExperts(): Expert[] {
  return experts.filter((expert) => expert.status === "pending");
}

export function getExpertById(id: string): Expert | null {
  return experts.find((expert) => expert.id === id) || null;
}

export function updateExpertStatus(
  expertId: string,
  status: Expert["status"],
  approvedBy?: string,
): { success: boolean; expert?: Expert; error?: string } {
  try {
    const expert = experts.find((e) => e.id === expertId);
    if (!expert) {
      return { success: false, error: "Expert not found" };
    }

    expert.status = status;
    expert.updatedAt = new Date().toISOString();

    if (status === "approved") {
      expert.approvedAt = new Date().toISOString();
      expert.approvedBy = approvedBy;
      expert.verification.emailVerified = true;
    }

    // Save to persistent storage
    saveExpertsToStorage(experts);
    console.log(
      "✅ Expert status updated:",
      expert.name,
      "- New Status:",
      status,
    );

    // Update user status too
    const user = users.find((u) => u.id === expert.userId);
    if (user) {
      user.status = status === "approved" ? "active" : status;
    }

    // Create notification for expert
    let notificationMessage = "";
    switch (status) {
      case "approved":
        notificationMessage =
          "Congratulations! Your expert application has been approved. You can now receive bookings.";
        break;
      case "rejected":
        notificationMessage =
          "Your expert application needs revision. Please contact support for details.";
        break;
      case "suspended":
        notificationMessage =
          "Your expert profile has been temporarily suspended. Please contact support.";
        break;
    }

    createNotification(
      expert.userId,
      "system",
      "Expert Application Update",
      notificationMessage,
      "high",
    );

    return { success: true, expert };
  } catch (error) {
    return { success: false, error: "Failed to update expert status" };
  }
}

// Search and filter experts
export function searchExperts(
  query?: string,
  field?: string,
  location?: string,
): Expert[] {
  let results = getAllExperts();

  if (query) {
    const searchTerm = query.toLowerCase();
    results = results.filter(
      (expert) =>
        expert.name.toLowerCase().includes(searchTerm) ||
        expert.bio.toLowerCase().includes(searchTerm) ||
        expert.topics.some((topic) =>
          topic.toLowerCase().includes(searchTerm),
        ) ||
        expert.field_of_expertise.toLowerCase().includes(searchTerm),
    );
  }

  if (field && field !== "all") {
    results = results.filter((expert) => expert.field_of_expertise === field);
  }

  if (location) {
    results = results.filter((expert) =>
      expert.location.toLowerCase().includes(location.toLowerCase()),
    );
  }

  return results;
}

// Booking Management
export function createBooking(
  bookingData: Omit<
    Booking,
    "id" | "status" | "paymentStatus" | "createdAt" | "updatedAt"
  >,
): Booking {
  const booking: Booking = {
    ...bookingData,
    id: generateId(),
    status: "pending",
    paymentStatus: "pending",
    currency: "INR",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  bookings.push(booking);

  // Create notifications
  const expert = getExpertById(booking.expertId);
  if (expert) {
    createNotification(
      expert.userId,
      "booking",
      "New Booking Request",
      `${booking.clientName} wants to book you for ${booking.eventType}`,
      "high",
      `/bookings/${booking.id}`,
    );
  }

  return booking;
}

export function getBookingById(id: string): Booking | null {
  return bookings.find((booking) => booking.id === id) || null;
}

export function getAllBookings(): Booking[] {
  return bookings;
}

export function updateBookingStatus(
  bookingId: string,
  status: Booking["status"],
): { success: boolean; booking?: Booking; error?: string } {
  try {
    const booking = bookings.find((b) => b.id === bookingId);
    if (!booking) {
      return { success: false, error: "Booking not found" };
    }

    booking.status = status;
    booking.updatedAt = new Date().toISOString();

    if (status === "confirmed") {
      booking.confirmedAt = new Date().toISOString();
    } else if (status === "completed") {
      booking.completedAt = new Date().toISOString();

      // Update expert stats
      const expert = getExpertById(booking.expertId);
      if (expert) {
        expert.totalBookings++;
        expert.updatedAt = new Date().toISOString();
      }
    }

    // Create notification for client
    let notificationMessage = "";
    switch (status) {
      case "confirmed":
        notificationMessage = `Your booking with ${booking.expertName} has been confirmed!`;
        break;
      case "completed":
        notificationMessage = `Your session with ${booking.expertName} is complete. Please leave a review!`;
        break;
      case "cancelled":
        notificationMessage = `Your booking with ${booking.expertName} has been cancelled.`;
        break;
    }

    if (notificationMessage) {
      createNotification(
        booking.clientId,
        "booking",
        "Booking Update",
        notificationMessage,
        "medium",
      );
    }

    return { success: true, booking };
  } catch (error) {
    return { success: false, error: "Failed to update booking status" };
  }
}

// Notification system
export function createNotification(
  userId: string,
  type: Notification["type"],
  title: string,
  message: string,
  priority: Notification["priority"] = "medium",
  actionUrl?: string,
  metadata?: any,
): Notification {
  const notification: Notification = {
    id: generateId(),
    userId,
    type,
    title,
    message,
    priority,
    isRead: false,
    actionUrl,
    metadata,
    createdAt: new Date().toISOString(),
  };

  notifications.push(notification);
  return notification;
}

export function getNotificationsByUserId(userId: string): Notification[] {
  return notifications
    .filter((notification) => notification.userId === userId)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
}

export function markNotificationAsRead(notificationId: string): boolean {
  const notification = notifications.find((n) => n.id === notificationId);
  if (notification) {
    notification.isRead = true;
    notification.readAt = new Date().toISOString();
    return true;
  }
  return false;
}

// Analytics and Dashboard
export function getPlatformAnalytics(): PlatformAnalytics {
  const now = new Date();
  const today = now.toDateString();
  const thisWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const activeUsers = users.filter(
    (u) =>
      u.lastLogin &&
      new Date(u.lastLogin) >
        new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
  ).length;

  const completedBookings = bookings.filter((b) => b.status === "completed");
  const totalRevenue = completedBookings.reduce(
    (sum, b) => sum + b.agreedFee,
    0,
  );

  const thisMonthBookings = completedBookings.filter(
    (b) => new Date(b.completedAt || b.createdAt) >= thisMonth,
  );
  const monthlyRevenue = thisMonthBookings.reduce(
    (sum, b) => sum + b.agreedFee,
    0,
  );

  const totalReviews = reviews.length;
  const averageRating =
    totalReviews > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews
      : 0;

  return {
    totalUsers: users.length,
    totalExperts: experts.filter((e) => e.status === "approved").length,
    totalClients: users.filter((u) => u.role === "client").length,
    pendingExperts: experts.filter((e) => e.status === "pending").length,
    approvedExperts: experts.filter((e) => e.status === "approved").length,
    totalBookings: bookings.length,
    completedBookings: completedBookings.length,
    totalRevenue,
    monthlyRevenue,
    averageRating: Math.round(averageRating * 10) / 10,
    totalReviews,
    activeUsers,
    newRegistrations: {
      today: users.filter((u) => new Date(u.createdAt).toDateString() === today)
        .length,
      thisWeek: users.filter((u) => new Date(u.createdAt) >= thisWeek).length,
      thisMonth: users.filter((u) => new Date(u.createdAt) >= thisMonth).length,
    },
    bookingStats: {
      pending: bookings.filter((b) => b.status === "pending").length,
      confirmed: bookings.filter((b) => b.status === "confirmed").length,
      completed: bookings.filter((b) => b.status === "completed").length,
      cancelled: bookings.filter((b) => b.status === "cancelled").length,
    },
    lastUpdated: new Date().toISOString(),
  };
}

// Export functions for external use
export { users, experts, bookings, messages, reviews, notifications };

// Initialize with some sample data for demonstration
export function initializeSampleData() {
  // Add some sample experts for demonstration
  if (experts.length === 0) {
    const sampleExperts = [
      {
        userId: generateId(),
        name: "Dr. Priya Sharma",
        email: "priya.sharma@example.com",
        phone: "+91 9876543210",
        location: "Mumbai, Maharashtra",
        bio: "AI researcher with 10+ years of experience in machine learning and data science. I specialize in practical AI applications for business and have helped over 100 companies implement AI solutions.",
        field_of_expertise: "technology",
        experience_years: 12,
        fees_min: 50000,
        fees_max: 200000,
        topics: [
          "Artificial Intelligence",
          "Machine Learning",
          "Data Science",
          "Python Programming",
        ],
        languages: ["English", "Hindi", "Marathi"],
        socialLinks: [
          { platform: "LinkedIn", url: "https://linkedin.com/in/priyasharma" },
          { platform: "Twitter", url: "https://twitter.com/priyasharma_ai" },
        ],
      },
      {
        userId: generateId(),
        name: "Rajesh Kumar",
        email: "rajesh.kumar@example.com",
        phone: "+91 9876543211",
        location: "Delhi, India",
        bio: "Motivational speaker and life coach with 8 years of experience. I help individuals and teams unlock their potential and achieve their goals through proven methodologies.",
        field_of_expertise: "business",
        experience_years: 8,
        fees_min: 30000,
        fees_max: 150000,
        topics: [
          "Leadership",
          "Team Management",
          "Personal Development",
          "Goal Setting",
        ],
        languages: ["English", "Hindi"],
        socialLinks: [
          { platform: "LinkedIn", url: "https://linkedin.com/in/rajeshkumar" },
          { platform: "Website", url: "https://rajeshkumar.com" },
        ],
      },
    ];

    sampleExperts.forEach((expertData) => {
      createExpertProfile(expertData);
    });

    // Auto-approve sample experts
    experts.forEach((expert) => {
      updateExpertStatus(expert.id, "approved", "admin-1");
    });
  }
}

// Call initialization
initializeSampleData();
