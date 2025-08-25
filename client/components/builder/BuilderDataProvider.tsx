// Builder.io Data Provider for Supabase integration
import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { executeBuilderQuery, createBuilderRecord, updateBuilderRecord, deleteBuilderRecord, getBuilderContext } from '../../../shared/builder-api';
import type { BuilderQuery, BuilderMutation } from '../../../shared/builder-api';

interface BuilderDataContextType {
  // Query functions
  query: (query: BuilderQuery) => Promise<any>;
  
  // Mutation functions
  create: (mutation: BuilderMutation) => Promise<any>;
  update: (mutation: BuilderMutation) => Promise<any>;
  delete: (mutation: BuilderMutation) => Promise<any>;
  
  // Context
  user: any;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  // Cache
  cache: Map<string, any>;
  invalidateCache: (key?: string) => void;
}

const BuilderDataContext = createContext<BuilderDataContextType | undefined>(undefined);

interface BuilderDataProviderProps {
  children: ReactNode;
}

export function BuilderDataProvider({ children }: BuilderDataProviderProps) {
  const [user, setUser] = useState<any>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [cache, setCache] = useState(new Map<string, any>());

  // Initialize authentication context
  useEffect(() => {
    const initializeContext = async () => {
      try {
        const context = await getBuilderContext();
        setUser(context.user);
        setIsAuthenticated(context.isAuthenticated);
      } catch (error) {
        console.error('Error initializing Builder context:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeContext();
  }, []);

  // Query with caching
  const query = async (queryConfig: BuilderQuery) => {
    const cacheKey = JSON.stringify(queryConfig);
    
    // Check cache first
    if (cache.has(cacheKey)) {
      return cache.get(cacheKey);
    }
    
    try {
      const result = await executeBuilderQuery(queryConfig);
      
      // Cache successful results
      if (result.success) {
        setCache(prev => new Map(prev).set(cacheKey, result));
      }
      
      return result;
    } catch (error) {
      console.error('Builder query error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Query failed' };
    }
  };

  // Create with cache invalidation
  const create = async (mutation: BuilderMutation) => {
    try {
      const result = await createBuilderRecord(mutation);
      
      if (result.success) {
        // Invalidate related cache entries
        invalidateCache();
      }
      
      return result;
    } catch (error) {
      console.error('Builder create error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Create failed' };
    }
  };

  // Update with cache invalidation
  const update = async (mutation: BuilderMutation) => {
    try {
      const result = await updateBuilderRecord(mutation);
      
      if (result.success) {
        // Invalidate related cache entries
        invalidateCache();
      }
      
      return result;
    } catch (error) {
      console.error('Builder update error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Update failed' };
    }
  };

  // Delete with cache invalidation
  const deleteRecord = async (mutation: BuilderMutation) => {
    try {
      const result = await deleteBuilderRecord(mutation);
      
      if (result.success) {
        // Invalidate related cache entries
        invalidateCache();
      }
      
      return result;
    } catch (error) {
      console.error('Builder delete error:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Delete failed' };
    }
  };

  // Cache invalidation
  const invalidateCache = (key?: string) => {
    if (key) {
      setCache(prev => {
        const newCache = new Map(prev);
        newCache.delete(key);
        return newCache;
      });
    } else {
      setCache(new Map());
    }
  };

  const value: BuilderDataContextType = {
    query,
    create,
    update,
    delete: deleteRecord,
    user,
    isAuthenticated,
    isLoading,
    cache,
    invalidateCache
  };

  return (
    <BuilderDataContext.Provider value={value}>
      {children}
    </BuilderDataContext.Provider>
  );
}

// Hook to use Builder data context
export function useBuilderData() {
  const context = useContext(BuilderDataContext);
  if (context === undefined) {
    throw new Error('useBuilderData must be used within a BuilderDataProvider');
  }
  return context;
}

// High-level hooks for specific data operations
export function useBuilderQuery(query: BuilderQuery, dependencies: any[] = []) {
  const { query: executeQuery } = useBuilderData();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const result = await executeQuery(query);
        
        if (result.success) {
          setData(result.data);
        } else {
          setError(result.error || 'Query failed');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, dependencies);

  return { data, loading, error };
}

// Hook for mutations with optimistic updates
export function useBuilderMutation() {
  const { create, update, delete: deleteRecord } = useBuilderData();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mutate = async (type: 'create' | 'update' | 'delete', mutation: BuilderMutation) => {
    setLoading(true);
    setError(null);
    
    try {
      let result;
      
      switch (type) {
        case 'create':
          result = await create(mutation);
          break;
        case 'update':
          result = await update(mutation);
          break;
        case 'delete':
          result = await deleteRecord(mutation);
          break;
      }
      
      if (!result.success) {
        setError(result.error || 'Mutation failed');
      }
      
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  return { mutate, loading, error };
}
