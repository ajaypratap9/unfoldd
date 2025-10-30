-- ============================================
-- URGENT FIX: Remove RLS from users table temporarily
-- ============================================
-- This will allow signup to work immediately
-- Run this in Supabase SQL Editor
-- ============================================

-- OPTION 1: Disable RLS completely (Quick fix)
ALTER TABLE users DISABLE ROW LEVEL SECURITY;

-- Done! Now signup will work without any issues.

-- ============================================
-- OPTION 2: Keep RLS but fix the policy (Better approach)
-- ============================================
-- Uncomment below if you want to keep RLS enabled:

/*
-- Drop existing policy
DROP POLICY IF EXISTS "Users can insert own profile" ON users;

-- Create new policy that allows signup
CREATE POLICY "Users can insert own profile" 
  ON users FOR INSERT 
  WITH CHECK (TRUE);
*/

-- ============================================
-- Verify the fix
-- ============================================
-- Run this to check if RLS is disabled:
-- SELECT relname, relrowsecurity FROM pg_class WHERE relname = 'users';
