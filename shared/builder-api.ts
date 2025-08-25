// Builder.io API integration for Supabase CRUD operations
import { builderDataModels } from './builder-models.js';

// Type definitions for Builder.io operations
export interface BuilderQuery {
  model: string;
  where?: Record<string, any>;
  orderBy?: Record<string, 'asc' | 'desc'>;
  limit?: number;
  offset?: number;
  select?: string[];
  include?: string[];
}

export interface BuilderMutation {
  model: string;
  data: Record<string, any>;
  where?: Record<string, any>;
}

// Lazy load supabase client to avoid environment variable issues
let supabase: any = null;

async function getSupabaseClient() {
  if (!supabase) {
    // Check if we're on the server or client
    if (typeof window === 'undefined') {
      // Server side - use server client
      const { supabase: serverSupabase } = await import('../server/supabaseClient.js');
      supabase = serverSupabase;
    } else {
      // Client side - use client client
      const { supabase: clientSupabase } = await import('../client/supabaseClient.js');
      supabase = clientSupabase;
    }
  }
  return supabase;
}

// Authentication context for Builder.io
export async function getBuilderContext() {
  try {
    const supabaseClient = await getSupabaseClient();
    const { data: { user }, error } = await supabaseClient.auth.getUser();
    
    if (error) {
      console.error('Error getting user:', error);
      return { user: null, isAuthenticated: false };
    }

    return {
      user,
      isAuthenticated: !!user,
      userId: user?.id || null,
      userRole: user?.user_metadata?.role || 'client'
    };
  } catch (error) {
    console.error('Error getting builder context:', error);
    return { user: null, isAuthenticated: false };
  }
}

// Generic query function for Builder.io data binding
export async function executeBuilderQuery(query: BuilderQuery) {
  try {
    const supabaseClient = await getSupabaseClient();
    const { model, where = {}, orderBy, limit, offset, select, include } = query;
    
    // Start building the query
    let supabaseQuery = supabaseClient.from(model);
    
    // Apply select fields
    if (select && select.length > 0) {
      supabaseQuery = supabaseQuery.select(select.join(', '));
    } else {
      supabaseQuery = supabaseQuery.select('*');
    }
    
    // Apply where conditions
    Object.entries(where).forEach(([key, value]) => {
      if (typeof value === 'object' && value !== null) {
        // Handle complex filters like { contains: 'text' }
        Object.entries(value).forEach(([operator, operand]) => {
          switch (operator) {
            case 'contains':
              supabaseQuery = supabaseQuery.ilike(key, `%${operand}%`);
              break;
            case 'gt':
              supabaseQuery = supabaseQuery.gt(key, operand);
              break;
            case 'lt':
              supabaseQuery = supabaseQuery.lt(key, operand);
              break;
            case 'gte':
              supabaseQuery = supabaseQuery.gte(key, operand);
              break;
            case 'lte':
              supabaseQuery = supabaseQuery.lte(key, operand);
              break;
            case 'in':
              supabaseQuery = supabaseQuery.in(key, operand);
              break;
            case 'not':
              supabaseQuery = supabaseQuery.neq(key, operand);
              break;
          }
        });
      } else {
        supabaseQuery = supabaseQuery.eq(key, value);
      }
    });
    
    // Apply ordering
    if (orderBy) {
      Object.entries(orderBy).forEach(([key, direction]) => {
        supabaseQuery = supabaseQuery.order(key, { ascending: direction === 'asc' });
      });
    }
    
    // Apply pagination
    if (limit) {
      const start = offset || 0;
      const end = start + limit - 1;
      supabaseQuery = supabaseQuery.range(start, end);
    }
    
    const { data, error, count } = await supabaseQuery;
    
    if (error) {
      throw new Error(`Query failed: ${error.message}`);
    }
    
    return {
      data: data || [],
      count,
      success: true
    };
    
  } catch (error) {
    console.error('Builder query error:', error);
    return {
      data: [],
      count: 0,
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

// Create record function for Builder.io forms
export async function createBuilderRecord(mutation: BuilderMutation) {
  try {
    const supabaseClient = await getSupabaseClient();
    const { model, data } = mutation;
    const context = await getBuilderContext();
    
    // Add user context to data if authenticated
    if (context.isAuthenticated) {
      if (model === 'experts' && !data.user_id) {
        data.user_id = context.userId;
      }
      if (model === 'bookings' && !data.client_id) {
        data.client_id = context.userId;
        data.client_name = context.user?.user_metadata?.name || context.user?.email;
        data.client_email = context.user?.email;
      }
      if (model === 'messages' && !data.sender_id) {
        data.sender_id = context.userId;
        data.sender_name = context.user?.user_metadata?.name || context.user?.email;
      }
      if (model === 'feedbacks' && !data.client_id) {
        data.client_id = context.userId;
      }
    }
    
    // Add timestamps
    const now = new Date().toISOString();
    data.created_at = now;
    data.updated_at = now;
    
    const { data: result, error } = await supabaseClient
      .from(model)
      .insert(data)
      .select()
      .single();
    
    if (error) {
      throw new Error(`Create failed: ${error.message}`);
    }
    
    return {
      data: result,
      success: true
    };
    
  } catch (error) {
    console.error('Builder create error:', error);
    return {
      data: null,
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

// Update record function for Builder.io forms
export async function updateBuilderRecord(mutation: BuilderMutation) {
  try {
    const supabaseClient = await getSupabaseClient();
    const { model, data, where = {} } = mutation;
    const context = await getBuilderContext();
    
    // Add update timestamp
    data.updated_at = new Date().toISOString();
    
    let query = supabaseClient.from(model).update(data);
    
    // Apply where conditions
    Object.entries(where).forEach(([key, value]) => {
      query = query.eq(key, value);
    });
    
    const { data: result, error } = await query.select().single();
    
    if (error) {
      throw new Error(`Update failed: ${error.message}`);
    }
    
    return {
      data: result,
      success: true
    };
    
  } catch (error) {
    console.error('Builder update error:', error);
    return {
      data: null,
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

// Delete record function for Builder.io
export async function deleteBuilderRecord(mutation: BuilderMutation) {
  try {
    const supabaseClient = await getSupabaseClient();
    const { model, where = {} } = mutation;
    
    let query = supabaseClient.from(model).delete();
    
    // Apply where conditions
    Object.entries(where).forEach(([key, value]) => {
      query = query.eq(key, value);
    });
    
    const { error } = await query;
    
    if (error) {
      throw new Error(`Delete failed: ${error.message}`);
    }
    
    return {
      success: true
    };
    
  } catch (error) {
    console.error('Builder delete error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

// Specialized query functions for common use cases
export async function getExpertsList(filters: { field?: string; location?: string; search?: string } = {}) {
  const where: Record<string, any> = { status: 'approved' };
  
  if (filters.field) {
    where.field_of_expertise = filters.field;
  }
  
  if (filters.location) {
    where.location = { contains: filters.location };
  }
  
  if (filters.search) {
    // This would need to be implemented with full-text search or multiple conditions
    where.name = { contains: filters.search };
  }
  
  return executeBuilderQuery({
    model: 'experts',
    where,
    orderBy: { rating: 'desc' }
  });
}

export async function getUserBookings(userId: string) {
  return executeBuilderQuery({
    model: 'bookings',
    where: { client_id: userId },
    orderBy: { created_at: 'desc' }
  });
}

export async function getExpertBookings(expertId: string) {
  return executeBuilderQuery({
    model: 'bookings',
    where: { expert_id: expertId },
    orderBy: { created_at: 'desc' }
  });
}

export async function getBookingMessages(bookingId: string) {
  return executeBuilderQuery({
    model: 'messages',
    where: { booking_id: bookingId },
    orderBy: { timestamp: 'asc' }
  });
}

export async function getExpertFeedbacks(expertId: string) {
  return executeBuilderQuery({
    model: 'feedbacks',
    where: { expert_id: expertId },
    orderBy: { created_at: 'desc' }
  });
}

// Analytics queries for admin dashboard
export async function getAnalyticsData(timeframe: 'day' | 'week' | 'month' = 'month') {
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
  }
  
  // Get various analytics data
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
  
  return {
    bookings: bookings.data?.length || 0,
    experts: experts.data?.length || 0,
    messages: messages.data?.length || 0,
    feedbacks: feedbacks.data?.length || 0,
    timeframe
  };
}
