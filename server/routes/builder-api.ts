// Builder.io API endpoints for CRUD operations
import express from 'express';
import { executeBuilderQuery, createBuilderRecord, updateBuilderRecord, deleteBuilderRecord } from '../../shared/builder-api.js';

const router = express.Router();

// Middleware to handle CORS and parse JSON
router.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

// GET /api/builder/query - Execute a query
router.get('/query', async (req, res) => {
  try {
    const { model, where, orderBy, limit, offset, select } = req.query;
    
    if (!model) {
      return res.status(400).json({ error: 'Model parameter is required' });
    }

    const query = {
      model: model as string,
      where: where ? JSON.parse(where as string) : {},
      orderBy: orderBy ? JSON.parse(orderBy as string) : undefined,
      limit: limit ? parseInt(limit as string) : undefined,
      offset: offset ? parseInt(offset as string) : undefined,
      select: select ? JSON.parse(select as string) : undefined
    };

    const result = await executeBuilderQuery(query);
    res.json(result);
  } catch (error) {
    console.error('Builder query error:', error);
    res.status(500).json({ 
      error: 'Query failed', 
      message: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
});

// POST /api/builder/query - Execute a complex query with POST body
router.post('/query', async (req, res) => {
  try {
    const query = req.body;
    
    if (!query.model) {
      return res.status(400).json({ error: 'Model is required' });
    }

    const result = await executeBuilderQuery(query);
    res.json(result);
  } catch (error) {
    console.error('Builder query error:', error);
    res.status(500).json({ 
      error: 'Query failed', 
      message: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
});

// POST /api/builder/create - Create a new record
router.post('/create', async (req, res) => {
  try {
    const { model, data } = req.body;
    
    if (!model || !data) {
      return res.status(400).json({ error: 'Model and data are required' });
    }

    const result = await createBuilderRecord({ model, data });
    res.json(result);
  } catch (error) {
    console.error('Builder create error:', error);
    res.status(500).json({ 
      error: 'Create failed', 
      message: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
});

// PUT /api/builder/update - Update a record
router.put('/update', async (req, res) => {
  try {
    const { model, data, where } = req.body;
    
    if (!model || !data || !where) {
      return res.status(400).json({ error: 'Model, data, and where conditions are required' });
    }

    const result = await updateBuilderRecord({ model, data, where });
    res.json(result);
  } catch (error) {
    console.error('Builder update error:', error);
    res.status(500).json({ 
      error: 'Update failed', 
      message: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
});

// DELETE /api/builder/delete - Delete a record
router.delete('/delete', async (req, res) => {
  try {
    const { model, where } = req.body;
    
    if (!model || !where) {
      return res.status(400).json({ error: 'Model and where conditions are required' });
    }

    const result = await deleteBuilderRecord({ model, where });
    res.json(result);
  } catch (error) {
    console.error('Builder delete error:', error);
    res.status(500).json({ 
      error: 'Delete failed', 
      message: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
});

// GET /api/builder/models - Get available data models
router.get('/models', (req, res) => {
  try {
    const models = {
      users: {
        fields: ['id', 'email', 'name', 'avatar_url', 'role', 'created_at', 'updated_at'],
        permissions: { read: ['public'], create: ['authenticated'], update: ['owner', 'admin'], delete: ['admin'] }
      },
      experts: {
        fields: ['id', 'user_id', 'name', 'email', 'phone', 'location', 'bio', 'field_of_expertise', 'experience_years', 'fees_min', 'fees_max', 'status', 'rating', 'total_bookings', 'created_at', 'updated_at'],
        permissions: { read: ['public'], create: ['authenticated'], update: ['owner', 'admin'], delete: ['admin'] }
      },
      bookings: {
        fields: ['id', 'client_id', 'expert_id', 'expert_name', 'client_name', 'client_email', 'event_type', 'event_date', 'duration', 'location', 'description', 'agreed_fee', 'status', 'payment_status', 'created_at', 'updated_at'],
        permissions: { read: ['owner', 'admin'], create: ['authenticated'], update: ['owner', 'expert', 'admin'], delete: ['admin'] }
      },
      messages: {
        fields: ['id', 'booking_id', 'sender_id', 'sender_name', 'message', 'timestamp', 'is_read'],
        permissions: { read: ['booking_participants', 'admin'], create: ['booking_participants'], update: ['sender', 'admin'], delete: ['admin'] }
      },
      feedbacks: {
        fields: ['id', 'booking_id', 'expert_id', 'client_id', 'rating', 'comment', 'created_at'],
        permissions: { read: ['public'], create: ['booking_client'], update: ['owner', 'admin'], delete: ['admin'] }
      },
      analytics: {
        fields: ['id', 'event_type', 'user_id', 'metadata', 'timestamp'],
        permissions: { read: ['admin'], create: ['system'], update: ['admin'], delete: ['admin'] }
      }
    };

    res.json(models);
  } catch (error) {
    console.error('Error getting models:', error);
    res.status(500).json({ error: 'Failed to get models' });
  }
});

// GET /api/builder/experts - Get experts with filtering
router.get('/experts', async (req, res) => {
  try {
    const { field, location, search, limit = '10', offset = '0' } = req.query;
    
    const where: any = { status: 'approved' };
    
    if (field) {
      where.field_of_expertise = field;
    }
    
    if (location) {
      where.location = { contains: location };
    }
    
    if (search) {
      where.name = { contains: search };
    }

    const result = await executeBuilderQuery({
      model: 'experts',
      where,
      orderBy: { rating: 'desc' },
      limit: parseInt(limit as string),
      offset: parseInt(offset as string)
    });

    res.json(result);
  } catch (error) {
    console.error('Error getting experts:', error);
    res.status(500).json({ error: 'Failed to get experts' });
  }
});

// GET /api/builder/bookings/:userId - Get user's bookings
router.get('/bookings/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { type = 'client' } = req.query;

    const where = type === 'client' 
      ? { client_id: userId }
      : { expert_id: userId };

    const result = await executeBuilderQuery({
      model: 'bookings',
      where,
      orderBy: { created_at: 'desc' }
    });

    res.json(result);
  } catch (error) {
    console.error('Error getting bookings:', error);
    res.status(500).json({ error: 'Failed to get bookings' });
  }
});

// GET /api/builder/messages/:bookingId - Get messages for a booking
router.get('/messages/:bookingId', async (req, res) => {
  try {
    const { bookingId } = req.params;

    const result = await executeBuilderQuery({
      model: 'messages',
      where: { booking_id: bookingId },
      orderBy: { timestamp: 'asc' }
    });

    res.json(result);
  } catch (error) {
    console.error('Error getting messages:', error);
    res.status(500).json({ error: 'Failed to get messages' });
  }
});

// GET /api/builder/feedbacks/:expertId - Get feedbacks for an expert
router.get('/feedbacks/:expertId', async (req, res) => {
  try {
    const { expertId } = req.params;
    const { limit = '20' } = req.query;

    const result = await executeBuilderQuery({
      model: 'feedbacks',
      where: { expert_id: expertId },
      orderBy: { created_at: 'desc' },
      limit: parseInt(limit as string)
    });

    res.json(result);
  } catch (error) {
    console.error('Error getting feedbacks:', error);
    res.status(500).json({ error: 'Failed to get feedbacks' });
  }
});

// GET /api/builder/analytics - Get analytics data (admin only)
router.get('/analytics', async (req, res) => {
  try {
    const { timeframe = 'month' } = req.query;
    
    // This would need proper authentication middleware in production
    
    const now = new Date();
    let startDate: Date;
    
    switch (timeframe) {
      case 'day':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        break;
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      default:
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    }

    const [bookings, experts, messages, feedbacks] = await Promise.all([
      executeBuilderQuery({
        model: 'bookings',
        where: { created_at: { gte: startDate.toISOString() } }
      }),
      executeBuilderQuery({
        model: 'experts',
        where: { created_at: { gte: startDate.toISOString() } }
      }),
      executeBuilderQuery({
        model: 'messages',
        where: { timestamp: { gte: startDate.toISOString() } }
      }),
      executeBuilderQuery({
        model: 'feedbacks',
        where: { created_at: { gte: startDate.toISOString() } }
      })
    ]);

    const analytics = {
      bookings: bookings.data?.length || 0,
      experts: experts.data?.length || 0,
      messages: messages.data?.length || 0,
      feedbacks: feedbacks.data?.length || 0,
      timeframe
    };

    res.json(analytics);
  } catch (error) {
    console.error('Error getting analytics:', error);
    res.status(500).json({ error: 'Failed to get analytics' });
  }
});

export default router;
