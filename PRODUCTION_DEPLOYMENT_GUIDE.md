# STAGECRAFT - Production Deployment Guide

## Overview
This guide provides step-by-step instructions to make the STAGECRAFT website production-ready with a free database setup.

## Prerequisites
- Node.js 18+ installed
- Git account
- GitHub account (for deployment)

## Step 1: Database Setup (Free Options)

### Option A: Supabase (Recommended)
1. **Create Supabase Account**
   - Go to [supabase.com](https://supabase.com)
   - Sign up with GitHub account (free tier: 2 projects, 500MB database)

2. **Create New Project**
   - Click "New Project"
   - Choose organization
   - Name: "stagecraft-db"
   - Database password: Generate strong password
   - Region: Choose closest to your users

3. **Database Schema Setup**
   ```sql
   -- Users table
   CREATE TABLE users (
     id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
     email VARCHAR(255) UNIQUE NOT NULL,
     name VARCHAR(255) NOT NULL,
     phone VARCHAR(20),
     role VARCHAR(20) DEFAULT 'client' CHECK (role IN ('admin', 'expert', 'client')),
     status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'pending', 'suspended', 'rejected')),
     profile_picture TEXT,
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
     last_login TIMESTAMP WITH TIME ZONE,
     email_verified BOOLEAN DEFAULT FALSE
   );

   -- Experts table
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
     topics TEXT[], -- Array of strings
     languages TEXT[], -- Array of strings
     social_links JSONB DEFAULT '[]',
     avatar TEXT,
     status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'suspended')),
     rating DECIMAL(2,1) DEFAULT 0,
     total_bookings INTEGER DEFAULT 0,
     availability VARCHAR(20) DEFAULT 'available' CHECK (availability IN ('available', 'busy', 'away')),
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
     updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
     approved_at TIMESTAMP WITH TIME ZONE,
     approved_by UUID REFERENCES users(id)
   );

   -- Bookings table
   CREATE TABLE bookings (
     id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
     client_id UUID REFERENCES users(id) ON DELETE CASCADE,
     expert_id UUID REFERENCES experts(id) ON DELETE CASCADE,
     expert_name VARCHAR(255) NOT NULL,
     client_name VARCHAR(255) NOT NULL,
     client_email VARCHAR(255) NOT NULL,
     client_phone VARCHAR(20) NOT NULL,
     event_type VARCHAR(100) NOT NULL,
     event_date TIMESTAMP WITH TIME ZONE NOT NULL,
     duration INTEGER NOT NULL, -- in hours
     location VARCHAR(255) NOT NULL,
     is_virtual BOOLEAN DEFAULT FALSE,
     description TEXT NOT NULL,
     requirements TEXT,
     agreed_fee INTEGER NOT NULL,
     currency VARCHAR(3) DEFAULT 'INR',
     status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled', 'disputed')),
     payment_status VARCHAR(20) DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'refunded', 'failed')),
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
     updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
   );

   -- Authentication passwords (separate for security)
   CREATE TABLE user_passwords (
     user_id UUID REFERENCES users(id) ON DELETE CASCADE PRIMARY KEY,
     password_hash VARCHAR(255) NOT NULL,
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
     updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
   );

   -- Enable Row Level Security
   ALTER TABLE users ENABLE ROW LEVEL SECURITY;
   ALTER TABLE experts ENABLE ROW LEVEL SECURITY;
   ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
   ALTER TABLE user_passwords ENABLE ROW LEVEL SECURITY;
   ```

4. **Get Database Credentials**
   - Go to Settings > Database
   - Copy Connection String
   - Copy API URL and anon key from Settings > API

### Option B: PlanetScale (Alternative)
1. Visit [planetscale.com](https://planetscale.com)
2. Free tier: 1 database, 5GB storage, 1 billion row reads/month
3. Similar setup process with MySQL-compatible syntax

### Option C: Railway (Alternative)
1. Visit [railway.app](https://railway.app)
2. Free tier: $5 credit monthly, PostgreSQL database
3. Deploy from GitHub repository directly

## Step 2: Environment Configuration

1. **Create Environment File**
   ```bash
   # .env.production
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   VITE_APP_ENV=production
   ```

2. **Update Database Configuration**
   ```typescript
   // shared/database.ts
   import { createClient } from '@supabase/supabase-js'

   const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
   const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

   export const supabase = createClient(supabaseUrl, supabaseAnonKey)
   ```

## Step 3: Replace localStorage with Real Database

1. **Install Supabase Client**
   ```bash
   npm install @supabase/supabase-js
   ```

2. **Update Database Functions**
   Replace functions in `shared/completeDatabase.ts`:
   ```typescript
   // Example for creating user
   export async function createUser(userData: CreateUserData) {
     const { data, error } = await supabase
       .from('users')
       .insert([userData])
       .select()
     
     if (error) throw error
     return data[0]
   }

   // Example for getting all users
   export async function getAllUsers() {
     const { data, error } = await supabase
       .from('users')
       .select('*')
     
     if (error) throw error
     return data || []
   }
   ```

## Step 4: Build Optimization

1. **Update Build Configuration**
   ```json
   // package.json
   {
     "scripts": {
       "build:prod": "vite build --mode production",
       "preview": "vite preview"
     }
   }
   ```

2. **Optimize Bundle Size**
   ```typescript
   // vite.config.ts
   export default defineConfig({
     build: {
       rollupOptions: {
         output: {
           manualChunks: {
             vendor: ['react', 'react-dom'],
             ui: ['@radix-ui/react-dropdown-menu', '@radix-ui/react-dialog']
           }
         }
       }
     }
   })
   ```

## Step 5: Deployment Options

### Option A: Netlify (Recommended for Frontend)
1. **Connect Repository**
   - Go to [netlify.com](https://netlify.com)
   - Sign up with GitHub
   - Click "New site from Git"
   - Choose your repository

2. **Build Settings**
   - Build command: `npm run build:prod`
   - Publish directory: `dist`
   - Environment variables: Add your Supabase credentials

3. **Custom Domain** (Optional)
   - Go to Domain settings
   - Add custom domain
   - Configure DNS records

### Option B: Vercel
1. Visit [vercel.com](https://vercel.com)
2. Import repository
3. Configure build settings
4. Add environment variables

### Option C: Railway
1. Deploy directly from GitHub
2. Automatic builds on push
3. Custom domain included

## Step 6: Production Checklist

### Security
- [ ] Remove console.logs from production code
- [ ] Implement proper authentication with JWT
- [ ] Add input validation and sanitization
- [ ] Enable HTTPS (automatic with Netlify/Vercel)
- [ ] Implement rate limiting
- [ ] Add CORS configuration

### Performance
- [ ] Enable gzip compression
- [ ] Optimize images (convert to WebP)
- [ ] Implement lazy loading
- [ ] Add service worker for caching
- [ ] Minify CSS and JavaScript

### SEO & Analytics
- [ ] Add meta tags for SEO
- [ ] Implement Google Analytics
- [ ] Add sitemap.xml
- [ ] Add robots.txt
- [ ] Implement Open Graph tags

### Monitoring
- [ ] Set up error tracking (Sentry)
- [ ] Configure uptime monitoring
- [ ] Add performance monitoring
- [ ] Set up database backups

## Step 7: Domain & SSL

1. **Purchase Domain** (Optional)
   - Namecheap, GoDaddy, or Google Domains
   - Cost: $10-15/year

2. **Configure DNS**
   - Point domain to Netlify/Vercel
   - SSL certificate (automatic)

## Step 8: Ongoing Maintenance

### Backups
- Supabase automatic backups (free tier: 7 days)
- Export data weekly for additional safety

### Updates
- Keep dependencies updated
- Monitor security vulnerabilities
- Regular database maintenance

### Scaling
- Monitor usage metrics
- Upgrade plans when needed
- Consider CDN for global performance

## Cost Breakdown (Free Tier)

| Service | Free Tier Limits | Cost When Exceeded |
|---------|------------------|-------------------|
| Supabase | 500MB DB, 2 projects | $25/month for Pro |
| Netlify | 100GB bandwidth, 300 build minutes | $19/month for Pro |
| Domain | N/A | $10-15/year |

**Total Monthly Cost: $0 for small scale, ~$45/month for professional scale**

## Troubleshooting

### Common Issues
1. **Build Failures**
   - Check environment variables
   - Verify dependencies in package.json
   - Check build logs

2. **Database Connection Issues**
   - Verify Supabase credentials
   - Check API keys and permissions
   - Test connection locally first

3. **Performance Issues**
   - Enable compression
   - Optimize images
   - Use CDN for static assets

## Support Resources

- Supabase Documentation: [docs.supabase.com](https://docs.supabase.com)
- Netlify Documentation: [docs.netlify.com](https://docs.netlify.com)
- Vite Documentation: [vitejs.dev](https://vitejs.dev)

---

**Estimated Setup Time: 2-4 hours**
**Technical Difficulty: Intermediate**
**Free Tier Suitable For: Up to 1000 users, 100 experts**
