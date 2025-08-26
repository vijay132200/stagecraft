// Builder.io + Supabase Real-time Synchronization Components
import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { contentManager, syncBuilderToSupabase, cacheManager } from '../../../shared/realtime-sync';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { toast } from 'sonner';
import { Loader2, RefreshCw, AlertCircle, CheckCircle } from 'lucide-react';

// Builder.io Content Types
export const CONTENT_TYPES = {
  PAGE: 'page',
  COMPONENT: 'component',
  SECTION: 'section',
  TEMPLATE: 'template',
  BLOCK: 'block'
} as const;

// Real-time Content Sync Component
interface ContentSyncProps {
  contentType?: string;
  autoSync?: boolean;
  onSyncComplete?: (content: any) => void;
}

export function BuilderContentSync({ 
  contentType = CONTENT_TYPES.PAGE, 
  autoSync = true,
  onSyncComplete 
}: ContentSyncProps) {
  const { user, isAuthenticated } = useAuth();
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSync, setLastSync] = useState<Date | null>(null);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'success' | 'error'>('idle');

  // Manual sync function
  const syncContent = useCallback(async (data: any) => {
    if (!isAuthenticated) {
      toast.error('You must be signed in to sync content');
      return;
    }

    setIsSyncing(true);
    setSyncStatus('syncing');

    try {
      const result = await syncBuilderToSupabase({
        title: data.title || 'Untitled Content',
        description: data.description,
        type: contentType,
        metadata: {
          builder_data: data,
          builder_id: data.id,
          ...data.metadata
        },
        is_public: data.is_public || false
      });

      setLastSync(new Date());
      setSyncStatus('success');
      toast.success('Content synced successfully!');
      
      onSyncComplete?.(result);
    } catch (error) {
      console.error('Sync error:', error);
      setSyncStatus('error');
      toast.error('Failed to sync content');
    } finally {
      setIsSyncing(false);
    }
  }, [isAuthenticated, contentType, onSyncComplete]);

  // Auto-sync setup
  useEffect(() => {
    if (!autoSync || !isAuthenticated) return;

    // Setup real-time updates
    contentManager.setupRealTimeUpdates((content) => {
      console.log('Real-time content update:', content);
      setLastSync(new Date());
      onSyncComplete?.(content);
    });

    return () => {
      contentManager.cleanup();
    };
  }, [autoSync, isAuthenticated, onSyncComplete]);

  const getSyncStatusIcon = () => {
    switch (syncStatus) {
      case 'syncing':
        return <Loader2 className="h-4 w-4 animate-spin" />;
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <RefreshCw className="h-4 w-4" />;
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {getSyncStatusIcon()}
          Builder.io Sync Status
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            Content Type: <Badge variant="outline">{contentType}</Badge>
          </span>
          <span className="text-sm text-muted-foreground">
            Auto-sync: <Badge variant={autoSync ? 'default' : 'secondary'}>
              {autoSync ? 'Enabled' : 'Disabled'}
            </Badge>
          </span>
        </div>

        {lastSync && (
          <div className="text-sm text-muted-foreground">
            Last sync: {lastSync.toLocaleString()}
          </div>
        )}

        <div className="flex gap-2">
          <Button
            onClick={() => syncContent({ title: 'Manual Sync Test' })}
            disabled={isSyncing || !isAuthenticated}
            size="sm"
          >
            {isSyncing ? 'Syncing...' : 'Manual Sync'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// Builder.io Content Form with Real-time Sync
interface BuilderContentFormProps {
  initialData?: any;
  contentType?: string;
  onSubmit?: (data: any) => void;
}

export function BuilderContentForm({ 
  initialData = {},
  contentType = CONTENT_TYPES.PAGE,
  onSubmit 
}: BuilderContentFormProps) {
  const { isAuthenticated } = useAuth();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    is_public: false,
    metadata: {},
    ...initialData
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      toast.error('You must be signed in to create content');
      return;
    }

    setIsSubmitting(true);

    try {
      // Sync to Supabase
      const result = await syncBuilderToSupabase({
        ...formData,
        type: contentType
      });

      toast.success('Content created successfully!');
      onSubmit?.(result);
      
      // Reset form
      setFormData({
        title: '',
        description: '',
        is_public: false,
        metadata: {}
      });
    } catch (error) {
      console.error('Error creating content:', error);
      toast.error('Failed to create content');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>Create Builder.io Content</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="title" className="block text-sm font-medium mb-2">
              Title
            </label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="Enter content title"
              required
            />
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium mb-2">
              Description
            </label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Enter content description"
              rows={3}
            />
          </div>

          <div>
            <label htmlFor="contentType" className="block text-sm font-medium mb-2">
              Content Type
            </label>
            <Select 
              value={contentType} 
              onValueChange={(value) => setFormData(prev => ({ ...prev, type: value }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(CONTENT_TYPES).map(([key, value]) => (
                  <SelectItem key={key} value={value}>
                    {key.charAt(0) + key.slice(1).toLowerCase()}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="is_public"
              checked={formData.is_public}
              onChange={(e) => setFormData(prev => ({ ...prev, is_public: e.target.checked }))}
              className="rounded"
            />
            <label htmlFor="is_public" className="text-sm font-medium">
              Make this content public
            </label>
          </div>

          <Button 
            type="submit" 
            disabled={isSubmitting || !isAuthenticated}
            className="w-full"
          >
            {isSubmitting ? 'Creating...' : 'Create Content'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

// Real-time Content List with Live Updates
interface ContentListProps {
  contentType?: string;
  showPublicOnly?: boolean;
  limit?: number;
}

export function BuilderContentList({ 
  contentType,
  showPublicOnly = false,
  limit = 10 
}: ContentListProps) {
  const { user, isAuthenticated } = useAuth();
  const [content, setContent] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load content
  useEffect(() => {
    const loadContent = async () => {
      if (!isAuthenticated) {
        setIsLoading(false);
        return;
      }

      try {
        const cacheKey = `content_${contentType}_${showPublicOnly}_${user?.id}`;
        const cached = cacheManager.get(cacheKey);
        
        if (cached) {
          setContent(cached);
          setIsLoading(false);
          return;
        }

        const filters: any = { limit };
        
        if (contentType) {
          filters.type = contentType;
        }
        
        if (showPublicOnly) {
          filters.is_public = true;
        } else {
          filters.user_id = user?.id;
        }

        const data = await contentManager.getContent(filters);
        setContent(data);
        
        // Cache the results
        cacheManager.set(cacheKey, data);
      } catch (error) {
        console.error('Error loading content:', error);
        toast.error('Failed to load content');
      } finally {
        setIsLoading(false);
      }
    };

    loadContent();
  }, [isAuthenticated, contentType, showPublicOnly, limit, user?.id]);

  // Setup real-time updates
  useEffect(() => {
    if (!isAuthenticated) return;

    const unsubscribe = contentManager.setupRealTimeUpdates((updatedContent) => {
      setContent(prev => {
        const index = prev.findIndex(item => item.id === updatedContent.id);
        if (index >= 0) {
          // Update existing content
          const newContent = [...prev];
          newContent[index] = updatedContent;
          return newContent;
        } else {
          // Add new content
          return [updatedContent, ...prev].slice(0, limit);
        }
      });
    });

    return () => {
      contentManager.cleanup();
    };
  }, [isAuthenticated, limit]);

  if (!isAuthenticated) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <p className="text-muted-foreground">Sign in to view content</p>
        </CardContent>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span className="ml-2">Loading content...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">
        {showPublicOnly ? 'Public Content' : 'My Content'}
        {contentType && <Badge className="ml-2">{contentType}</Badge>}
      </h3>
      
      {content.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-center">
            <p className="text-muted-foreground">No content found</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {content.map((item) => (
            <Card key={item.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="font-medium">{item.title}</h4>
                    {item.description && (
                      <p className="text-sm text-muted-foreground mt-1">
                        {item.description}
                      </p>
                    )}
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="outline">{item.type}</Badge>
                      {item.is_public && <Badge variant="secondary">Public</Badge>}
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(item.created_at).toLocaleDateString()}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// Performance Monitor Component
export function BuilderPerformanceMonitor() {
  const [metrics, setMetrics] = useState({
    cacheHits: 0,
    cacheMisses: 0,
    syncOperations: 0,
    realTimeEvents: 0
  });

  useEffect(() => {
    // Monitor performance metrics
    const interval = setInterval(() => {
      // Update metrics (this would be connected to actual performance data)
      setMetrics(prev => ({
        ...prev,
        // These would be real metrics from the cache manager and sync system
        realTimeEvents: prev.realTimeEvents + Math.floor(Math.random() * 3)
      }));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Performance Metrics</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold">{metrics.cacheHits}</div>
            <div className="text-sm text-muted-foreground">Cache Hits</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">{metrics.cacheMisses}</div>
            <div className="text-sm text-muted-foreground">Cache Misses</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">{metrics.syncOperations}</div>
            <div className="text-sm text-muted-foreground">Sync Operations</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">{metrics.realTimeEvents}</div>
            <div className="text-sm text-muted-foreground">Real-time Events</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
