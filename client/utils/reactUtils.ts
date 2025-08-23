// React utilities to prevent DOM manipulation errors
import * as React from 'react';

let keyCounter = 0;

/**
 * Generate stable keys for React components to prevent DOM manipulation errors
 */
export const generateStableKey = (prefix = 'key') => {
  return `${prefix}-${Date.now()}-${++keyCounter}`;
};

/**
 * Safe state setter that checks if component is still mounted
 */
export const createSafeStateSetter = <T>(
  setState: React.Dispatch<React.SetStateAction<T>>,
  isMountedRef: React.MutableRefObject<boolean>
) => {
  return (value: T | ((prev: T) => T)) => {
    if (isMountedRef.current) {
      setState(value);
    }
  };
};

/**
 * Hook to track if component is mounted
 */
export const useIsMounted = () => {
  const isMountedRef = React.useRef(true);
  
  React.useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);
  
  return isMountedRef;
};

/**
 * Safe async effect hook that prevents memory leaks
 */
export const useSafeAsyncEffect = (
  effect: (isMounted: () => boolean) => Promise<void> | void,
  deps?: React.DependencyList
) => {
  const isMountedRef = useIsMounted();
  
  React.useEffect(() => {
    const isMounted = () => isMountedRef.current;
    
    try {
      const cleanup = effect(isMounted);
      if (cleanup instanceof Promise) {
        cleanup.catch(error => {
          if (isMounted()) {
            console.error('Async effect error:', error);
          }
        });
      }
    } catch (error) {
      if (isMounted()) {
        console.error('Effect error:', error);
      }
    }
  }, deps);
};
