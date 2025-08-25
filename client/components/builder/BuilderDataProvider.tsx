// Simplified Builder.io Data Provider to prevent loading issues
import React, { createContext, useContext, ReactNode } from 'react';

interface BuilderDataContextType {
  // Placeholder for future implementation
  isReady: boolean;
}

const BuilderDataContext = createContext<BuilderDataContextType | undefined>(undefined);

interface BuilderDataProviderProps {
  children: ReactNode;
}

export function BuilderDataProvider({ children }: BuilderDataProviderProps) {
  const value: BuilderDataContextType = {
    isReady: true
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

// Simplified hooks for compatibility
export function useBuilderQuery() {
  return { data: null, loading: false, error: null };
}

export function useBuilderMutation() {
  return { 
    mutate: async () => ({ success: true }), 
    loading: false, 
    error: null 
  };
}
