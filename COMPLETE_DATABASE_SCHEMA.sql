-- ============================================
-- COMPLETE DATABASE SCHEMA FOR CLIENT-EXPERT PLATFORM
-- Run this in your Supabase SQL Editor
-- ============================================

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ====================
-- 1. USER PROFILES TABLE
-- ====================
CREATE TABLE public.profiles (
    id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email text UNIQUE NOT NULL,
    phone text,
    full_name text NOT NULL,
    avatar_url text,
    role text NOT NULL CHECK (role IN ('client', 'expert', 'admin')),
    bio text,
    location text,
    date_of_birth date,
    is_active boolean DEFAULT true,
    email_verified boolean DEFAULT false,
    phone_verified boolean DEFAULT false,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- ====================
-- 2. EXPERT PROFILES TABLE
-- ====================
CREATE TABLE public.expert_profiles (
    id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
    title text NOT NULL,
    expertise_areas text[] NOT NULL DEFAULT '{}',
    experience_years integer DEFAULT 0,
    hourly_rate numeric(10,2),
    currency text DEFAULT 'USD',
    languages text[] DEFAULT '{"English"}',
    education text,
    certifications text[],
    portfolio_url text,
    linkedin_url text,
    website_url text,
    rating numeric(3,2) DEFAULT 0,
    total_bookings integer DEFAULT 0,
    total_earnings numeric(12,2) DEFAULT 0,
    is_available boolean DEFAULT true,
    is_verified boolean DEFAULT false,
    verification_documents text[],
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    UNIQUE(user_id)
);

-- ====================
-- 3. EXPERT AVAILABILITY TABLE
-- ====================
CREATE TABLE public.expert_availability (
    id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    expert_id uuid REFERENCES public.expert_profiles(id) ON DELETE CASCADE,
    day_of_week integer CHECK (day_of_week >= 0 AND day_of_week <= 6), -- 0 = Sunday, 6 = Saturday
    start_time time NOT NULL,
    end_time time NOT NULL,
    timezone text DEFAULT 'UTC',
    is_available boolean DEFAULT true,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- ====================
-- 4. BOOKINGS TABLE
-- ====================
CREATE TABLE public.bookings (
    id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
    expert_id uuid REFERENCES public.expert_profiles(id) ON DELETE CASCADE,
    title text NOT NULL,
    description text,
    scheduled_start timestamptz NOT NULL,
    scheduled_end timestamptz NOT NULL,
    duration_minutes integer NOT NULL,
    hourly_rate numeric(10,2) NOT NULL,
    total_amount numeric(10,2) NOT NULL,
    currency text DEFAULT 'USD',
    status text DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'in_progress', 'completed', 'cancelled', 'refunded')),
    meeting_link text,
    meeting_notes text,
    client_notes text,
    expert_notes text,
    cancelled_by uuid REFERENCES public.profiles(id),
    cancelled_reason text,
    cancelled_at timestamptz,
    payment_status text DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'refunded', 'failed')),
    payment_id text,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- ====================
-- 5. MESSAGES TABLE
-- ====================
CREATE TABLE public.messages (
    id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id uuid REFERENCES public.bookings(id) ON DELETE CASCADE,
    sender_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
    receiver_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
    message_type text DEFAULT 'text' CHECK (message_type IN ('text', 'file', 'image', 'video')),
    content text NOT NULL,
    file_url text,
    file_name text,
    file_size integer,
    is_read boolean DEFAULT false,
    read_at timestamptz,
    created_at timestamptz DEFAULT now()
);

-- ====================
-- 6. FEEDBACK/REVIEWS TABLE
-- ====================
CREATE TABLE public.reviews (
    id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id uuid REFERENCES public.bookings(id) ON DELETE CASCADE,
    reviewer_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
    reviewee_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
    rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
    title text,
    comment text,
    would_recommend boolean DEFAULT true,
    is_anonymous boolean DEFAULT false,
    is_public boolean DEFAULT true,
    response text, -- Expert can respond to review
    responded_at timestamptz,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- ====================
-- 7. NOTIFICATIONS TABLE
-- ====================
CREATE TABLE public.notifications (
    id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
    type text NOT NULL CHECK (type IN ('booking_request', 'booking_confirmed', 'booking_cancelled', 'message', 'review', 'payment', 'system')),
    title text NOT NULL,
    message text NOT NULL,
    data jsonb DEFAULT '{}',
    is_read boolean DEFAULT false,
    action_url text,
    read_at timestamptz,
    created_at timestamptz DEFAULT now()
);

-- ====================
-- 8. ACTIVITY LOGS TABLE
-- ====================
CREATE TABLE public.activity_logs (
    id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
    action text NOT NULL,
    resource_type text,
    resource_id uuid,
    ip_address inet,
    user_agent text,
    metadata jsonb DEFAULT '{}',
    created_at timestamptz DEFAULT now()
);

-- ====================
-- INDEXES FOR PERFORMANCE
-- ====================
CREATE INDEX idx_profiles_role ON public.profiles(role);
CREATE INDEX idx_profiles_email ON public.profiles(email);
CREATE INDEX idx_profiles_active ON public.profiles(is_active);

CREATE INDEX idx_expert_profiles_user ON public.expert_profiles(user_id);
CREATE INDEX idx_expert_profiles_available ON public.expert_profiles(is_available);
CREATE INDEX idx_expert_profiles_verified ON public.expert_profiles(is_verified);
CREATE INDEX idx_expert_profiles_rating ON public.expert_profiles(rating DESC);
CREATE INDEX idx_expert_profiles_expertise ON public.expert_profiles USING gin(expertise_areas);

CREATE INDEX idx_bookings_client ON public.bookings(client_id);
CREATE INDEX idx_bookings_expert ON public.bookings(expert_id);
CREATE INDEX idx_bookings_status ON public.bookings(status);
CREATE INDEX idx_bookings_date ON public.bookings(scheduled_start);

CREATE INDEX idx_messages_booking ON public.messages(booking_id);
CREATE INDEX idx_messages_sender ON public.messages(sender_id);
CREATE INDEX idx_messages_receiver ON public.messages(receiver_id);
CREATE INDEX idx_messages_unread ON public.messages(receiver_id, is_read);

CREATE INDEX idx_reviews_booking ON public.reviews(booking_id);
CREATE INDEX idx_reviews_reviewee ON public.reviews(reviewee_id);
CREATE INDEX idx_reviews_public ON public.reviews(is_public);

CREATE INDEX idx_notifications_user ON public.notifications(user_id);
CREATE INDEX idx_notifications_unread ON public.notifications(user_id, is_read);
CREATE INDEX idx_notifications_type ON public.notifications(type);

CREATE INDEX idx_activity_logs_user ON public.activity_logs(user_id);
CREATE INDEX idx_activity_logs_action ON public.activity_logs(action);
CREATE INDEX idx_activity_logs_created ON public.activity_logs(created_at DESC);

-- ====================
-- ROW LEVEL SECURITY POLICIES
-- ====================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expert_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expert_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile" ON public.profiles
FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles" ON public.profiles
FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Expert profiles policies
CREATE POLICY "Anyone can view expert profiles" ON public.expert_profiles
FOR SELECT USING (true);

CREATE POLICY "Experts can update own profile" ON public.expert_profiles
FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND id = expert_profiles.user_id)
);

-- Bookings policies
CREATE POLICY "Users can view own bookings" ON public.bookings
FOR SELECT USING (
  client_id = auth.uid() OR 
  expert_id IN (SELECT id FROM public.expert_profiles WHERE user_id = auth.uid())
);

CREATE POLICY "Clients can create bookings" ON public.bookings
FOR INSERT WITH CHECK (client_id = auth.uid());

CREATE POLICY "Users can update own bookings" ON public.bookings
FOR UPDATE USING (
  client_id = auth.uid() OR 
  expert_id IN (SELECT id FROM public.expert_profiles WHERE user_id = auth.uid())
);

-- Messages policies
CREATE POLICY "Users can view own messages" ON public.messages
FOR SELECT USING (sender_id = auth.uid() OR receiver_id = auth.uid());

CREATE POLICY "Users can send messages" ON public.messages
FOR INSERT WITH CHECK (sender_id = auth.uid());

-- Reviews policies
CREATE POLICY "Anyone can view public reviews" ON public.reviews
FOR SELECT USING (is_public = true);

CREATE POLICY "Users can view own reviews" ON public.reviews
FOR SELECT USING (reviewer_id = auth.uid() OR reviewee_id = auth.uid());

CREATE POLICY "Users can create reviews" ON public.reviews
FOR INSERT WITH CHECK (reviewer_id = auth.uid());

-- Notifications policies
CREATE POLICY "Users can view own notifications" ON public.notifications
FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can update own notifications" ON public.notifications
FOR UPDATE USING (user_id = auth.uid());

-- Activity logs policies
CREATE POLICY "Users can view own activity" ON public.activity_logs
FOR SELECT USING (user_id = auth.uid());

-- ====================
-- TRIGGERS AND FUNCTIONS
-- ====================

-- Function to handle new user registration
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'User'),
    COALESCE(NEW.raw_user_meta_data->>'role', 'client')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new user registration
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at triggers
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER update_expert_profiles_updated_at
  BEFORE UPDATE ON public.expert_profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER update_expert_availability_updated_at
  BEFORE UPDATE ON public.expert_availability
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER update_bookings_updated_at
  BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER update_reviews_updated_at
  BEFORE UPDATE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Function to update expert rating when new review is added
CREATE OR REPLACE FUNCTION public.update_expert_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.expert_profiles 
  SET rating = (
    SELECT AVG(rating)::numeric(3,2) 
    FROM public.reviews 
    WHERE reviewee_id = NEW.reviewee_id AND is_public = true
  )
  WHERE user_id = NEW.reviewee_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to update expert rating
CREATE TRIGGER update_expert_rating_trigger
  AFTER INSERT ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.update_expert_rating();

-- ====================
-- INITIAL DATA
-- ====================

-- Insert admin settings
INSERT INTO public.admin_settings (key, value, description, is_public) VALUES
('platform_name', '"STAGECRAFT"', 'Platform name', true),
('platform_description', '"Connect with world-class experts for your projects"', 'Platform description', true),
('commission_rate', '0.10', 'Platform commission rate (10%)', false),
('min_booking_duration', '30', 'Minimum booking duration in minutes', true),
('max_booking_duration', '480', 'Maximum booking duration in minutes (8 hours)', true);

-- ====================
-- ENABLE REAL-TIME
-- ====================
-- Run these commands in Supabase Dashboard > Database > Replication if needed
-- ALTER PUBLICATION supabase_realtime ADD TABLE public.profiles;
-- ALTER PUBLICATION supabase_realtime ADD TABLE public.bookings;
-- ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
-- ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;

-- Setup complete! Your database is ready for the complete platform.
