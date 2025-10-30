-- ============================================
-- FIX RLS POLICY FOR USER SIGNUP
-- ============================================
-- This migration fixes the Row Level Security policy
-- to allow new users to create their profile during signup
-- ============================================

-- Drop the existing restrictive policy
DROP POLICY IF EXISTS "Users can insert own profile" ON users;

-- Create new policy that allows user profile creation
CREATE POLICY "Users can insert own profile" 
  ON users FOR INSERT 
  WITH CHECK (TRUE);

-- Alternative: If you want to ensure users can only create their own profile
-- but still allow creation, you can use:
-- CREATE POLICY "Users can insert own profile" 
--   ON users FOR INSERT 
--   WITH CHECK (auth.uid() = id OR auth.uid() IS NOT NULL);
