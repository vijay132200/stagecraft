import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    "Missing Supabase environment variables. Please check your .env file.",
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
});

// Database types for TypeScript support
export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          name: string;
          phone?: string;
          role: "admin" | "expert" | "client";
          status: "active" | "pending" | "suspended" | "rejected";
          profile_picture?: string;
          created_at: string;
          updated_at: string;
          last_login?: string;
          email_verified: boolean;
        };
        Insert: {
          id?: string;
          email: string;
          name: string;
          phone?: string;
          role: "admin" | "expert" | "client";
          status?: "active" | "pending" | "suspended" | "rejected";
          profile_picture?: string;
          created_at?: string;
          updated_at?: string;
          last_login?: string;
          email_verified?: boolean;
        };
        Update: {
          id?: string;
          email?: string;
          name?: string;
          phone?: string;
          role?: "admin" | "expert" | "client";
          status?: "active" | "pending" | "suspended" | "rejected";
          profile_picture?: string;
          created_at?: string;
          updated_at?: string;
          last_login?: string;
          email_verified?: boolean;
        };
      };
      experts: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          email: string;
          phone: string;
          location: string;
          bio: string;
          field_of_expertise: string;
          experience_years: number;
          fees_min: number;
          fees_max: number;
          topics: string[];
          languages: string[];
          social_links: any;
          avatar?: string;
          status: "pending" | "approved" | "rejected" | "suspended";
          rating: number;
          total_bookings: number;
          availability: "available" | "busy" | "away";
          created_at: string;
          updated_at: string;
          approved_at?: string;
          approved_by?: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          email: string;
          phone: string;
          location: string;
          bio: string;
          field_of_expertise: string;
          experience_years: number;
          fees_min: number;
          fees_max: number;
          topics: string[];
          languages: string[];
          social_links?: any;
          avatar?: string;
          status?: "pending" | "approved" | "rejected" | "suspended";
          rating?: number;
          total_bookings?: number;
          availability?: "available" | "busy" | "away";
          created_at?: string;
          updated_at?: string;
          approved_at?: string;
          approved_by?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          email?: string;
          phone?: string;
          location?: string;
          bio?: string;
          field_of_expertise?: string;
          experience_years?: number;
          fees_min?: number;
          fees_max?: number;
          topics?: string[];
          languages?: string[];
          social_links?: any;
          avatar?: string;
          status?: "pending" | "approved" | "rejected" | "suspended";
          rating?: number;
          total_bookings?: number;
          availability?: "available" | "busy" | "away";
          created_at?: string;
          updated_at?: string;
          approved_at?: string;
          approved_by?: string;
        };
      };
      bookings: {
        Row: {
          id: string;
          client_id: string;
          expert_id: string;
          expert_name: string;
          client_name: string;
          client_email: string;
          client_phone: string;
          event_type: string;
          event_date: string;
          duration: number;
          location: string;
          is_virtual: boolean;
          description: string;
          requirements?: string;
          agreed_fee: number;
          currency: string;
          status:
            | "pending"
            | "confirmed"
            | "completed"
            | "cancelled"
            | "disputed";
          payment_status: "pending" | "paid" | "refunded" | "failed";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          client_id: string;
          expert_id: string;
          expert_name: string;
          client_name: string;
          client_email: string;
          client_phone: string;
          event_type: string;
          event_date: string;
          duration: number;
          location: string;
          is_virtual: boolean;
          description: string;
          requirements?: string;
          agreed_fee: number;
          currency?: string;
          status?:
            | "pending"
            | "confirmed"
            | "completed"
            | "cancelled"
            | "disputed";
          payment_status?: "pending" | "paid" | "refunded" | "failed";
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          client_id?: string;
          expert_id?: string;
          expert_name?: string;
          client_name?: string;
          client_email?: string;
          client_phone?: string;
          event_type?: string;
          event_date?: string;
          duration?: number;
          location?: string;
          is_virtual?: boolean;
          description?: string;
          requirements?: string;
          agreed_fee?: number;
          currency?: string;
          status?:
            | "pending"
            | "confirmed"
            | "completed"
            | "cancelled"
            | "disputed";
          payment_status?: "pending" | "paid" | "refunded" | "failed";
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
};
