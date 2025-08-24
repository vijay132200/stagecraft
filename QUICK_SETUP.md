# Quick Database Setup - STAGECRAFT

## 🚨 **URGENT**: Your app needs mock data to work properly

The website is loading endlessly because there are no experts in the database. Here are **3 ways** to fix this:

---

## Option 1: Manual Entry (FASTEST - 5 minutes)

**Go to your Supabase Dashboard → Table Editor**

### Step 1: Add Users

Click on **`users`** table and add these rows using "Insert" → "Insert row":

| id     | email                | name               | role   | status | phone           |
| ------ | -------------------- | ------------------ | ------ | ------ | --------------- |
| user-1 | sarah.chen@ai.com    | Dr. Sarah Chen     | expert | active | +1-415-555-0101 |
| user-2 | maria@dance.com      | Maria Rodriguez    | expert | active | +1-212-555-0102 |
| user-3 | james@harvard.edu    | Prof. James Wilson | expert | active | +1-617-555-0103 |
| admin  | admin@stagecraft.com | Admin User         | admin  | active | +1-555-000-0001 |

### Step 2: Add Experts

Click on **`experts`** table and add these rows:

| id  | user_id | name               | email             | field_of_expertise | experience_years | fees_min | fees_max | location          | availability | status   | bio                                                      |
| --- | ------- | ------------------ | ----------------- | ------------------ | ---------------- | -------- | -------- | ----------------- | ------------ | -------- | -------------------------------------------------------- |
| 1   | user-1  | Dr. Sarah Chen     | sarah.chen@ai.com | ai-tech            | 15               | 400000   | 1200000  | San Francisco, CA | available    | approved | Leading AI researcher with 15+ years in machine learning |
| 2   | user-2  | Maria Rodriguez    | maria@dance.com   | dance-arts         | 12               | 120000   | 650000   | New York, NY      | available    | approved | Professional contemporary dancer and choreographer       |
| 3   | user-3  | Prof. James Wilson | james@harvard.edu | mental-health      | 18               | 250000   | 980000   | Boston, MA        | available    | approved | Psychology professor at Harvard University               |

**For topics and languages columns:** Add as arrays like `["AI", "Machine Learning"]` and `["English", "Spanish"]`

---

## Option 2: SQL Editor (RECOMMENDED)

1. **Go to Supabase Dashboard → SQL Editor**
2. **Copy and paste the content from `mock-data.sql`**
3. **Click "Run"**
4. **Refresh your app**

---

## Option 3: Fix Authentication First

The sign up issue might be preventing data creation. Try these test accounts:

**Test Accounts (if data exists):**

- Admin: `admin@stagecraft.com` / `admin123`
- Expert: `sarah.chen@ai.com` / `expert123`
- Client: `john.doe@company.com` / `client123`

---

## ✅ Verification

After adding data:

1. **Refresh your website**
2. **Go to `/directory`** - should show experts
3. **Go to `/professional/1`** - should show Dr. Sarah Chen's profile
4. **Try searching for "AI"** - should return results

---

## 🔧 Troubleshooting

**Still seeing "Loading experts..."?**

- Check if your Supabase URL and keys are correct
- Verify the `experts` table exists
- Check browser console for errors
- Make sure `status` field is set to `approved`

**Sign up still failing?**

- Try refreshing the page completely
- Check if email confirmation is required in Supabase Auth settings
- Disable email confirmation for testing

---

## 🎯 Quick Test

1. Add just one expert manually (Dr. Sarah Chen with id=1)
2. Visit `/professional/1`
3. If it loads, add the rest of the data

**Need help?** The issue is that the app expects specific data structure and IDs. The manual entry (Option 1) is the most reliable way to get started quickly.
