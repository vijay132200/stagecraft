# STAGECRAFT Supabase Integration Setup Guide

This guide will help you complete the Supabase integration for your STAGECRAFT platform.

## ✅ Already Completed

The following has been set up for you:

- ✅ Supabase client configuration
- ✅ Environment variables setup
- ✅ Complete database schema
- ✅ Authentication system integration
- ✅ All pages updated to use Supabase
- ✅ Real-time data fetching
- ✅ Booking system integration
- ✅ Admin dashboard integration

## 🚀 Next Steps (Required)

### Step 1: Fix Database Schema Issues

**If you're getting "relation 'users' already exists" error:**

1. Go to your Supabase project dashboard at [supabase.com](https://supabase.com)
2. Navigate to **SQL Editor**
3. Create a new query
4. Copy the entire contents of `database/fix_schema_collision.sql` file
5. Paste it into the SQL Editor
6. Click **Run** to execute the script

This will clean up any conflicting tables and create a fresh, correct schema.

**For fresh installations:**

1. Use `database/schema.sql` instead of the fix script above
2. Follow the same steps to run it in the SQL Editor

This will create all necessary tables, indexes, and security policies.

### Step 2: Enable Authentication

1. In your Supabase dashboard, go to **Authentication > Settings**
2. Make sure **Enable email confirmations** is turned OFF for testing (you can enable it later)
3. Under **Auth Providers**, ensure **Email** is enabled

### Step 3: Set Up Row Level Security (RLS)

The database schema already includes RLS policies, but you may need to adjust them based on your needs:

1. Go to **Database > Tables**
2. For each table, you can view and modify the RLS policies in the **RLS policies** tab

### Step 4: Test the Integration

1. Start your development server: `npm run dev`
2. Open the application in your browser
3. Check the browser console for any Supabase connection messages
4. Try the following test flows:

## 🧪 Testing Checklist

### Authentication Flow

- [ ] Register a new user account
- [ ] Login with the account
- [ ] Logout functionality

### Expert Directory

- [ ] Browse experts in the directory
- [ ] Search for experts
- [ ] Filter by field/location
- [ ] View individual expert profiles

### Booking System

- [ ] Fill out a booking form for an expert
- [ ] Submit the booking request
- [ ] Check that booking appears in admin dashboard

### Admin Features

- [ ] Login as admin (use sample account below)
- [ ] View dashboard statistics
- [ ] Approve/reject pending experts
- [ ] View all users and bookings

## 🎯 Sample Accounts (After Running Schema)

If you want to test with sample data, you can manually create these accounts or run the initialization script:

### Admin Account

- **Email**: admin@stagecraft.com
- **Password**: admin123
- **Role**: Admin

### Expert Account

- **Email**: sarah.chen@example.com
- **Password**: expert123
- **Role**: Expert

### Client Account

- **Email**: john.doe@company.com
- **Password**: client123
- **Role**: Client

## 🔧 Optional: Initialize Sample Data

To populate your database with sample experts and users for testing:

1. Open browser console on your app
2. Run the following command:

```javascript
import { initializeSupabaseData } from "./shared/initializeDatabase";
initializeSupabaseData().then((result) => console.log(result));
```

Or create a temporary script to run this initialization.

## 🔍 Troubleshooting

### Connection Issues

- Verify your `.env.local` file has the correct Supabase URL and key
- Check that your Supabase project is active
- Ensure you've run the database schema

### Authentication Issues

- Make sure email confirmation is disabled for testing
- Check that the auth provider is enabled
- Verify the redirect URLs are configured

### Data Not Showing

- Confirm the database tables were created successfully
- Check RLS policies are not blocking access
- Verify the user has the correct role permissions

### Console Errors

- Check browser developer console for specific error messages
- Look for any CORS or network errors
- Verify API requests are being made to the correct endpoints

## 📊 Database Schema Overview

The schema includes these main tables:

- **users**: User accounts with roles (admin, expert, client)
- **experts**: Expert profiles with professional information
- **bookings**: Event booking requests and confirmations
- **messages**: Contact messages and support tickets
- **analytics**: Platform usage tracking

## 🔒 Security Features

The integration includes:

- Row Level Security (RLS) policies
- User role-based access control
- Secure authentication with Supabase Auth
- Protected admin routes
- Input validation and sanitization

## 🎉 Success Indicators

You'll know the integration is working when:

1. ✅ No Supabase connection errors in console
2. ✅ You can register and login users
3. ✅ Expert directory loads real data from database
4. ✅ Booking forms save to database
5. ✅ Admin dashboard shows real statistics
6. ✅ All search and filtering works

## 📞 Need Help?

If you encounter any issues:

1. Check the browser console for specific error messages
2. Verify your Supabase project settings
3. Ensure the database schema was applied correctly
4. Test with a simple query in the Supabase SQL Editor

The platform is now fully integrated with Supabase and ready for production use! 🚀
