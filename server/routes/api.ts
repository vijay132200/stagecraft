import express from 'express';
import {
  loginUser,
  registerUser,
  verifyToken,
  logoutUser,
  updateUserProfile,
  updateUserStatus,
  getAllUsers
} from '../../shared/auth';
import {
  createExpert,
  getAllExperts,
  getExpertById,
  updateExpertStatus,
  searchExperts,
  createBooking,
  getBookingById,
  getBookingsByUserId,
  updateBookingStatus,
  createMessage,
  getMessagesByBookingId,
  markMessageAsRead,
  createReview,
  getReviewsByExpertId,
  getNotificationsByUserId,
  markNotificationAsRead,
  getUnreadNotificationCount,
  getDashboardStats,
  exportExpertsData,
  exportBookingsData
} from '../../shared/database';
// Create server-side analytics functions that work without Supabase for now
const trackEvent = async (eventType: string, metadata: any) => {
  try {
    console.log('Event tracked:', eventType, metadata);
    return { success: true };
  } catch (error) {
    console.error('Error tracking event:', error);
    return { success: false, error: error.message };
  }
};

const getAnalytics = async () => {
  try {
    // Return basic analytics for now
    return {
      success: true,
      analytics: {
        totalUsers: 0,
        totalExperts: 0,
        totalBookings: 0,
        pendingApprovals: 0,
        monthlyRevenue: 0,
        lastUpdated: new Date().toISOString()
      }
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
};
import { sendWelcomeExpertEmail } from '../../shared/emailService';

const router = express.Router();

// Middleware to verify authentication
const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  const result = verifyToken(token);
  if (!result.valid) {
    return res.status(403).json({ error: 'Invalid or expired token' });
  }

  req.user = result.user;
  next();
};

// Middleware to verify admin role
const requireAdmin = (req: any, res: any, next: any) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
};

// Authentication routes
router.post('/auth/login', (req, res) => {
  try {
    const { email, password } = req.body;
    const result = loginUser({ email, password });
    
    if (result.success) {
      res.json({ 
        success: true, 
        token: result.token, 
        user: result.user 
      });
    } else {
      res.status(401).json({ 
        success: false, 
        error: result.error 
      });
    }
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Internal server error' 
    });
  }
});

router.post('/auth/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const result = registerUser({ name, email, password, role });
    
    if (result.success) {
      // Track the registration
      await trackEvent('user_registration', {
        name,
        email,
        role,
        status: 'pending',
        timestamp: new Date().toISOString()
      });
      
      res.json({ 
        success: true, 
        user: result.user 
      });
    } else {
      res.status(400).json({ 
        success: false, 
        error: result.error 
      });
    }
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Internal server error' 
    });
  }
});

router.post('/auth/logout', authenticateToken, (req: any, res) => {
  try {
    const token = req.headers['authorization']?.split(' ')[1];
    logoutUser(token);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Internal server error' 
    });
  }
});

router.get('/auth/me', authenticateToken, (req: any, res) => {
  res.json({ user: req.user });
});

// Expert routes
router.post('/experts', authenticateToken, async (req: any, res) => {
  try {
    const expertData = {
      ...req.body,
      userId: req.user.id
    };

    const expert = createExpert(expertData);

    // Track the expert registration
    await trackEvent('expert_registration', {
      name: expert.name,
      email: expert.email,
      phone: expert.phone,
      role: 'expert',
      status: 'pending',
      field_of_expertise: expert.field_of_expertise,
      experience_years: expert.experience_years,
      location: expert.location,
      timestamp: new Date().toISOString()
    });

    // Send welcome email (don't block response on email failure)
    sendWelcomeExpertEmail(expert.name, expert.email).catch(emailError => {
      console.warn('Failed to send welcome email to', expert.email, ':', emailError);
    });

    res.json({ success: true, expert });
  } catch (error) {
    console.error('Expert creation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create expert profile'
    });
  }
});

router.get('/experts', (req, res) => {
  try {
    const { search, field } = req.query;
    const experts = search || field 
      ? searchExperts(search as string, field as string)
      : getAllExperts();
    
    res.json({ experts });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch experts' 
    });
  }
});

router.get('/experts/:id', (req, res) => {
  try {
    const expert = getExpertById(req.params.id);
    if (!expert) {
      return res.status(404).json({ 
        success: false, 
        error: 'Expert not found' 
      });
    }
    res.json({ expert });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch expert' 
    });
  }
});

router.patch('/experts/:id/status', authenticateToken, requireAdmin, (req: any, res) => {
  try {
    const { status } = req.body;
    const expert = updateExpertStatus(req.params.id, status);
    
    if (!expert) {
      return res.status(404).json({ 
        success: false, 
        error: 'Expert not found' 
      });
    }
    
    res.json({ success: true, expert });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Failed to update expert status' 
    });
  }
});

// Booking routes
router.post('/bookings', authenticateToken, (req: any, res) => {
  try {
    const bookingData = {
      ...req.body,
      clientId: req.user.id,
      clientName: req.user.name,
      clientEmail: req.user.email
    };
    
    const booking = createBooking(bookingData);
    res.json({ success: true, booking });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Failed to create booking' 
    });
  }
});

router.get('/bookings', authenticateToken, (req: any, res) => {
  try {
    const bookings = getBookingsByUserId(req.user.id);
    res.json({ bookings });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch bookings' 
    });
  }
});

router.get('/bookings/:id', authenticateToken, (req: any, res) => {
  try {
    const booking = getBookingById(req.params.id);
    if (!booking) {
      return res.status(404).json({ 
        success: false, 
        error: 'Booking not found' 
      });
    }
    
    // Check if user has access to this booking
    const hasAccess = booking.clientId === req.user.id || 
      (req.user.role === 'expert' && booking.expertId === req.user.id);
    
    if (!hasAccess) {
      return res.status(403).json({ 
        success: false, 
        error: 'Access denied' 
      });
    }
    
    res.json({ booking });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch booking' 
    });
  }
});

router.patch('/bookings/:id/status', authenticateToken, (req: any, res) => {
  try {
    const { status } = req.body;
    const booking = updateBookingStatus(req.params.id, status);
    
    if (!booking) {
      return res.status(404).json({ 
        success: false, 
        error: 'Booking not found' 
      });
    }
    
    res.json({ success: true, booking });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Failed to update booking status' 
    });
  }
});

// Message routes
router.post('/messages', authenticateToken, (req: any, res) => {
  try {
    const messageData = {
      ...req.body,
      senderId: req.user.id,
      senderName: req.user.name
    };
    
    const message = createMessage(messageData);
    res.json({ success: true, message });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Failed to send message' 
    });
  }
});

router.get('/bookings/:id/messages', authenticateToken, (req: any, res) => {
  try {
    const messages = getMessagesByBookingId(req.params.id);
    res.json({ messages });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch messages' 
    });
  }
});

router.patch('/messages/:id/read', authenticateToken, (req: any, res) => {
  try {
    const success = markMessageAsRead(req.params.id);
    res.json({ success });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Failed to mark message as read' 
    });
  }
});

// Review routes
router.post('/reviews', authenticateToken, (req: any, res) => {
  try {
    const reviewData = {
      ...req.body,
      clientId: req.user.id
    };
    
    const review = createReview(reviewData);
    res.json({ success: true, review });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Failed to create review' 
    });
  }
});

router.get('/experts/:id/reviews', (req, res) => {
  try {
    const reviews = getReviewsByExpertId(req.params.id);
    res.json({ reviews });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch reviews' 
    });
  }
});

// Notification routes
router.get('/notifications', authenticateToken, (req: any, res) => {
  try {
    const notifications = getNotificationsByUserId(req.user.id);
    res.json({ notifications });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch notifications' 
    });
  }
});

router.patch('/notifications/:id/read', authenticateToken, (req: any, res) => {
  try {
    const success = markNotificationAsRead(req.params.id);
    res.json({ success });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Failed to mark notification as read' 
    });
  }
});

router.get('/notifications/unread-count', authenticateToken, (req: any, res) => {
  try {
    const count = getUnreadNotificationCount(req.user.id);
    res.json({ count });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Failed to get unread count' 
    });
  }
});

// Admin routes
router.get('/admin/dashboard', authenticateToken, requireAdmin, async (req: any, res) => {
  try {
    const stats = getDashboardStats();
    const analyticsResult = await getAnalytics();

    res.json({
      stats: {
        ...stats,
        ...(analyticsResult.success ? analyticsResult.analytics : {})
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch dashboard data' 
    });
  }
});

router.get('/admin/users', authenticateToken, requireAdmin, (req: any, res) => {
  try {
    const users = getAllUsers();
    res.json({ users });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch users' 
    });
  }
});

router.patch('/admin/users/:id/status', authenticateToken, requireAdmin, (req: any, res) => {
  try {
    const { status } = req.body;
    const result = updateUserStatus(req.params.id, status);
    
    if (!result.success) {
      return res.status(404).json({ 
        success: false, 
        error: result.error 
      });
    }
    
    res.json({ success: true, user: result.user });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Failed to update user status' 
    });
  }
});

router.get('/admin/export/experts', authenticateToken, requireAdmin, (req: any, res) => {
  try {
    const experts = exportExpertsData();
    res.json({ experts });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Failed to export experts data' 
    });
  }
});

router.get('/admin/export/bookings', authenticateToken, requireAdmin, (req: any, res) => {
  try {
    const bookings = exportBookingsData();
    res.json({ bookings });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Failed to export bookings data' 
    });
  }
});

// Health check
router.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString() 
  });
});

export default router;
