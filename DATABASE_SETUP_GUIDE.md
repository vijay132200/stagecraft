# STAGECRAFT Database Setup & Production Deployment Guide

## Table of Contents
1. [Database Setup for User Registration](#database-setup)
2. [Connecting Registration Forms to Database](#connecting-forms)
3. [Production Deployment](#production-deployment)
4. [Testing Your Setup](#testing)

---

## 1. Database Setup for User Registration {#database-setup}

### Option A: Supabase (Recommended - FREE)

**Why Supabase?**
- ✅ Free tier: 500MB database, 50,000 monthly active users
- ✅ Real-time updates
- ✅ Built-in authentication
- ✅ Easy to use dashboard
- ✅ No credit card required

#### Step 1: Create Supabase Account
1. Go to [supabase.com](https://supabase.com)
2. Click "Start your project"
3. Sign up with GitHub (fastest option)
4. Create a new organization (use your name)

#### Step 2: Create Database Project
1. Click "New Project"
2. **Project Name**: `stagecraft-database`
3. **Database Password**: Generate a strong password (save this!)
4. **Region**: Choose closest to your location
5. Click "Create new project"
6. Wait 2-3 minutes for setup to complete

#### Step 3: Create Database Tables
1. Go to **SQL Editor** in the left sidebar
2. Copy and paste this SQL code:

```sql
-- Create users table for all registrations
CREATE TABLE users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  role VARCHAR(20) DEFAULT 'client' CHECK (role IN ('admin', 'expert', 'client')),
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'pending', 'suspended', 'rejected')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create experts table for expert applications
CREATE TABLE experts (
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
  topics TEXT[], -- Array of topics
  languages TEXT[], -- Array of languages
  avatar TEXT,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  rating DECIMAL(2,1) DEFAULT 0,
  availability VARCHAR(20) DEFAULT 'available',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create user passwords table (separate for security)
CREATE TABLE user_passwords (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create admin user (use your email)
INSERT INTO users (email, name, role, status) 
VALUES ('your-email@gmail.com', 'Admin User', 'admin', 'active');

-- Get user ID for password
INSERT INTO user_passwords (user_id, email, password) 
VALUES (
  (SELECT id FROM users WHERE email = 'your-email@gmail.com'), 
  'your-email@gmail.com', 
  'your-admin-password'
);
```

3. **Replace** `your-email@gmail.com` and `your-admin-password` with your actual email and desired password
4. Click **Run** to execute the SQL

#### Step 4: Get Database Connection Details
1. Go to **Settings** > **Database**
2. Copy these details:
   - **Host**: (something like `db.xxx.supabase.co`)
   - **Port**: `5432`
   - **Database name**: `postgres`
   - **Username**: `postgres`
   - **Password**: (the one you created)

3. Go to **Settings** > **API**
4. Copy these details:
   - **Project URL**: (like `https://xxx.supabase.co`)
   - **Anon public key**: (long string starting with `eyJ`)

---

### Option B: PlanetScale (Alternative FREE Option)

1. Go to [planetscale.com](https://planetscale.com)
2. Sign up with GitHub
3. Create new database: `stagecraft-db`
4. Use MySQL syntax for tables (similar structure)
5. Free tier: 5GB storage, 1 billion reads/month

---

## 2. Connecting Registration Forms to Database {#connecting-forms}

### Step 1: Install Database Client
```bash
npm install @supabase/supabase-js
```

### Step 2: Create Environment File
Create `.env` file in your project root:
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### Step 3: Create Database Connection File
Create `shared/supabaseClient.ts`:
```typescript
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
```

### Step 4: Update Registration Functions
Replace the localStorage functions in `shared/completeDatabase.ts`:

```typescript
import { supabase } from './supabaseClient'

// Create user registration
export async function createUser(userData: {
  email: string
  name: string
  phone?: string
  role: 'admin' | 'expert' | 'client'
}) {
  try {
    // Insert user
    const { data: user, error: userError } = await supabase
      .from('users')
      .insert([{
        email: userData.email,
        name: userData.name,
        phone: userData.phone,
        role: userData.role
      }])
      .select()
      .single()

    if (userError) throw userError

    console.log('✅ User created:', user)
    return { success: true, user }
  } catch (error) {
    console.error('❌ Error creating user:', error)
    return { success: false, error: error.message }
  }
}

// Create expert profile
export async function createExpertProfile(expertData: {
  userId: string
  name: string
  email: string
  phone: string
  location: string
  bio: string
  field_of_expertise: string
  experience_years: number
  fees_min: number
  fees_max: number
  topics: string[]
  languages: string[]
}) {
  try {
    const { data: expert, error } = await supabase
      .from('experts')
      .insert([expertData])
      .select()
      .single()

    if (error) throw error

    console.log('✅ Expert profile created:', expert)
    return { success: true, expert }
  } catch (error) {
    console.error('❌ Error creating expert:', error)
    return { success: false, error: error.message }
  }
}

// Store user password
export async function storeUserPassword(userId: string, email: string, password: string) {
  try {
    const { data, error } = await supabase
      .from('user_passwords')
      .insert([{
        user_id: userId,
        email: email,
        password: password
      }])

    if (error) throw error
    return { success: true }
  } catch (error) {
    console.error('❌ Error storing password:', error)
    return { success: false, error: error.message }
  }
}

// Get all users
export async function getAllUsers() {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error
    return data || []
  } catch (error) {
    console.error('❌ Error fetching users:', error)
    return []
  }
}

// Get all experts
export async function getAllExperts() {
  try {
    const { data, error } = await supabase
      .from('experts')
      .select('*')
      .eq('status', 'approved')
      .order('created_at', { ascending: false })

    if (error) throw error
    return data || []
  } catch (error) {
    console.error('❌ Error fetching experts:', error)
    return []
  }
}

// Get pending experts for admin approval
export async function getPendingExperts() {
  try {
    const { data, error } = await supabase
      .from('experts')
      .select('*')
      .eq('status', 'pending')
      .order('created_at', { ascending: false })

    if (error) throw error
    return data || []
  } catch (error) {
    console.error('❌ Error fetching pending experts:', error)
    return []
  }
}
```

### Step 5: Update Registration Forms
Update your registration form (in `client/pages/Submit.tsx` or wherever registration happens):

```typescript
// In your form submission handler
const handleSubmit = async (formData) => {
  try {
    // 1. Create user account
    const userResult = await createUser({
      email: formData.email,
      name: formData.name,
      phone: formData.phone,
      role: 'expert' // or 'client'
    })

    if (!userResult.success) {
      alert('Failed to create user: ' + userResult.error)
      return
    }

    // 2. Store password
    await storeUserPassword(
      userResult.user.id,
      formData.email,
      formData.password
    )

    // 3. If expert, create expert profile
    if (formData.role === 'expert') {
      const expertResult = await createExpertProfile({
        userId: userResult.user.id,
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        location: formData.location,
        bio: formData.bio,
        field_of_expertise: formData.field,
        experience_years: formData.experience,
        fees_min: formData.minFee,
        fees_max: formData.maxFee,
        topics: formData.topics,
        languages: formData.languages
      })

      if (expertResult.success) {
        alert('Expert application submitted successfully!')
      }
    }

  } catch (error) {
    console.error('Registration error:', error)
    alert('Registration failed. Please try again.')
  }
}
```

---

## 3. Production Deployment {#production-deployment}

### Step 1: Choose Hosting Platform

#### Option A: Netlify (Recommended - FREE)
**Free Tier**: 100GB bandwidth, 300 build minutes/month

1. **Connect Repository**
   - Go to [netlify.com](https://netlify.com)
   - Sign up with GitHub
   - Click "New site from Git"
   - Choose your GitHub repository
   - Deploy settings:
     - **Build command**: `npm run build`
     - **Publish directory**: `dist`

2. **Add Environment Variables**
   - Go to Site settings > Environment variables
   - Add:
     ```
     VITE_SUPABASE_URL = https://your-project.supabase.co
     VITE_SUPABASE_ANON_KEY = your-anon-key
     ```

3. **Custom Domain** (Optional)
   - Go to Domain settings
   - Add custom domain
   - Follow DNS configuration instructions

#### Option B: Vercel (Alternative FREE)
- Similar process to Netlify
- Automatic deployments from Git
- Free tier: 100GB bandwidth

#### Option C: Railway (Full-stack option)
- Deploy directly from GitHub
- Includes database hosting
- $5/month credit (free)

### Step 2: Build Production Version

1. **Update Build Script**
   ```json
   // package.json
   {
     "scripts": {
       "build:prod": "vite build --mode production"
     }
   }
   ```

2. **Test Production Build Locally**
   ```bash
   npm run build:prod
   npm run preview
   ```

### Step 3: Configure for Production

1. **Update Base URL** (if needed)
   ```typescript
   // vite.config.ts
   export default defineConfig({
     base: '/', // or '/your-app-name/' if deploying to subdirectory
   })
   ```

2. **Add Error Handling**
   ```typescript
   // Add to main App component
   window.addEventListener('unhandledrejection', (event) => {
     console.error('Unhandled promise rejection:', event.reason)
   })
   ```

---

## 4. Testing Your Setup {#testing}

### Test Database Connection
1. **Test Registration**
   - Go to your website
   - Try registering a new user
   - Check Supabase dashboard > Table editor > users
   - Verify the user appears in the database

2. **Test Expert Application**
   - Fill out the expert registration form
   - Check experts table in Supabase
   - Verify it appears in admin dashboard

3. **Test Admin Functions**
   - Login with your admin credentials
   - Go to admin dashboard
   - Verify you can see all users and experts
   - Test approve/reject expert applications

### Test Production Deployment
1. **Build and Deploy**
   ```bash
   npm run build:prod
   # Deploy to Netlify/Vercel
   ```

2. **Test Live Site**
   - Visit your production URL
   - Test all registration forms
   - Verify database updates work
   - Test on mobile devices

---

## 🚀 Quick Setup Checklist

- [ ] Create Supabase account and project
- [ ] Run SQL to create database tables
- [ ] Create admin user in database
- [ ] Install @supabase/supabase-js
- [ ] Create .env file with Supabase credentials
- [ ] Update registration functions to use Supabase
- [ ] Test registration forms locally
- [ ] Deploy to Netlify/Vercel
- [ ] Add environment variables to hosting platform
- [ ] Test production website
- [ ] Verify database updates work in production

---

## 💰 Cost Breakdown

### Free Tier (Perfect for starting)
- **Supabase**: FREE (500MB DB, 50K users)
- **Netlify**: FREE (100GB bandwidth)
- **Total**: $0/month

### Professional Scale
- **Supabase Pro**: $25/month (8GB DB, 100K users)
- **Netlify Pro**: $19/month (400GB bandwidth)
- **Custom Domain**: $10-15/year
- **Total**: ~$45/month + domain

---

## 🆘 Troubleshooting

### Database Connection Issues
```typescript
// Test connection
import { supabase } from './supabaseClient'

const testConnection = async () => {
  const { data, error } = await supabase
    .from('users')
    .select('count')
  
  if (error) {
    console.error('Database connection failed:', error)
  } else {
    console.log('Database connected successfully!')
  }
}
```

### Common Errors
1. **"Missing environment variables"**
   - Check .env file exists
   - Verify variable names are correct
   - Restart development server

2. **"Failed to create user"**
   - Check Supabase table structure
   - Verify RLS (Row Level Security) policies
   - Check database permissions

3. **"Build fails on deployment"**
   - Check environment variables in hosting platform
   - Verify all dependencies in package.json
   - Check build logs for specific errors

---

## 📞 Support

- **Supabase Docs**: [docs.supabase.com](https://docs.supabase.com)
- **Netlify Docs**: [docs.netlify.com](https://docs.netlify.com)
- **GitHub Issues**: Create issue in your repository

---

**🎉 Congratulations!** 
Once you complete this setup, your website will have:
- ✅ Real database for user registrations
- ✅ Admin dashboard with live data
- ✅ Production-ready deployment
- ✅ Scalable infrastructure
- ✅ Free hosting and database

**Estimated Setup Time**: 2-3 hours
**Technical Level**: Beginner to Intermediate
