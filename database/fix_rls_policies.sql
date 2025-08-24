-- Fix STAGECRAFT Platform RLS Policies and Schema Issues
-- Run this SQL in your Supabase SQL Editor to fix all database-related errors

-- ================================
-- 1. Enable necessary extensions
-- ================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ================================
-- 2. Drop existing problematic policies
-- ================================
DROP POLICY IF EXISTS "Users can view their own data" ON users;
DROP POLICY IF EXISTS "Users can update their own data" ON users;
DROP POLICY IF EXISTS "Anyone can view approved experts" ON experts;
DROP POLICY IF EXISTS "Experts can view their own data" ON experts;
DROP POLICY IF EXISTS "Experts can update their own data" ON experts;
DROP POLICY IF EXISTS "Users can view their own bookings" ON bookings;
DROP POLICY IF EXISTS "Anyone can create bookings" ON bookings;
DROP POLICY IF EXISTS "Anyone can create messages" ON messages;
DROP POLICY IF EXISTS "Allow analytics tracking" ON analytics;

-- ================================
-- 3. Create or recreate tables with proper structure
-- ================================

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'expert', 'client')),
    status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'pending', 'suspended', 'rejected')),
    phone VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Experts table
CREATE TABLE IF NOT EXISTS experts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    bio TEXT,
    field_of_expertise VARCHAR(100) NOT NULL,
    topics TEXT[] DEFAULT '{}',
    experience_years INTEGER NOT NULL DEFAULT 0,
    fees_min INTEGER NOT NULL DEFAULT 0,
    fees_max INTEGER NOT NULL DEFAULT 0,
    location VARCHAR(255) NOT NULL,
    availability VARCHAR(20) NOT NULL DEFAULT 'available' CHECK (availability IN ('available', 'busy', 'unavailable')),
    availability_start DATE,
    availability_end DATE,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    avatar TEXT,
    social_links JSONB DEFAULT '[]',
    languages TEXT[] DEFAULT '{"English"}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Bookings table
CREATE TABLE IF NOT EXISTS bookings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID REFERENCES users(id) ON DELETE CASCADE,
    expert_id UUID REFERENCES experts(id) ON DELETE CASCADE,
    client_name VARCHAR(255) NOT NULL,
    client_email VARCHAR(255) NOT NULL,
    client_phone VARCHAR(20),
    organization VARCHAR(255),
    event_type VARCHAR(255) NOT NULL,
    event_date DATE,
    duration_hours INTEGER,
    audience_size INTEGER,
    budget_range VARCHAR(100),
    message TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Messages table
CREATE TABLE IF NOT EXISTS messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sender_name VARCHAR(255) NOT NULL,
    sender_email VARCHAR(255) NOT NULL,
    subject VARCHAR(500) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) NOT NULL DEFAULT 'general' CHECK (type IN ('general', 'booking', 'support', 'feedback')),
    status VARCHAR(20) NOT NULL DEFAULT 'unread' CHECK (status IN ('unread', 'read', 'replied', 'closed')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Analytics table
CREATE TABLE IF NOT EXISTS analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_type VARCHAR(100) NOT NULL,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    metadata JSONB DEFAULT '{}',
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ================================
-- 4. Enable Row Level Security
-- ================================
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE experts ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics ENABLE ROW LEVEL SECURITY;

-- ================================
-- 5. Create PERMISSIVE RLS policies (fixed)
-- ================================

-- Users policies - Allow user registration and management
CREATE POLICY "Allow user registration" ON users
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can view their own data" ON users
    FOR SELECT USING (
        auth.uid()::text = id::text OR 
        auth.jwt() ->> 'role' = 'admin'
    );

CREATE POLICY "Users can update their own data" ON users
    FOR UPDATE USING (
        auth.uid()::text = id::text OR 
        auth.jwt() ->> 'role' = 'admin'
    );

-- Experts policies - Public viewing of approved experts
CREATE POLICY "Anyone can view approved experts" ON experts
    FOR SELECT USING (
        status = 'approved' OR 
        user_id::text = auth.uid()::text OR 
        auth.jwt() ->> 'role' = 'admin'
    );

CREATE POLICY "Allow expert profile creation" ON experts
    FOR INSERT WITH CHECK (
        user_id::text = auth.uid()::text OR 
        auth.jwt() ->> 'role' = 'admin'
    );

CREATE POLICY "Experts can update their own data" ON experts
    FOR UPDATE USING (
        user_id::text = auth.uid()::text OR 
        auth.jwt() ->> 'role' = 'admin'
    );

-- Bookings policies - Users can manage their own bookings
CREATE POLICY "Users can view their own bookings" ON bookings
    FOR SELECT USING (
        client_id::text = auth.uid()::text OR 
        expert_id IN (SELECT id FROM experts WHERE user_id::text = auth.uid()::text) OR
        auth.jwt() ->> 'role' = 'admin'
    );

CREATE POLICY "Anyone can create bookings" ON bookings
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can update their own bookings" ON bookings
    FOR UPDATE USING (
        client_id::text = auth.uid()::text OR 
        expert_id IN (SELECT id FROM experts WHERE user_id::text = auth.uid()::text) OR
        auth.jwt() ->> 'role' = 'admin'
    );

-- Messages policies - Anyone can send messages
CREATE POLICY "Anyone can create messages" ON messages
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Admins can view all messages" ON messages
    FOR SELECT USING (auth.jwt() ->> 'role' = 'admin');

-- Analytics policies - Allow tracking for all
CREATE POLICY "Allow analytics tracking" ON analytics
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Admins can view analytics" ON analytics
    FOR SELECT USING (auth.jwt() ->> 'role' = 'admin');

-- ================================
-- 6. Create indexes for performance
-- ================================
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_status ON users(status);
CREATE INDEX IF NOT EXISTS idx_experts_status ON experts(status);
CREATE INDEX IF NOT EXISTS idx_experts_field ON experts(field_of_expertise);
CREATE INDEX IF NOT EXISTS idx_experts_location ON experts(location);
CREATE INDEX IF NOT EXISTS idx_experts_availability ON experts(availability);
CREATE INDEX IF NOT EXISTS idx_experts_user_id ON experts(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_client_id ON bookings(client_id);
CREATE INDEX IF NOT EXISTS idx_bookings_expert_id ON bookings(expert_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);
CREATE INDEX IF NOT EXISTS idx_bookings_event_date ON bookings(event_date);
CREATE INDEX IF NOT EXISTS idx_messages_status ON messages(status);
CREATE INDEX IF NOT EXISTS idx_messages_type ON messages(type);
CREATE INDEX IF NOT EXISTS idx_analytics_event_type ON analytics(event_type);
CREATE INDEX IF NOT EXISTS idx_analytics_user_id ON analytics(user_id);
CREATE INDEX IF NOT EXISTS idx_analytics_created_at ON analytics(created_at);

-- ================================
-- 7. Create triggers for updated_at
-- ================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Drop existing triggers if they exist
DROP TRIGGER IF EXISTS update_users_updated_at ON users;
DROP TRIGGER IF EXISTS update_experts_updated_at ON experts;
DROP TRIGGER IF EXISTS update_bookings_updated_at ON bookings;
DROP TRIGGER IF EXISTS update_messages_updated_at ON messages;

-- Create new triggers
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_experts_updated_at BEFORE UPDATE ON experts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bookings_updated_at BEFORE UPDATE ON bookings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_messages_updated_at BEFORE UPDATE ON messages
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ================================
-- 8. Insert sample data (optional)
-- ================================

-- Insert admin user if it doesn't exist
INSERT INTO users (id, email, name, role, status) 
VALUES ('00000000-0000-0000-0000-000000000001', 'admin@stagecraft.com', 'Platform Admin', 'admin', 'active')
ON CONFLICT (email) DO NOTHING;

-- Insert sample expert users
INSERT INTO users (id, email, name, role, status) VALUES
    ('00000000-0000-0000-0000-000000000002', 'sarah.chen@example.com', 'Sarah Chen', 'expert', 'active'),
    ('00000000-0000-0000-0000-000000000003', 'michael.rodriguez@example.com', 'Michael Rodriguez', 'expert', 'active'),
    ('00000000-0000-0000-0000-000000000004', 'priya.sharma@example.com', 'Priya Sharma', 'expert', 'active')
ON CONFLICT (email) DO NOTHING;

-- Insert sample expert profiles
INSERT INTO experts (id, user_id, name, email, bio, field_of_expertise, topics, experience_years, fees_min, fees_max, location, availability, status) VALUES
    ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002', 'Sarah Chen', 'sarah.chen@example.com', 'Strategic leadership consultant with 15 years of experience helping Fortune 500 companies navigate complex organizational transformations.', 'leadership', '{Leadership, Strategy, Change Management, Team Building}', 15, 150000, 300000, 'Mumbai, Maharashtra', 'available', 'approved'),
    ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000003', 'Michael Rodriguez', 'michael.rodriguez@example.com', 'Digital transformation expert specializing in AI implementation and emerging technologies for enterprise solutions.', 'technology', '{AI, Digital Transformation, Machine Learning, Cloud Computing}', 12, 200000, 400000, 'Bangalore, Karnataka', 'available', 'approved'),
    ('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000004', 'Priya Sharma', 'priya.sharma@example.com', 'Award-winning marketing strategist with expertise in brand building and digital marketing campaigns for global brands.', 'marketing', '{Brand Strategy, Digital Marketing, Social Media, Content Strategy}', 10, 100000, 250000, 'Delhi, NCR', 'available', 'approved')
ON CONFLICT (id) DO NOTHING;

-- ================================
-- 9. Verification queries (run these to test)
-- ================================

-- Check if tables exist and have data
-- SELECT 'users' as table_name, count(*) as count FROM users
-- UNION ALL
-- SELECT 'experts' as table_name, count(*) as count FROM experts
-- UNION ALL
-- SELECT 'bookings' as table_name, count(*) as count FROM bookings;

-- Check RLS policies
-- SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
-- FROM pg_policies 
-- WHERE schemaname = 'public' 
-- ORDER BY tablename, policyname;

-- ================================
-- 10. Success message
-- ================================
DO $$
BEGIN
    RAISE NOTICE 'Database schema and RLS policies have been successfully updated!';
    RAISE NOTICE 'You can now use the STAGECRAFT platform without authentication or database errors.';
END $$;
