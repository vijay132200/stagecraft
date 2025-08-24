-- =====================================================
-- STAGECRAFT Mock Data - Run this in Supabase Dashboard
-- =====================================================
-- INSTRUCTIONS:
-- 1. Copy this entire SQL content
-- 2. Go to your Supabase dashboard
-- 3. Navigate to SQL Editor (not Table Editor)
-- 4. Paste this SQL and click "Run"
-- 5. Refresh your app
-- =====================================================

-- Clear existing data (optional - remove if you want to keep existing data)
-- DELETE FROM bookings;
-- DELETE FROM experts;
-- DELETE FROM users;

-- Create user accounts first
INSERT INTO users (id, email, name, role, status, phone, created_at, updated_at) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'sarah.chen@airesearch.com', 'Dr. Sarah Chen', 'expert', 'active', '+1-415-555-0101', NOW(), NOW()),
('550e8400-e29b-41d4-a716-446655440002', 'maria.rodriguez@dance.com', 'Maria Rodriguez', 'expert', 'active', '+1-212-555-0102', NOW(), NOW()),
('550e8400-e29b-41d4-a716-446655440003', 'james.wilson@harvard.edu', 'Prof. James Wilson', 'expert', 'active', '+1-617-555-0103', NOW(), NOW()),
('550e8400-e29b-41d4-a716-446655440004', 'priya.sharma@startup.com', 'Priya Sharma', 'expert', 'active', '+1-512-555-0104', NOW(), NOW()),
('550e8400-e29b-41d4-a716-446655440005', 'michael.thompson@hospital.com', 'Dr. Michael Thompson', 'expert', 'active', '+1-206-555-0105', NOW(), NOW()),
('550e8400-e29b-41d4-a716-446655440006', 'elena.kowalski@observatory.edu', 'Dr. Elena Kowalski', 'expert', 'active', '+1-312-555-0106', NOW(), NOW()),
('550e8400-e29b-41d4-a716-446655440007', 'david.kim@university.edu', 'Prof. David Kim', 'expert', 'active', '+1-310-555-0107', NOW(), NOW()),
('550e8400-e29b-41d4-a716-446655440008', 'sophie.martin@gallery.com', 'Sophie Martin', 'expert', 'active', '+33-1-555-0108', NOW(), NOW()),
('550e8400-e29b-41d4-a716-446655440009', 'admin@stagecraft.com', 'Platform Admin', 'admin', 'active', '+1-555-000-0001', NOW(), NOW()),
('550e8400-e29b-41d4-a716-446655440010', 'john.doe@company.com', 'John Doe', 'client', 'active', '+1-555-123-4567', NOW(), NOW()),
('550e8400-e29b-41d4-a716-446655440011', 'jane.smith@corp.com', 'Jane Smith', 'client', 'active', '+1-555-987-6543', NOW(), NOW())
ON CONFLICT (email) DO NOTHING;

-- Create expert profiles with comprehensive data
-- Note: Make sure your experts table has the right column types (JSON for arrays)
INSERT INTO experts (id, user_id, name, email, phone, bio, field_of_expertise, topics, experience_years, fees_min, fees_max, location, availability, availability_start, availability_end, status, social_links, languages, created_at, updated_at) VALUES
(
  '1',
  '550e8400-e29b-41d4-a716-446655440001',
  'Dr. Sarah Chen',
  'sarah.chen@airesearch.com',
  '+1-415-555-0101',
  'Leading AI researcher with 15+ years in machine learning and neural networks. Former Google AI researcher, now consulting for Fortune 500 companies on AI transformation strategies and implementation.',
  'ai-tech',
  '["Artificial Intelligence", "Machine Learning", "Neural Networks", "AI Ethics", "Data Science", "Deep Learning", "Computer Vision"]',
  15,
  400000,
  1200000,
  'San Francisco, CA',
  'available',
  '2024-02-01',
  '2024-12-31',
  'approved',
  '[{"platform": "LinkedIn", "url": "https://linkedin.com/in/sarahchen"}, {"platform": "Twitter", "url": "https://twitter.com/sarahchen_ai"}, {"platform": "Website", "url": "https://sarahchen.ai"}]',
  '["English", "Mandarin"]',
  NOW(),
  NOW()
),
(
  '2',
  '550e8400-e29b-41d4-a716-446655440002',
  'Maria Rodriguez',
  'maria.rodriguez@dance.com',
  '+1-212-555-0102',
  'Professional contemporary dancer and choreographer with international experience. Performed with major dance companies worldwide and now teaches movement therapy and creative expression workshops.',
  'dance-arts',
  '["Contemporary Dance", "Choreography", "Movement Therapy", "Creative Expression", "Performance Art", "Dance Education"]',
  12,
  120000,
  650000,
  'New York, NY',
  'busy',
  '2024-03-01',
  '2024-03-20',
  'approved',
  '[{"platform": "Instagram", "url": "https://instagram.com/mariamoves"}, {"platform": "YouTube", "url": "https://youtube.com/mariadance"}]',
  '["English", "Spanish"]',
  NOW(),
  NOW()
),
(
  '3',
  '550e8400-e29b-41d4-a716-446655440003',
  'Prof. James Wilson',
  'james.wilson@harvard.edu',
  '+1-617-555-0103',
  'Psychology professor at Harvard University specializing in cognitive psychology and mental health. Author of bestselling books on mindfulness and stress management. Regular keynote speaker at international conferences.',
  'mental-health',
  '["Cognitive Psychology", "Mental Health", "Mindfulness", "Stress Management", "Behavioral Science", "Workplace Wellness"]',
  18,
  250000,
  980000,
  'Boston, MA',
  'available',
  '2024-03-01',
  '2024-10-31',
  'approved',
  '[{"platform": "LinkedIn", "url": "https://linkedin.com/in/jameswilsonphd"}, {"platform": "Website", "url": "https://jameswilsonpsych.com"}]',
  '["English"]',
  NOW(),
  NOW()
),
(
  '4',
  '550e8400-e29b-41d4-a716-446655440004',
  'Priya Sharma',
  'priya.sharma@startup.com',
  '+1-512-555-0104',
  'Serial entrepreneur and startup advisor. Built and sold 3 tech companies valued at over $100M. Now helps organizations with innovation strategy, digital transformation, and scaling operations.',
  'business',
  '["Entrepreneurship", "Innovation", "Digital Transformation", "Startup Strategy", "Leadership", "Scaling Operations", "Venture Capital"]',
  14,
  320000,
  1650000,
  'Austin, TX',
  'available',
  '2024-01-01',
  '2024-12-31',
  'approved',
  '[{"platform": "LinkedIn", "url": "https://linkedin.com/in/priyasharma"}, {"platform": "Twitter", "url": "https://twitter.com/priya_startup"}]',
  '["English", "Hindi"]',
  NOW(),
  NOW()
),
(
  '5',
  '550e8400-e29b-41d4-a716-446655440005',
  'Dr. Michael Thompson',
  'michael.thompson@hospital.com',
  '+1-206-555-0105',
  'Emergency medicine physician and wellness advocate with 11+ years of experience. Specializes in burnout prevention, work-life balance, and healthcare innovation. Regular speaker on physician wellness.',
  'health-wellness',
  '["Healthcare Innovation", "Burnout Prevention", "Work-Life Balance", "Emergency Medicine", "Wellness", "Medical Leadership"]',
  11,
  200000,
  820000,
  'Seattle, WA',
  'busy',
  '2024-04-01',
  '2024-04-25',
  'approved',
  '[{"platform": "LinkedIn", "url": "https://linkedin.com/in/michaelthompsonmd"}]',
  '["English"]',
  NOW(),
  NOW()
),
(
  '6',
  '550e8400-e29b-41d4-a716-446655440006',
  'Dr. Elena Kowalski',
  'elena.kowalski@observatory.edu',
  '+1-312-555-0106',
  'Astrophysicist and science communicator with 13+ years of research experience. Makes complex scientific concepts accessible to general audiences. Regular contributor to science documentaries and educational content.',
  'science',
  '["Astrophysics", "Space Science", "Science Communication", "STEM Education", "Climate Science", "Research Methods"]',
  13,
  290000,
  1150000,
  'Chicago, IL',
  'available',
  '2024-01-20',
  '2024-09-30',
  'approved',
  '[{"platform": "Twitter", "url": "https://twitter.com/elenaspace"}, {"platform": "YouTube", "url": "https://youtube.com/spacewithelena"}]',
  '["English", "Polish"]',
  NOW(),
  NOW()
),
(
  '7',
  '550e8400-e29b-41d4-a716-446655440007',
  'Prof. David Kim',
  'david.kim@university.edu',
  '+1-310-555-0107',
  'Professor of Education and Learning Sciences at UCLA with 16+ years of experience. Specializes in innovative teaching methods, curriculum design, and educational technology integration.',
  'education',
  '["Educational Technology", "Curriculum Design", "Teaching Methods", "Learning Sciences", "Student Engagement", "Online Learning"]',
  16,
  180000,
  750000,
  'Los Angeles, CA',
  'available',
  '2024-02-01',
  '2024-11-30',
  'approved',
  '[{"platform": "LinkedIn", "url": "https://linkedin.com/in/davidkimedu"}, {"platform": "ResearchGate", "url": "https://researchgate.net/profile/david_kim"}]',
  '["English", "Korean"]',
  NOW(),
  NOW()
),
(
  '8',
  '550e8400-e29b-41d4-a716-446655440008',
  'Sophie Martin',
  'sophie.martin@gallery.com',
  '+33-1-555-0108',
  'Contemporary artist and gallery curator based in Paris with 20+ years of experience. Expert in modern art movements, creative processes, and artistic expression. Regular speaker at international art conferences.',
  'arts-culture',
  '["Contemporary Art", "Gallery Curation", "Art History", "Creative Process", "Cultural Studies", "Museum Studies"]',
  20,
  150000,
  900000,
  'Paris, France',
  'available',
  '2024-01-15',
  '2024-10-15',
  'approved',
  '[{"platform": "Instagram", "url": "https://instagram.com/sophiemartinart"}, {"platform": "Website", "url": "https://sophiemartin.art"}]',
  '["French", "English"]',
  NOW(),
  NOW()
)
ON CONFLICT (id) DO NOTHING;

-- Create some sample bookings
INSERT INTO bookings (id, client_id, expert_id, client_name, client_email, client_phone, organization, event_type, event_date, duration_hours, audience_size, budget_range, message, status, created_at, updated_at) VALUES
(
  '1',
  '550e8400-e29b-41d4-a716-446655440010',
  '1',
  'John Doe',
  'john.doe@company.com',
  '+1-555-123-4567',
  'Tech Innovations Inc.',
  'Workshop',
  '2024-03-15',
  4,
  50,
  '₹400,000 - ₹600,000',
  'We would like to book a workshop on AI implementation for our development team. Looking for practical insights on integrating AI into our existing systems.',
  'pending',
  NOW(),
  NOW()
),
(
  '2',
  '550e8400-e29b-41d4-a716-446655440011',
  '3',
  'Jane Smith',
  'jane.smith@corp.com',
  '+1-555-987-6543',
  'Global Enterprises',
  'Keynote',
  '2024-04-20',
  1,
  200,
  '₹800,000+',
  'Looking for a keynote speaker on mental health and workplace wellness for our annual company conference.',
  'confirmed',
  NOW(),
  NOW()
),
(
  '3',
  '550e8400-e29b-41d4-a716-446655440010',
  '4',
  'John Doe',
  'john.doe@company.com',
  '+1-555-123-4567',
  'Tech Innovations Inc.',
  'Consultation',
  '2024-05-10',
  2,
  10,
  '₹200,000 - ₹400,000',
  'Need strategic consultation on scaling our startup operations and fundraising strategies.',
  'pending',
  NOW(),
  NOW()
)
ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- Instructions:
-- 1. Copy this entire SQL content
-- 2. Go to your Supabase dashboard
-- 3. Navigate to Table Editor
-- 4. Click on "SQL Editor" 
-- 5. Paste this SQL and click "Run"
-- 
-- This will create:
-- - 11 users (8 experts, 1 admin, 2 clients)
-- - 8 comprehensive expert profiles
-- - 3 sample bookings
--
-- Test accounts:
-- - Admin: admin@stagecraft.com
-- - Client: john.doe@company.com  
-- - Expert: sarah.chen@airesearch.com (and others)
-- =====================================================
