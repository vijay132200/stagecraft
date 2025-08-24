// Mock Supabase client to replace the real one
import { mockAuth } from '@shared/mockAuth';

// Mock Supabase client interface
export const supabase = {
  auth: {
    onAuthStateChange: (callback) => {
      // Mock auth state change listener
      // For a real implementation, this would emit events when auth state changes
      return {
        data: {
          subscription: {
            unsubscribe: () => {
              // Mock unsubscribe
            }
          }
        }
      };
    },
    
    getSession: async () => {
      return await mockAuth.getSession();
    },
    
    getUser: async () => {
      const result = await mockAuth.getCurrentUser();
      return {
        data: { user: result.user },
        error: result.success ? null : { message: 'Mock auth error' }
      };
    },
    
    signInWithPassword: async ({ email, password }) => {
      const result = await mockAuth.signIn(email, password);
      if (result.success) {
        return {
          data: {
            user: result.user,
            session: result.session
          },
          error: null
        };
      } else {
        return {
          data: { user: null, session: null },
          error: { message: result.error }
        };
      }
    },
    
    signUp: async ({ email, password, options = {} }) => {
      const userData = options.data || {};
      const result = await mockAuth.signUp(email, password, {
        name: userData.name || '',
        role: userData.role || 'client',
        phone: userData.phone
      });
      
      if (result.success) {
        return {
          data: {
            user: result.user,
            session: null // Mock doesn't need session for signup
          },
          error: null
        };
      } else {
        return {
          data: { user: null, session: null },
          error: { message: result.error }
        };
      }
    },
    
    signOut: async () => {
      const result = await mockAuth.signOut();
      return {
        error: result.success ? null : { message: 'Sign out failed' }
      };
    }
  },
  
  from: (tableName) => ({
    select: (columns = '*') => ({
      eq: (column, value) => ({
        single: async () => {
          // Mock database query - always return null for now
          // Real implementation would filter mock data
          return { data: null, error: { message: 'Mock database query' } };
        }
      }),
      limit: (num) => ({
        // Mock limit query
      }),
      order: (column, options) => ({
        // Mock order query  
      })
    }),
    
    insert: (data) => ({
      select: () => ({
        single: async () => {
          // Mock insert
          return { data: null, error: null };
        }
      })
    }),
    
    update: (data) => ({
      eq: (column, value) => ({
        select: () => ({
          single: async () => {
            // Mock update
            return { data: null, error: null };
          }
        })
      })
    })
  }),
  
  channel: (name) => ({
    on: (event, options, callback) => ({
      subscribe: () => ({
        // Mock subscription
      })
    })
  })
};
