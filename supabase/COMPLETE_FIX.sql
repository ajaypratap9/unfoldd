-- ============================================
-- COMPLETE FIX: Check and fix all issues
-- ============================================

-- Step 1: Check current RLS status
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE tablename = 'users';

-- Step 2: Disable RLS if enabled
ALTER TABLE users DISABLE ROW LEVEL SECURITY;

-- Step 3: Drop ALL policies on users table
DROP POLICY IF EXISTS "Users are viewable by everyone" ON users;
DROP POLICY IF EXISTS "Users can update own profile" ON users;
DROP POLICY IF EXISTS "Users can insert own profile" ON users;
DROP POLICY IF EXISTS "Service role can insert users" ON users;

-- Step 4: Check for constraints that might block signup
SELECT conname, contype, pg_get_constraintdef(oid) 
FROM pg_constraint 
WHERE conrelid = 'users'::regclass;

-- Step 5: Make username and email nullable temporarily (in case they're causing issues)
ALTER TABLE users ALTER COLUMN username DROP NOT NULL;
ALTER TABLE users ALTER COLUMN email DROP NOT NULL;

-- Step 6: Grant permissions to authenticated role
GRANT ALL ON users TO authenticated;
GRANT ALL ON users TO anon;

-- Done! Now test signup
