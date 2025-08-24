import { supabase } from '../client/supabaseClient.js';
import {
  initializeDatabase,
  createExpertProfile,
  signUpWithEmail,
  trackEvent
} from '../shared/supabaseIntegration';

// Enhanced sample data with comprehensive expert profiles
const sampleUsers = [
  {
    email: 'admin@stagecraft.com',
    password: 'admin123',
    name: 'Platform Admin',
    role: 'admin' as const
  },
  {
    email: 'sarah.chen@airesearch.com',
    password: 'expert123',
    name: 'Dr. Sarah Chen',
    role: 'expert' as const
  },
  {
    email: 'maria.rodriguez@dance.com',
    password: 'expert123',
    name: 'Maria Rodriguez',
    role: 'expert' as const
  },
  {
    email: 'james.wilson@harvard.edu',
    password: 'expert123',
    name: 'Prof. James Wilson',
    role: 'expert' as const
  },
  {
    email: 'priya.sharma@startup.com',
    password: 'expert123',
    name: 'Priya Sharma',
    role: 'expert' as const
  },
  {
    email: 'michael.thompson@hospital.com',
    password: 'expert123',
    name: 'Dr. Michael Thompson',
    role: 'expert' as const
  },
  {
    email: 'elena.kowalski@observatory.edu',
    password: 'expert123',
    name: 'Dr. Elena Kowalski',
    role: 'expert' as const
  },
  {
    email: 'david.kim@university.edu',
    password: 'expert123',
    name: 'Prof. David Kim',
    role: 'expert' as const
  },
  {
    email: 'sophie.martin@gallery.com',
    password: 'expert123',
    name: 'Sophie Martin',
    role: 'expert' as const
  },
  {
    email: 'john.doe@company.com',
    password: 'client123',
    name: 'John Doe',
    role: 'client' as const
  },
  {
    email: 'jane.smith@corp.com',
    password: 'client123',
    name: 'Jane Smith',
    role: 'client' as const
  }
];

const sampleExperts = [
  {
    name: 'Dr. Sarah Chen',
    email: 'sarah.chen@airesearch.com',
    phone: '+1-415-555-0101',
    bio: 'Leading AI researcher with 15+ years in machine learning and neural networks. Former Google AI researcher, now consulting for Fortune 500 companies on AI transformation.',
    field_of_expertise: 'ai-tech',
    topics: ['Artificial Intelligence', 'Machine Learning', 'Neural Networks', 'AI Ethics', 'Data Science'],
    experience_years: 15,
    fees_min: 400000,
    fees_max: 1200000,
    location: 'San Francisco, CA',
    availability: 'available' as const,
    availability_start: '2024-02-01',
    availability_end: '2024-12-31',
    languages: ['English', 'Mandarin'],
    social_links: [
      { platform: 'LinkedIn', url: 'https://linkedin.com/in/sarahchen' },
      { platform: 'Twitter', url: 'https://twitter.com/sarahchen_ai' }
    ],
    status: 'approved' as const
  },
  {
    name: 'Maria Rodriguez',
    email: 'maria.rodriguez@dance.com',
    phone: '+1-212-555-0102',
    bio: 'Professional contemporary dancer and choreographer. Performed with major dance companies worldwide and now teaches movement therapy and creative expression.',
    field_of_expertise: 'dance-arts',
    topics: ['Contemporary Dance', 'Choreography', 'Movement Therapy', 'Creative Expression', 'Performance Art'],
    experience_years: 12,
    fees_min: 120000,
    fees_max: 650000,
    location: 'New York, NY',
    availability: 'busy' as const,
    availability_start: '2024-03-01',
    availability_end: '2024-03-20',
    languages: ['English', 'Spanish'],
    social_links: [
      { platform: 'Instagram', url: 'https://instagram.com/mariamoves' },
      { platform: 'YouTube', url: 'https://youtube.com/mariadance' }
    ],
    status: 'approved' as const
  },
  {
    name: 'Prof. James Wilson',
    email: 'james.wilson@harvard.edu',
    phone: '+1-617-555-0103',
    bio: 'Psychology professor at Harvard University specializing in cognitive psychology and mental health. Author of bestselling books on mindfulness and stress management.',
    field_of_expertise: 'mental-health',
    topics: ['Cognitive Psychology', 'Mental Health', 'Mindfulness', 'Stress Management', 'Behavioral Science'],
    experience_years: 18,
    fees_min: 250000,
    fees_max: 980000,
    location: 'Boston, MA',
    availability: 'available' as const,
    availability_start: '2024-03-01',
    availability_end: '2024-10-31',
    languages: ['English'],
    social_links: [
      { platform: 'LinkedIn', url: 'https://linkedin.com/in/jameswilsonphd' },
      { platform: 'Website', url: 'https://jameswilsonpsych.com' }
    ],
    status: 'approved' as const
  },
  {
    name: 'Priya Sharma',
    email: 'priya.sharma@startup.com',
    phone: '+1-512-555-0104',
    bio: 'Serial entrepreneur and startup advisor. Built and sold 3 tech companies. Now helps organizations with innovation strategy and digital transformation.',
    field_of_expertise: 'business',
    topics: ['Entrepreneurship', 'Innovation', 'Digital Transformation', 'Startup Strategy', 'Leadership'],
    experience_years: 14,
    fees_min: 320000,
    fees_max: 1650000,
    location: 'Austin, TX',
    availability: 'available' as const,
    availability_start: '2024-01-01',
    availability_end: '2024-12-31',
    languages: ['English', 'Hindi'],
    social_links: [
      { platform: 'LinkedIn', url: 'https://linkedin.com/in/priyasharma' },
      { platform: 'Twitter', url: 'https://twitter.com/priya_startup' }
    ],
    status: 'approved' as const
  },
  {
    name: 'Dr. Michael Thompson',
    email: 'michael.thompson@hospital.com',
    phone: '+1-206-555-0105',
    bio: 'Emergency medicine physician and wellness advocate. Speaks on burnout prevention, work-life balance, and healthcare innovation.',
    field_of_expertise: 'health-wellness',
    topics: ['Healthcare Innovation', 'Burnout Prevention', 'Work-Life Balance', 'Emergency Medicine', 'Wellness'],
    experience_years: 11,
    fees_min: 200000,
    fees_max: 820000,
    location: 'Seattle, WA',
    availability: 'busy' as const,
    availability_start: '2024-04-01',
    availability_end: '2024-04-25',
    languages: ['English'],
    social_links: [
      { platform: 'LinkedIn', url: 'https://linkedin.com/in/michaelthompsonmd' }
    ],
    status: 'approved' as const
  },
  {
    name: 'Dr. Elena Kowalski',
    email: 'elena.kowalski@observatory.edu',
    phone: '+1-312-555-0106',
    bio: 'Astrophysicist and science communicator. Makes complex scientific concepts accessible to general audiences. Regular contributor to science documentaries.',
    field_of_expertise: 'science',
    topics: ['Astrophysics', 'Space Science', 'Science Communication', 'STEM Education', 'Climate Science'],
    experience_years: 13,
    fees_min: 290000,
    fees_max: 1150000,
    location: 'Chicago, IL',
    availability: 'available' as const,
    availability_start: '2024-01-20',
    availability_end: '2024-09-30',
    languages: ['English', 'Polish'],
    social_links: [
      { platform: 'Twitter', url: 'https://twitter.com/elenaspace' },
      { platform: 'YouTube', url: 'https://youtube.com/spacewithelena' }
    ],
    status: 'approved' as const
  },
  {
    name: 'Prof. David Kim',
    email: 'david.kim@university.edu',
    phone: '+1-310-555-0107',
    bio: 'Professor of Education and Learning Sciences at UCLA. Specializes in innovative teaching methods, curriculum design, and educational technology integration.',
    field_of_expertise: 'education',
    topics: ['Educational Technology', 'Curriculum Design', 'Teaching Methods', 'Learning Sciences', 'Student Engagement'],
    experience_years: 16,
    fees_min: 180000,
    fees_max: 750000,
    location: 'Los Angeles, CA',
    availability: 'available' as const,
    availability_start: '2024-02-01',
    availability_end: '2024-11-30',
    languages: ['English', 'Korean'],
    social_links: [
      { platform: 'LinkedIn', url: 'https://linkedin.com/in/davidkimedu' },
      { platform: 'ResearchGate', url: 'https://researchgate.net/profile/david_kim' }
    ],
    status: 'approved' as const
  },
  {
    name: 'Sophie Martin',
    email: 'sophie.martin@gallery.com',
    phone: '+33-1-555-0108',
    bio: 'Contemporary artist and gallery curator based in Paris. Expert in modern art movements, creative processes, and artistic expression. Regular speaker at international art conferences.',
    field_of_expertise: 'arts-culture',
    topics: ['Contemporary Art', 'Gallery Curation', 'Art History', 'Creative Process', 'Cultural Studies'],
    experience_years: 20,
    fees_min: 150000,
    fees_max: 900000,
    location: 'Paris, France',
    availability: 'available' as const,
    availability_start: '2024-01-15',
    availability_end: '2024-10-15',
    languages: ['French', 'English'],
    social_links: [
      { platform: 'Instagram', url: 'https://instagram.com/sophiemartinart' },
      { platform: 'Website', url: 'https://sophiemartin.art' }
    ],
    status: 'approved' as const
  }
];

// Sample bookings data
const sampleBookings = [
  {
    client_id: '', // Will be set after user creation
    expert_id: '', // Will be set after expert creation
    client_name: 'John Doe',
    client_email: 'john.doe@company.com',
    client_phone: '+1-555-123-4567',
    organization: 'Tech Innovations Inc.',
    event_type: 'Workshop',
    event_date: '2024-03-15',
    duration_hours: 4,
    audience_size: 50,
    budget_range: '₹400,000 - ₹600,000',
    message: 'We would like to book a workshop on AI implementation for our development team.',
    status: 'pending' as const
  },
  {
    client_id: '', // Will be set after user creation
    expert_id: '', // Will be set after expert creation
    client_name: 'Jane Smith',
    client_email: 'jane.smith@corp.com',
    client_phone: '+1-555-987-6543',
    organization: 'Global Enterprises',
    event_type: 'Keynote',
    event_date: '2024-04-20',
    duration_hours: 1,
    audience_size: 200,
    budget_range: '₹800,000+',
    message: 'Looking for a keynote speaker on mental health and workplace wellness.',
    status: 'confirmed' as const
  }
];

// Function to check if database is already populated
async function isDatabasePopulated(): Promise<boolean> {
  try {
    const { data: experts, count } = await supabase
      .from('experts')
      .select('*', { count: 'exact' })
      .limit(1);
    
    return (count && count > 3) || false; // Consider populated if more than 3 experts
  } catch (error) {
    return false;
  }
}

// Function to create sample users
async function createSampleUsers() {
  console.log('Creating sample users...');
  const createdUsers = new Map();
  
  for (const userData of sampleUsers) {
    try {
      const result = await signUpWithEmail(
        userData.email,
        userData.password,
        {
          name: userData.name,
          role: userData.role
        }
      );

      if (result.success && result.user) {
        console.log(`✅ Created user: ${userData.name} (${userData.email})`);
        createdUsers.set(userData.email, result.user.id);
      } else {
        console.log(`⚠️  User may already exist: ${userData.email}`);
        // Try to get existing user
        const { data: existingUser } = await supabase
          .from('users')
          .select('id')
          .eq('email', userData.email)
          .single();
        
        if (existingUser) {
          createdUsers.set(userData.email, existingUser.id);
        }
      }
    } catch (error) {
      console.log(`⚠️  Error creating user ${userData.email}:`, error);
    }
  }
  
  return createdUsers;
}

// Function to create sample experts
async function createSampleExperts(userMap: Map<string, string>) {
  console.log('Creating sample expert profiles...');
  const createdExperts = [];
  
  for (const expertData of sampleExperts) {
    try {
      const userId = userMap.get(expertData.email);
      if (!userId) {
        console.log(`⚠️  User not found for expert: ${expertData.email}`);
        continue;
      }

      const result = await createExpertProfile({
        user_id: userId,
        ...expertData
      });

      if (result.success && result.expert) {
        console.log(`✅ Created expert profile: ${expertData.name}`);
        createdExperts.push(result.expert);
      } else {
        console.log(`⚠️  Expert profile creation failed: ${expertData.name} - ${result.error}`);
      }
    } catch (error) {
      console.log(`⚠️  Error creating expert ${expertData.name}:`, error);
    }
  }
  
  return createdExperts;
}

// Function to create sample bookings
async function createSampleBookings(userMap: Map<string, string>, experts: any[]) {
  console.log('Creating sample bookings...');
  
  const clientUserId = userMap.get('john.doe@company.com');
  const client2UserId = userMap.get('jane.smith@corp.com');
  
  if (!clientUserId || !client2UserId || experts.length < 2) {
    console.log('⚠️  Insufficient data to create sample bookings');
    return;
  }

  // Create booking for AI workshop with Dr. Sarah Chen
  const aiExpert = experts.find(e => e.name === 'Dr. Sarah Chen');
  const mentalHealthExpert = experts.find(e => e.name === 'Prof. James Wilson');
  
  if (aiExpert) {
    try {
      const { error } = await supabase
        .from('bookings')
        .insert([{
          client_id: clientUserId,
          expert_id: aiExpert.id,
          client_name: 'John Doe',
          client_email: 'john.doe@company.com',
          client_phone: '+1-555-123-4567',
          organization: 'Tech Innovations Inc.',
          event_type: 'Workshop',
          event_date: '2024-03-15',
          duration_hours: 4,
          audience_size: 50,
          budget_range: '₹400,000 - ₹600,000',
          message: 'We would like to book a workshop on AI implementation for our development team.',
          status: 'pending'
        }]);
      
      if (!error) {
        console.log('✅ Created sample booking for AI workshop');
      }
    } catch (error) {
      console.log('⚠️  Error creating AI workshop booking:', error);
    }
  }

  if (mentalHealthExpert) {
    try {
      const { error } = await supabase
        .from('bookings')
        .insert([{
          client_id: client2UserId,
          expert_id: mentalHealthExpert.id,
          client_name: 'Jane Smith',
          client_email: 'jane.smith@corp.com',
          client_phone: '+1-555-987-6543',
          organization: 'Global Enterprises',
          event_type: 'Keynote',
          event_date: '2024-04-20',
          duration_hours: 1,
          audience_size: 200,
          budget_range: '₹800,000+',
          message: 'Looking for a keynote speaker on mental health and workplace wellness.',
          status: 'confirmed'
        }]);
      
      if (!error) {
        console.log('✅ Created sample booking for mental health keynote');
      }
    } catch (error) {
      console.log('⚠️  Error creating mental health booking:', error);
    }
  }
}

// Main initialization function
export async function initializeMockData() {
  try {
    console.log('🚀 Starting comprehensive mock data initialization...');
    
    // Step 1: Check database connection
    console.log('1. Checking database connection...');
    const connectionResult = await initializeDatabase();
    if (!connectionResult.success) {
      throw new Error(`Database connection failed: ${connectionResult.error}`);
    }
    console.log('✅ Database connection successful!');

    // Step 2: Check if database is already populated
    console.log('2. Checking if database is already populated...');
    const isPopulated = await isDatabasePopulated();
    if (isPopulated) {
      console.log('⚠️  Database already contains sufficient data. Skipping sample data creation.');
      console.log('✅ Mock data initialization completed!');
      return { success: true, message: 'Database already initialized with sufficient data' };
    }

    // Step 3: Create sample users
    console.log('3. Creating sample users...');
    const userMap = await createSampleUsers();

    // Step 4: Wait a moment for user creation to complete
    console.log('4. Waiting for user creation to complete...');
    await new Promise(resolve => setTimeout(resolve, 3000));

    // Step 5: Create sample experts
    console.log('5. Creating sample expert profiles...');
    const createdExperts = await createSampleExperts(userMap);

    // Step 6: Wait for expert creation to complete
    console.log('6. Waiting for expert creation to complete...');
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Step 7: Create sample bookings
    console.log('7. Creating sample bookings...');
    await createSampleBookings(userMap, createdExperts);

    // Step 8: Track initialization event
    console.log('8. Tracking initialization event...');
    await trackEvent('comprehensive_mock_data_initialized', {
      timestamp: new Date().toISOString(),
      expertsCreated: createdExperts.length,
      usersCreated: userMap.size
    });

    console.log('🎉 Comprehensive mock data initialization completed successfully!');
    console.log('');
    console.log('Sample accounts created:');
    console.log('- Admin: admin@stagecraft.com / admin123');
    console.log('- AI Expert: sarah.chen@airesearch.com / expert123');
    console.log('- Dance Expert: maria.rodriguez@dance.com / expert123');
    console.log('- Psychology Expert: james.wilson@harvard.edu / expert123');
    console.log('- Business Expert: priya.sharma@startup.com / expert123');
    console.log('- Health Expert: michael.thompson@hospital.com / expert123');
    console.log('- Science Expert: elena.kowalski@observatory.edu / expert123');
    console.log('- Education Expert: david.kim@university.edu / expert123');
    console.log('- Arts Expert: sophie.martin@gallery.com / expert123');
    console.log('- Client: john.doe@company.com / client123');
    console.log('- Client: jane.smith@corp.com / client123');
    console.log('');
    console.log('You can now:');
    console.log('1. Browse experts by field in the directory');
    console.log('2. Search for experts by name, location, or expertise');
    console.log('3. View detailed expert profiles');
    console.log('4. Login as admin to manage the platform');
    console.log('5. Create bookings and test the full flow');
    console.log('6. Filter experts by availability and fees');

    return { 
      success: true, 
      message: `Mock data initialized successfully with ${createdExperts.length} experts and ${userMap.size} users`,
      data: {
        experts: createdExperts.length,
        users: userMap.size
      }
    };

  } catch (error) {
    console.error('❌ Mock data initialization failed:', error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    };
  }
}

// Run the initialization if this script is executed directly
if (typeof window !== 'undefined') {
  // Browser environment - expose function to window for manual execution
  (window as any).initializeMockData = initializeMockData;
  console.log('Mock data initialization script loaded. Run initializeMockData() to populate the database.');
}
