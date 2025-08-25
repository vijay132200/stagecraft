// Real-time Synchronization System for Builder.io + Supabase
import { RealtimeChannel, RealtimePostgresChangesPayload } from '@supabase/supabase-js';
import { authService } from './auth-system';

// Real-time event types
export interface RealtimeEvent {
  type: 'INSERT' | 'UPDATE' | 'DELETE';
  table: string;
  record: any;
  old_record?: any;
  timestamp: string;
}

// Subscription manager
export class RealtimeManager {
  private channels: Map<string, RealtimeChannel> = new Map();
  private subscribers: Map<string, Set<(event: RealtimeEvent) => void>> = new Map();

  // Subscribe to table changes
  subscribeToTable(
    table: string, 
    callback: (event: RealtimeEvent) => void,
    filter?: string
  ): () => void {
    const channelKey = `${table}${filter ? `_${filter}` : ''}`;
    
    if (!this.subscribers.has(channelKey)) {
      this.subscribers.set(channelKey, new Set());
    }
    
    this.subscribers.get(channelKey)!.add(callback);

    // Create channel if it doesn't exist
    if (!this.channels.has(channelKey)) {
      this.createChannel(table, channelKey, filter);
    }

    // Return unsubscribe function
    return () => {
      this.subscribers.get(channelKey)?.delete(callback);
      
      // Remove channel if no more subscribers
      if (this.subscribers.get(channelKey)?.size === 0) {
        this.removeChannel(channelKey);
      }
    };
  }

  // Create real-time channel
  private createChannel(table: string, channelKey: string, filter?: string) {
    const channel = authService.supabaseClient
      .channel(`realtime_${channelKey}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table,
          filter
        },
        (payload: RealtimePostgresChangesPayload<any>) => {
          const event: RealtimeEvent = {
            type: payload.eventType as 'INSERT' | 'UPDATE' | 'DELETE',
            table,
            record: payload.new,
            old_record: payload.old,
            timestamp: new Date().toISOString()
          };

          // Notify all subscribers
          this.subscribers.get(channelKey)?.forEach(callback => {
            try {
              callback(event);
            } catch (error) {
              console.error('Error in realtime callback:', error);
            }
          });
        }
      )
      .subscribe((status) => {
        console.log(`Channel ${channelKey} status:`, status);
      });

    this.channels.set(channelKey, channel);
  }

  // Remove channel
  private removeChannel(channelKey: string) {
    const channel = this.channels.get(channelKey);
    if (channel) {
      authService.supabaseClient.removeChannel(channel);
      this.channels.delete(channelKey);
      this.subscribers.delete(channelKey);
    }
  }

  // Subscribe to user-specific content
  subscribeToUserContent(userId: string, callback: (event: RealtimeEvent) => void) {
    return this.subscribeToTable('content', callback, `user_id=eq.${userId}`);
  }

  // Subscribe to public content
  subscribeToPublicContent(callback: (event: RealtimeEvent) => void) {
    return this.subscribeToTable('content', callback, 'is_public=eq.true');
  }

  // Subscribe to user activity
  subscribeToUserActivity(userId: string, callback: (event: RealtimeEvent) => void) {
    return this.subscribeToTable('activity_logs', callback, `user_id=eq.${userId}`);
  }

  // Clean up all channels
  cleanup() {
    this.channels.forEach((channel, key) => {
      authService.supabaseClient.removeChannel(channel);
    });
    this.channels.clear();
    this.subscribers.clear();
  }
}

// Singleton instance
export const realtimeManager = new RealtimeManager();

// Builder.io Sync Functions
export async function syncBuilderToSupabase(data: {
  title: string;
  description?: string;
  type: string;
  metadata?: Record<string, any>;
  is_public?: boolean;
}) {
  if (!authService.isAuthenticated) {
    throw new Error('User must be authenticated to sync data');
  }

  try {
    const { data: result, error } = await authService.supabaseClient
      .from('content')
      .upsert({
        ...data,
        user_id: authService.user?.id,
        metadata: data.metadata || {}
      }, { 
        onConflict: 'id',
        returning: 'representation'
      });

    if (error) throw error;
    return result;
  } catch (error) {
    console.error('Sync Error:', error);
    throw error;
  }
}

// Content Management with Real-time Updates
export class ContentManager {
  private unsubscribers: (() => void)[] = [];

  // Setup real-time updates for Builder.io
  setupRealTimeUpdates(onUpdate: (content: any) => void) {
    if (!authService.isAuthenticated) return;

    // Subscribe to user's content changes
    const unsubscribeUser = realtimeManager.subscribeToUserContent(
      authService.user!.id,
      (event) => {
        console.log('User content update:', event);
        onUpdate(event.record);
      }
    );

    // Subscribe to public content changes
    const unsubscribePublic = realtimeManager.subscribeToPublicContent(
      (event) => {
        console.log('Public content update:', event);
        if (event.type !== 'DELETE') {
          onUpdate(event.record);
        }
      }
    );

    this.unsubscribers.push(unsubscribeUser, unsubscribePublic);
  }

  // Create content with optimistic updates
  async createContent(data: Omit<Content, 'id' | 'user_id' | 'created_at' | 'updated_at'>) {
    const optimisticId = crypto.randomUUID();
    const optimisticContent = {
      ...data,
      id: optimisticId,
      user_id: authService.user?.id,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    // Return optimistic content immediately
    const optimisticPromise = Promise.resolve(optimisticContent);

    // Create actual content in background
    const actualPromise = (async () => {
      const { data: result, error } = await authService.supabaseClient
        .from('content')
        .insert({
          ...data,
          user_id: authService.user?.id
        })
        .select()
        .single();

      if (error) throw error;
      return result;
    })();

    return { optimistic: optimisticPromise, actual: actualPromise };
  }

  // Update content
  async updateContent(id: string, updates: Partial<Content>) {
    const { data, error } = await authService.supabaseClient
      .from('content')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Delete content
  async deleteContent(id: string) {
    const { error } = await authService.supabaseClient
      .from('content')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  // Get content with caching
  async getContent(filters: {
    type?: string;
    is_public?: boolean;
    user_id?: string;
    limit?: number;
    offset?: number;
  } = {}) {
    let query = authService.supabaseClient
      .from('content')
      .select('*');

    // Apply filters
    if (filters.type) {
      query = query.eq('type', filters.type);
    }
    if (filters.is_public !== undefined) {
      query = query.eq('is_public', filters.is_public);
    }
    if (filters.user_id) {
      query = query.eq('user_id', filters.user_id);
    }

    // Apply pagination
    if (filters.limit) {
      const start = filters.offset || 0;
      const end = start + filters.limit - 1;
      query = query.range(start, end);
    }

    // Order by creation date
    query = query.order('created_at', { ascending: false });

    const { data, error } = await query;
    if (error) throw error;
    return data;
  }

  // Cleanup subscriptions
  cleanup() {
    this.unsubscribers.forEach(unsubscribe => unsubscribe());
    this.unsubscribers = [];
  }
}

// Performance Optimization with Caching
export class CacheManager {
  private cache: Map<string, { data: any; timestamp: number; ttl: number }> = new Map();
  private readonly DEFAULT_TTL = 5 * 60 * 1000; // 5 minutes

  // Cache data with TTL
  set(key: string, data: any, ttl: number = this.DEFAULT_TTL) {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl
    });
  }

  // Get cached data
  get(key: string): any | null {
    const cached = this.cache.get(key);
    if (!cached) return null;

    const isExpired = Date.now() - cached.timestamp > cached.ttl;
    if (isExpired) {
      this.cache.delete(key);
      return null;
    }

    return cached.data;
  }

  // Invalidate cache by pattern
  invalidate(pattern: string) {
    const regex = new RegExp(pattern);
    for (const key of this.cache.keys()) {
      if (regex.test(key)) {
        this.cache.delete(key);
      }
    }
  }

  // Clear all cache
  clear() {
    this.cache.clear();
  }
}

// Global instances
export const contentManager = new ContentManager();
export const cacheManager = new CacheManager();

// Cleanup function for app unmount
export function cleanupRealtime() {
  realtimeManager.cleanup();
  contentManager.cleanup();
  cacheManager.clear();
}
