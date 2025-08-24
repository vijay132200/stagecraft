import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Enhanced mock client with better error handling
const createMockClient = () => ({
  auth: {
    signUp: () =>
      Promise.resolve({
        data: null,
        error: {
          message:
            "Supabase not configured. Please check environment variables.",
        },
      }),
    signInWithPassword: () =>
      Promise.resolve({
        data: null,
        error: {
          message:
            "Supabase not configured. Please check environment variables.",
        },
      }),
    signOut: () => Promise.resolve({ error: null }),
    getSession: () => Promise.resolve({ data: { session: null }, error: null }),
    getUser: () => Promise.resolve({ data: { user: null }, error: null }),
    onAuthStateChange: (callback) => {
      // Call callback once with signed out state
      setTimeout(() => {
        try {
          callback("SIGNED_OUT", null);
        } catch (error) {
          console.warn("Mock auth state change callback error:", error);
        }
      }, 100);
      return {
        data: {
          subscription: {
            unsubscribe: () => {
              console.log("Mock auth subscription unsubscribed");
            },
          },
        },
      };
    },
  },
  from: (table) => ({
    select: (columns = "*") => ({
      eq: (column, value) => ({
        single: () =>
          Promise.resolve({
            data: null,
            error: {
              message: `Supabase not configured. Cannot query ${table} table.`,
              code: "SUPABASE_NOT_CONFIGURED",
            },
          }),
        limit: () =>
          Promise.resolve({
            data: [],
            error: {
              message: `Supabase not configured. Cannot query ${table} table.`,
              code: "SUPABASE_NOT_CONFIGURED",
            },
          }),
      }),
      order: () =>
        Promise.resolve({
          data: [],
          error: {
            message: `Supabase not configured. Cannot query ${table} table.`,
            code: "SUPABASE_NOT_CONFIGURED",
          },
        }),
      limit: () =>
        Promise.resolve({
          data: [],
          error: {
            message: `Supabase not configured. Cannot query ${table} table.`,
            code: "SUPABASE_NOT_CONFIGURED",
          },
        }),
    }),
    insert: (values) => ({
      select: (columns = "*") => ({
        single: () =>
          Promise.resolve({
            data: null,
            error: {
              message: `Supabase not configured. Cannot insert into ${table} table.`,
              code: "SUPABASE_NOT_CONFIGURED",
            },
          }),
      }),
    }),
    update: (values) => ({
      eq: (column, value) => ({
        select: (columns = "*") => ({
          single: () =>
            Promise.resolve({
              data: null,
              error: {
                message: `Supabase not configured. Cannot update ${table} table.`,
                code: "SUPABASE_NOT_CONFIGURED",
              },
            }),
        }),
      }),
    }),
  }),
  channel: (name) => ({
    on: (event, schema, callback) => ({
      subscribe: () => {
        console.log(`Mock subscription to ${name} channel created`);
        return {
          unsubscribe: () => {
            console.log(`Mock subscription to ${name} channel unsubscribed`);
          },
        };
      },
    }),
  }),
});

let supabase;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    "⚠️  Missing Supabase environment variables. Using mock client.",
  );
  console.warn(
    "Please add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your environment.",
  );
  console.warn(
    "Some features will be limited until Supabase is properly configured.",
  );

  supabase = createMockClient();
} else {
  try {
    // Create Supabase client with enhanced configuration
    supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
        flowType: "pkce",
      },
      global: {
        headers: {
          "X-Client-Info": "stagecraft-web",
        },
      },
      realtime: {
        params: {
          eventsPerSecond: 10,
        },
      },
    });

    console.log("✅ Supabase client initialized successfully");
  } catch (error) {
    console.error("❌ Failed to initialize Supabase client:", error);
    console.warn("Falling back to mock client");
    supabase = createMockClient();
  }
}

// Add global error handler for unhandled fetch errors
if (typeof window !== "undefined") {
  const originalFetch = window.fetch;
  window.fetch = async function (...args) {
    try {
      const response = await originalFetch(...args);
      return response;
    } catch (error) {
      // Check if this is a Supabase request
      const url = args[0];
      if (typeof url === "string" && url.includes("supabase")) {
        console.warn("Supabase fetch failed:", error);
        // Return a mock failed response instead of throwing
        return new Response(
          JSON.stringify({
            error: {
              message: "Network error - please check your connection",
              code: "NETWORK_ERROR",
            },
          }),
          {
            status: 500,
            headers: { "Content-Type": "application/json" },
          },
        );
      }
      throw error; // Re-throw for non-Supabase requests
    }
  };
}

export { supabase };

// Export helper to check if Supabase is properly configured
export const isSupabaseConfigured = () => {
  return !!(supabaseUrl && supabaseAnonKey);
};

// Export function to test Supabase connectivity
export const testSupabaseConnection = async () => {
  if (!isSupabaseConfigured()) {
    return {
      success: false,
      error: "Supabase not configured",
      configured: false,
    };
  }

  try {
    const { error } = await supabase.auth.getSession();
    if (error && !error.message.includes("session")) {
      throw error;
    }

    return {
      success: true,
      configured: true,
      message: "Supabase connection successful",
    };
  } catch (error) {
    return {
      success: false,
      error: error.message || "Connection test failed",
      configured: true,
    };
  }
};
