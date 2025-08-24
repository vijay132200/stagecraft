-- =====================================================
-- STAGECRAFT Platform Database Schema
-- Run this SQL in your Supabase SQL Editor
-- =====================================================

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  role VARCHAR(20) DEFAULT 'client' CHECK (role IN ('admin', 'expert', 'client')),
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'pending', 'suspended', 'rejected')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Experts table
CREATE TABLE IF NOT EXISTS experts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  location VARCHAR(255) NOT NULL,
  bio TEXT NOT NULL,
  field_of_expertise VARCHAR(100) NOT NULL,
  experience_years INTEGER NOT NULL,
  fees_min INTEGER NOT NULL,
  fees_max INTEGER NOT NULL,
  topics TEXT[],
  languages TEXT[],
  avatar TEXT,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  rating DECIMAL(2,1) DEFAULT 0,
  availability VARCHAR(20) DEFAULT 'available',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User passwords table
CREATE TABLE IF NOT EXISTS user_passwords (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Feedbacks table
CREATE TABLE IF NOT EXISTS feedbacks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255),
  email VARCHAR(255),
  message TEXT NOT NULL,
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_status ON users(status);
CREATE INDEX IF NOT EXISTS idx_experts_status ON experts(status);
CREATE INDEX IF NOT EXISTS idx_experts_field ON experts(field_of_expertise);
CREATE INDEX IF NOT EXISTS idx_experts_location ON experts(location);
CREATE INDEX IF NOT EXISTS idx_experts_availability ON experts(availability);

-- Create a function to automatically update the updated_at column
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers to automatically update updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_experts_updated_at BEFORE UPDATE ON experts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security (RLS)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE experts ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_passwords ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedbacks ENABLE ROW LEVEL SECURITY;

-- Create RLS policies

-- Users policies
CREATE POLICY "Users can view their own data" ON users
    FOR SELECT USING (auth.uid()::text = id::text);

CREATE POLICY "Users can update their own data" ON users
    FOR UPDATE USING (auth.uid()::text = id::text);

-- Experts policies
CREATE POLICY "Anyone can view approved experts" ON experts
    FOR SELECT USING (status = 'approved');

CREATE POLICY "Experts can view their own data" ON experts
    FOR SELECT USING (user_id::text = auth.uid()::text);

CREATE POLICY "Experts can update their own data" ON experts
    FOR UPDATE USING (user_id::text = auth.uid()::text);

-- User passwords policies
CREATE POLICY "Users can view their own passwords" ON user_passwords
    FOR SELECT USING (user_id::text = auth.uid()::text);

-- Feedbacks policies
CREATE POLICY "Anyone can create feedbacks" ON feedbacks
    FOR INSERT WITH CHECK (true);

-- Insert sample admin user (optional)
INSERT INTO users (email, name, role, status) 
VALUES ('admin@stagecraft.com', 'Platform Admin', 'admin', 'active')
ON CONFLICT (email) DO NOTHING;

-- Completed database schema setup
SELECT 'Database schema setup completed successfully!' as status;
