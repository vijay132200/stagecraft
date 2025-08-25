-- Comprehensive Supabase + Builder.io Database Schema
-- Run these migrations in your Supabase SQL editor

-- =================================================================
-- 1. EXTENSIONS AND BASIC SETUP
-- =================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enable Vector Search (Optional for advanced features)
CREATE EXTENSION IF NOT EXISTS vector;

-- =================================================================
-- 2. USER PROFILES TABLE (extends auth.users)
-- =================================================================

CREATE TABLE public.profiles (
    id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email text UNIQUE NOT NULL,
    full_name text,
    avatar_url text,
    role text DEFAULT 'user' CHECK (role IN ('user', 'expert', 'admin')),
    created_at timestamptz DEFAULT now(),
    last_login timestamptz,
    updated_at timestamptz DEFAULT now()
);

-- =================================================================
-- 3. CONTENT MANAGEMENT TABLE
-- =================================================================

CREATE TABLE public.content (
    id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    title text NOT NULL,
    description text,
    type text NOT NULL,
    user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
    published_at timestamptz DEFAULT now(),
    is_public boolean DEFAULT false,
    metadata jsonb DEFAULT '{}',
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- =================================================================
-- 4. ACTIVITY LOGS TABLE
-- =================================================================

CREATE TABLE public.activity_logs (
    id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
    action text NOT NULL,
    resource_type text,
    resource_id uuid,
    metadata jsonb DEFAULT '{}',
    created_at timestamptz DEFAULT now()
);

-- =================================================================
-- 5. PERFORMANCE INDEXES
-- =================================================================

-- Profiles indexes
CREATE INDEX idx_profiles_role ON public.profiles(role);
CREATE INDEX idx_profiles_email ON public.profiles(email);
CREATE INDEX idx_profiles_created_at ON public.profiles(created_at DESC);

-- Content indexes
CREATE INDEX idx_content_user ON public.content(user_id);
CREATE INDEX idx_content_type ON public.content(type);
CREATE INDEX idx_content_published ON public.content(published_at DESC);
CREATE INDEX idx_content_public ON public.content(is_public);
CREATE INDEX idx_content_metadata ON public.content USING gin(metadata);

-- Activity logs indexes
CREATE INDEX idx_activity_logs_user ON public.activity_logs(user_id);
CREATE INDEX idx_activity_logs_created ON public.activity_logs(created_at DESC);
CREATE INDEX idx_activity_logs_action ON public.activity_logs(action);

-- =================================================================
-- 6. ROW LEVEL SECURITY (RLS) SETUP
-- =================================================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- =================================================================
-- 7. RLS POLICIES FOR PROFILES
-- =================================================================

-- Users can view their own profile
CREATE POLICY "Users can view own profile" 
ON public.profiles FOR SELECT 
USING (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "Users can update own profile" 
ON public.profiles FOR UPDATE 
USING (auth.uid() = id);

-- Admins can view all profiles
CREATE POLICY "Admins can view all profiles"
ON public.profiles FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'admin'
  )
);

-- Admins can update any profile
CREATE POLICY "Admins can update any profile"
ON public.profiles FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'admin'
  )
);

-- =================================================================
-- 8. RLS POLICIES FOR CONTENT
-- =================================================================

-- Public content is viewable by anyone
-- Users can view their own content
CREATE POLICY "Public content is viewable" 
ON public.content FOR SELECT 
USING (is_public = true OR auth.uid() = user_id);

-- Users can create their own content
CREATE POLICY "Users can create own content" 
ON public.content FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Users can update their own content
CREATE POLICY "Users can update own content" 
ON public.content FOR UPDATE 
USING (auth.uid() = user_id);

-- Users can delete their own content
CREATE POLICY "Users can delete own content"
ON public.content FOR DELETE
USING (auth.uid() = user_id);

-- Admins can manage all content
CREATE POLICY "Admins can manage all content"
ON public.content FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'admin'
  )
);

-- =================================================================
-- 9. RLS POLICIES FOR ACTIVITY LOGS
-- =================================================================

-- Users can view their own activity
CREATE POLICY "Users can view own activity" 
ON public.activity_logs FOR SELECT 
USING (auth.uid() = user_id);

-- System can insert activity logs (for triggers)
CREATE POLICY "System can insert activity logs"
ON public.activity_logs FOR INSERT
WITH CHECK (true);

-- Admins can view all activity
CREATE POLICY "Admins can view all activity"
ON public.activity_logs FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'admin'
  )
);

-- =================================================================
-- 10. TRIGGERS AND FUNCTIONS
-- =================================================================

-- Function to handle new user registration
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email)
  );
  
  -- Log the registration activity
  INSERT INTO public.activity_logs (user_id, action, resource_type, metadata)
  VALUES (
    NEW.id,
    'user_registered',
    'profile',
    jsonb_build_object('email', NEW.email)
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to update timestamps
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to log content activities
CREATE OR REPLACE FUNCTION public.log_content_activity()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.activity_logs (user_id, action, resource_type, resource_id, metadata)
    VALUES (
      NEW.user_id,
      'content_created',
      'content',
      NEW.id,
      jsonb_build_object('title', NEW.title, 'type', NEW.type)
    );
    RETURN NEW;
  ELSIF TG_OP = 'UPDATE' THEN
    INSERT INTO public.activity_logs (user_id, action, resource_type, resource_id, metadata)
    VALUES (
      NEW.user_id,
      'content_updated',
      'content',
      NEW.id,
      jsonb_build_object('title', NEW.title, 'type', NEW.type)
    );
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    INSERT INTO public.activity_logs (user_id, action, resource_type, resource_id, metadata)
    VALUES (
      OLD.user_id,
      'content_deleted',
      'content',
      OLD.id,
      jsonb_build_object('title', OLD.title, 'type', OLD.type)
    );
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =================================================================
-- 11. CREATE TRIGGERS
-- =================================================================

-- Trigger for new user registration
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Triggers for updated_at timestamps
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER update_content_updated_at
  BEFORE UPDATE ON public.content
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Trigger for content activity logging
CREATE TRIGGER log_content_changes
  AFTER INSERT OR UPDATE OR DELETE ON public.content
  FOR EACH ROW EXECUTE FUNCTION public.log_content_activity();

-- =================================================================
-- 12. SECURITY AND PERFORMANCE FUNCTIONS
-- =================================================================

-- Function to get user role safely
CREATE OR REPLACE FUNCTION public.get_user_role(user_id uuid)
RETURNS text AS $$
BEGIN
  RETURN (
    SELECT role FROM public.profiles 
    WHERE id = user_id
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if user is admin
CREATE OR REPLACE FUNCTION public.is_admin(user_id uuid)
RETURNS boolean AS $$
BEGIN
  RETURN (
    SELECT role = 'admin' FROM public.profiles 
    WHERE id = user_id
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =================================================================
-- 13. SAMPLE DATA (Optional - for testing)
-- =================================================================

-- Insert sample admin user (replace with your actual admin email)
-- INSERT INTO auth.users (id, email, email_confirmed_at)
-- VALUES (uuid_generate_v4(), 'admin@example.com', now());

-- =================================================================
-- 14. REAL-TIME SUBSCRIPTIONS SETUP
-- =================================================================

-- Enable real-time for tables
ALTER PUBLICATION supabase_realtime ADD TABLE public.profiles;
ALTER PUBLICATION supabase_realtime ADD TABLE public.content;
ALTER PUBLICATION supabase_realtime ADD TABLE public.activity_logs;

-- =================================================================
-- 15. FINAL GRANTS AND PERMISSIONS
-- =================================================================

-- Grant necessary permissions to authenticated role
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON public.profiles TO authenticated;
GRANT ALL ON public.content TO authenticated;
GRANT ALL ON public.activity_logs TO authenticated;

-- Grant necessary permissions to anon role for public content
GRANT USAGE ON SCHEMA public TO anon;
GRANT SELECT ON public.content TO anon;
GRANT SELECT ON public.profiles TO anon;

-- =================================================================
-- SETUP COMPLETE
-- =================================================================

-- Your database is now ready for the comprehensive
-- Supabase + Builder.io integration!
--
-- Next steps:
-- 1. Update your environment variables
-- 2. Deploy your frontend application
-- 3. Test authentication and real-time features
-- 4. Configure Builder.io with your data sources
