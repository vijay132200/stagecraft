// Database schema and API for STAGECRAFT platform
import { User } from "./auth";

// Database entities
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
  availability_start: string;
  availability_end: string;
  topics: string[];
  languages: string[];
  socialLinks: { platform: string; url: string }[];
  avatar?: string;
  status: "pending" | "approved" | "rejected" | "suspended";
  rating: number;
  totalBookings: number;
  createdAt: string;
  updatedAt: string;
}

export interface Booking {
  id: string;
  clientId: string;
  expertId: string;
  expertName: string;
  clientName: string;
  clientEmail: string;
  eventType: string;
  eventDate: string;
  duration: number; // in hours
  location: string;
  description: string;
  agreedFee: number;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  paymentStatus: "pending" | "paid" | "refunded";
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  bookingId: string;
  senderId: string;
  senderName: string;
  message: string;
  timestamp: string;
  isRead: boolean;
}

export interface Review {
  id: string;
  bookingId: string;
  expertId: string;
  clientId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: "booking" | "message" | "payment" | "system";
  title: string;
  message: string;
  isRead: boolean;
  actionUrl?: string;
  createdAt: string;
}

// In-memory storage (replace with real database in production)
let experts: Expert[] = [];
let bookings: Booking[] = [];
let messages: Message[] = [];
let reviews: Review[] = [];
let notifications: Notification[] = [];

// Helper functions
function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Expert Management
export function createExpert(
  expertData: Omit<
    Expert,
    "id" | "status" | "rating" | "totalBookings" | "createdAt" | "updatedAt"
  >,
): Expert {
  const expert: Expert = {
    ...expertData,
    id: generateId(),
    status: "pending",
    rating: 0,
    totalBookings: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  experts.push(expert);

  // Create notification for admin
  createNotification(
    "admin-1", // Admin user ID
    "system",
    "New Expert Application",
    `${expert.name} has applied to join as an expert`,
    "/admin",
  );

  return expert;
}

export function getAllExperts(): Expert[] {
  return experts.filter((expert) => expert.status === "approved");
}

export function getExpertById(id: string): Expert | null {
  return experts.find((expert) => expert.id === id) || null;
}

export function getExpertByUserId(userId: string): Expert | null {
  return experts.find((expert) => expert.userId === userId) || null;
}

export function updateExpertStatus(
  id: string,
  status: Expert["status"],
): Expert | null {
  const expert = experts.find((e) => e.id === id);
  if (expert) {
    expert.status = status;
    expert.updatedAt = new Date().toISOString();

    // Create notification for expert
    if (status === "approved") {
      createNotification(
        expert.userId,
        "system",
        "Application Approved!",
        "Your expert application has been approved. You can now receive bookings.",
        "/profile",
      );
    } else if (status === "rejected") {
      createNotification(
        expert.userId,
        "system",
        "Application Status",
        "Your expert application needs revision. Please contact support for details.",
        "/contact",
      );
    }
  }
  return expert || null;
}

export function searchExperts(query: string, field?: string): Expert[] {
  const approvedExperts = experts.filter(
    (expert) => expert.status === "approved",
  );

  if (!query) {
    return field
      ? approvedExperts.filter((expert) => expert.field_of_expertise === field)
      : approvedExperts;
  }

  return approvedExperts.filter((expert) => {
    const searchText =
      `${expert.name} ${expert.bio} ${expert.topics.join(" ")} ${expert.field_of_expertise}`.toLowerCase();
    const queryMatch = searchText.includes(query.toLowerCase());
    const fieldMatch = field ? expert.field_of_expertise === field : true;
    return queryMatch && fieldMatch;
  });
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
      `/bookings/${booking.id}`,
    );
  }

  return booking;
}

export function getBookingById(id: string): Booking | null {
  return bookings.find((booking) => booking.id === id) || null;
}

export function getBookingsByUserId(userId: string): Booking[] {
  const expert = getExpertByUserId(userId);
  if (expert) {
    return bookings.filter((booking) => booking.expertId === expert.id);
  }
  return bookings.filter((booking) => booking.clientId === userId);
}

export function updateBookingStatus(
  id: string,
  status: Booking["status"],
): Booking | null {
  const booking = bookings.find((b) => b.id === id);
  if (booking) {
    booking.status = status;
    booking.updatedAt = new Date().toISOString();

    // Create notifications based on status
    if (status === "confirmed") {
      createNotification(
        booking.clientId,
        "booking",
        "Booking Confirmed",
        `Your booking with ${booking.expertName} has been confirmed`,
        `/bookings/${booking.id}`,
      );
    } else if (status === "completed") {
      // Update expert stats
      const expert = getExpertById(booking.expertId);
      if (expert) {
        expert.totalBookings++;
        expert.updatedAt = new Date().toISOString();
      }
    }
  }
  return booking || null;
}

// Message Management
export function createMessage(
  messageData: Omit<Message, "id" | "timestamp" | "isRead">,
): Message {
  const message: Message = {
    ...messageData,
    id: generateId(),
    timestamp: new Date().toISOString(),
    isRead: false,
  };

  messages.push(message);

  // Create notification for recipient
  const booking = getBookingById(message.bookingId);
  if (booking) {
    const recipientId =
      message.senderId === booking.clientId
        ? getExpertById(booking.expertId)?.userId
        : booking.clientId;

    if (recipientId) {
      createNotification(
        recipientId,
        "message",
        "New Message",
        `${message.senderName} sent you a message`,
        `/bookings/${booking.id}#messages`,
      );
    }
  }

  return message;
}

export function getMessagesByBookingId(bookingId: string): Message[] {
  return messages
    .filter((message) => message.bookingId === bookingId)
    .sort(
      (a, b) =>
        new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
    );
}

export function markMessageAsRead(id: string): boolean {
  const message = messages.find((m) => m.id === id);
  if (message) {
    message.isRead = true;
    return true;
  }
  return false;
}

// Review Management
export function createReview(
  reviewData: Omit<Review, "id" | "createdAt">,
): Review {
  const review: Review = {
    ...reviewData,
    id: generateId(),
    createdAt: new Date().toISOString(),
  };

  reviews.push(review);

  // Update expert rating
  const expertReviews = reviews.filter((r) => r.expertId === review.expertId);
  const avgRating =
    expertReviews.reduce((sum, r) => sum + r.rating, 0) / expertReviews.length;

  const expert = getExpertById(review.expertId);
  if (expert) {
    expert.rating = Math.round(avgRating * 10) / 10; // Round to 1 decimal
    expert.updatedAt = new Date().toISOString();

    createNotification(
      expert.userId,
      "system",
      "New Review",
      `You received a ${review.rating}-star review`,
      `/profile#reviews`,
    );
  }

  return review;
}

export function getReviewsByExpertId(expertId: string): Review[] {
  return reviews
    .filter((review) => review.expertId === expertId)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
}

// Notification Management
export function createNotification(
  userId: string,
  type: Notification["type"],
  title: string,
  message: string,
  actionUrl?: string,
): Notification {
  const notification: Notification = {
    id: generateId(),
    userId,
    type,
    title,
    message,
    isRead: false,
    actionUrl,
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

export function markNotificationAsRead(id: string): boolean {
  const notification = notifications.find((n) => n.id === id);
  if (notification) {
    notification.isRead = true;
    return true;
  }
  return false;
}

export function getUnreadNotificationCount(userId: string): number {
  return notifications.filter((n) => n.userId === userId && !n.isRead).length;
}

// Analytics for admin
export function getDashboardStats() {
  const now = new Date();
  const today = now.toDateString();
  const thisMonth = `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, "0")}`;

  const todayBookings = bookings.filter(
    (b) => new Date(b.createdAt).toDateString() === today,
  );
  const monthlyBookings = bookings.filter((b) =>
    b.createdAt.startsWith(thisMonth),
  );
  const completedBookings = bookings.filter((b) => b.status === "completed");

  const monthlyRevenue = completedBookings
    .filter((b) => b.createdAt.startsWith(thisMonth))
    .reduce((sum, b) => sum + b.agreedFee, 0);

  return {
    totalExperts: experts.filter((e) => e.status === "approved").length,
    pendingExperts: experts.filter((e) => e.status === "pending").length,
    totalBookings: bookings.length,
    todayBookings: todayBookings.length,
    monthlyBookings: monthlyBookings.length,
    completedBookings: completedBookings.length,
    monthlyRevenue,
    averageRating:
      experts.reduce((sum, e) => sum + e.rating, 0) / experts.length || 0,
  };
}

// Data export functions
export function exportExpertsData(): Expert[] {
  return experts;
}

export function exportBookingsData(): Booking[] {
  return bookings;
}

export function exportAnalyticsData() {
  return {
    experts: experts.length,
    bookings: bookings.length,
    messages: messages.length,
    reviews: reviews.length,
    notifications: notifications.length,
    stats: getDashboardStats(),
  };
}

// Initialize with some sample data
export function initializeDatabase() {
  // This would be called once to set up initial data
  console.log("Database initialized");
}
