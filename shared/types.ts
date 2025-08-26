// Shared TypeScript types for the application

export interface Profile {
  id: string;
  email: string;
  full_name?: string;
  avatar_url?: string;
  role: 'user' | 'expert' | 'admin' | 'client';
  created_at: string;
  last_login?: string;
  updated_at: string;
}

export interface Content {
  id: string;
  title: string;
  description?: string;
  type: string;
  user_id: string;
  published_at: string;
  is_public: boolean;
  metadata: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface ActivityLog {
  id: string;
  user_id: string;
  action: string;
  resource_type?: string;
  resource_id?: string;
  metadata: Record<string, any>;
  created_at: string;
}

export interface AuthResponse {
  success: boolean;
  error?: any;
  data?: any;
}
