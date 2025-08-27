import { supabase } from "../client/supabaseClientNew.js";
import {
  initializeDatabase,
  createExpertProfile,
  signUpWithEmail,
  trackEvent,
} from "./supabaseIntegration";

// Sample data for testing
const sampleUsers = [
  {
    email: "admin@stagecraft.com",
    password: "admin123",
    name: "Platform Admin",
    role: "admin" as const,
  },
  {
    email: "sarah.chen@example.com",
    password: "expert123",
    name: "Dr. Sarah Chen",
    role: "expert" as const,
  },
  {
    email: "john.doe@company.com",
    password: "client123",
    name: "John Doe",
    role: "client" as const,
  },
];

const sampleExperts = [
  {
    name: "Dr. Sarah Chen",
    email: "sarah.chen@example.com",
    bio: "Leading AI researcher with over 15 years of experience in machine learning and artificial intelligence. Specializes in neural networks, deep learning, and AI ethics.",
    field_of_expertise: "technology",
    topics: [
      "Artificial Intelligence",
      "Machine Learning",
      "Neural Networks",
      "Deep Learning",
      "AI Ethics",
    ],
    experience_years: 15,
    fees_min: 50000,
    fees_max: 200000,
    location: "San Francisco, CA, USA",
    availability: "available" as const,
    languages: ["English", "Mandarin"],
    social_links: [
      { platform: "LinkedIn", url: "https://linkedin.com/in/sarahchen" },
      { platform: "Twitter", url: "https://twitter.com/sarahchen_ai" },
    ],
    status: "approved" as const,
  },
  {
    name: "Prof. Rahul Sharma",
    email: "rahul.sharma@university.edu",
    bio: "Professor of Computer Science with expertise in cybersecurity, blockchain technology, and distributed systems. Regular speaker at international conferences.",
    field_of_expertise: "technology",
    topics: [
      "Cybersecurity",
      "Blockchain",
      "Distributed Systems",
      "Cryptography",
      "Network Security",
    ],
    experience_years: 12,
    fees_min: 40000,
    fees_max: 150000,
    location: "Bangalore, Karnataka, India",
    availability: "available" as const,
    languages: ["English", "Hindi", "Kannada"],
    status: "approved" as const,
  },
  {
    name: "Maria Rodriguez",
    email: "maria.rodriguez@dance.com",
    bio: "Professional dancer and choreographer with international experience in contemporary dance, ballet, and traditional folk dances from Latin America.",
    field_of_expertise: "arts",
    topics: [
      "Contemporary Dance",
      "Ballet",
      "Latin Folk Dance",
      "Choreography",
      "Dance Therapy",
    ],
    experience_years: 10,
    fees_min: 15000,
    fees_max: 75000,
    location: "Mexico City, Mexico",
    availability: "available" as const,
    languages: ["Spanish", "English"],
    status: "approved" as const,
  },
  {
    name: "Dr. James Wilson",
    email: "james.wilson@health.org",
    bio: "Public health expert and motivational speaker focusing on wellness, mental health awareness, and community health initiatives. Former WHO consultant.",
    field_of_expertise: "health",
    topics: [
      "Public Health",
      "Mental Health",
      "Wellness Programs",
      "Community Health",
      "Health Policy",
    ],
    experience_years: 18,
    fees_min: 60000,
    fees_max: 250000,
    location: "London, UK",
    availability: "busy" as const,
    availability_start: "2024-06-01",
    availability_end: "2024-12-31",
    languages: ["English", "French"],
    status: "pending" as const,
  },
];

// Function to check if database is already populated
async function isDatabasePopulated(): Promise<boolean> {
  try {
    const { data: users } = await supabase
      .from("users")
      .select("count")
      .limit(1);

    const { data: experts } = await supabase
      .from("experts")
      .select("count")
      .limit(1);

    return (users && users.length > 0) || (experts && experts.length > 0);
  } catch (error) {
    return false;
  }
}

// Function to create sample users
async function createSampleUsers() {
  console.log("Creating sample users...");

  for (const userData of sampleUsers) {
    try {
      // First check if user already exists in database
      const { data: existingUser } = await supabase
        .from("users")
        .select("*")
        .eq("email", userData.email)
        .single();

      if (existingUser) {
        console.log(
          `✅ User already exists: ${userData.name} (${userData.email})`,
        );
        continue;
      }

      const result = await signUpWithEmail(userData.email, userData.password, {
        name: userData.name,
        role: userData.role,
      });

      if (result.success) {
        console.log(`✅ Created user: ${userData.name} (${userData.email})`);
      } else {
        console.log(
          `⚠️  User may already exist: ${userData.email} - ${result.error}`,
        );
      }
    } catch (error) {
      console.log(`⚠️  Error creating user ${userData.email}:`, error);
    }
  }
}

// Function to create sample experts
async function createSampleExperts() {
  console.log("Creating sample expert profiles...");

  for (const expertData of sampleExperts) {
    try {
      // First, get the user ID for this expert
      const { data: user } = await supabase
        .from("users")
        .select("id")
        .eq("email", expertData.email)
        .single();

      if (user) {
        const result = await createExpertProfile({
          user_id: user.id,
          ...expertData,
        });

        if (result.success) {
          console.log(`✅ Created expert profile: ${expertData.name}`);
        } else {
          console.log(
            `���️  Expert profile may already exist: ${expertData.name} - ${result.error}`,
          );
        }
      } else {
        console.log(`⚠️  User not found for expert: ${expertData.email}`);
      }
    } catch (error) {
      console.log(`⚠️  Error creating expert ${expertData.name}:`, error);
    }
  }
}

// Main initialization function
export async function initializeSupabaseData() {
  try {
    console.log("🚀 Starting Supabase database initialization...");

    // Step 1: Check database connection
    console.log("1. Checking database connection...");
    const connectionResult = await initializeDatabase();
    if (!connectionResult.success) {
      throw new Error(`Database connection failed: ${connectionResult.error}`);
    }
    console.log("✅ Database connection successful!");

    // Step 2: Check if database is already populated
    console.log("2. Checking if database is already populated...");
    const isPopulated = await isDatabasePopulated();
    if (isPopulated) {
      console.log(
        "⚠️  Database already contains data. Skipping sample data creation.",
      );
      console.log("✅ Database initialization completed!");
      return { success: true, message: "Database already initialized" };
    }

    // Step 3: Create sample users
    console.log("3. Creating sample users...");
    await createSampleUsers();

    // Step 4: Wait a moment for user creation to complete
    console.log("4. Waiting for user creation to complete...");
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // Step 5: Create sample experts
    console.log("5. Creating sample expert profiles...");
    await createSampleExperts();

    // Step 6: Track initialization event
    console.log("6. Tracking initialization event...");
    await trackEvent("database_initialized", {
      timestamp: new Date().toISOString(),
      sampleDataCreated: true,
    });

    console.log("🎉 Database initialization completed successfully!");
    console.log("");
    console.log("Sample accounts created:");
    console.log("- Admin: admin@stagecraft.com / admin123");
    console.log("- Expert: sarah.chen@example.com / expert123");
    console.log("- Client: john.doe@company.com / client123");
    console.log("");
    console.log("You can now:");
    console.log("1. Browse experts in the directory");
    console.log("2. View individual expert profiles");
    console.log("3. Login as admin to manage the platform");
    console.log("4. Create bookings and test the full flow");

    return {
      success: true,
      message: "Database initialized successfully with sample data",
    };
  } catch (error) {
    console.error("❌ Database initialization failed:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

// Export for use in development
export { sampleUsers, sampleExperts };
