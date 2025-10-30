-- Add columns to posts table for archive functionality
ALTER TABLE posts 
ADD COLUMN IF NOT EXISTS is_archived BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS archived_at TIMESTAMPTZ;

-- Create saved_posts table
CREATE TABLE IF NOT EXISTS saved_posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, post_id)
);

-- Create hidden_posts table
CREATE TABLE IF NOT EXISTS hidden_posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, post_id)
);

-- Add shared_post_id to stories table
ALTER TABLE stories 
ADD COLUMN IF NOT EXISTS shared_post_id UUID REFERENCES posts(id) ON DELETE CASCADE;

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_saved_posts_user_id ON saved_posts(user_id);
CREATE INDEX IF NOT EXISTS idx_saved_posts_post_id ON saved_posts(post_id);
CREATE INDEX IF NOT EXISTS idx_hidden_posts_user_id ON hidden_posts(user_id);
CREATE INDEX IF NOT EXISTS idx_hidden_posts_post_id ON hidden_posts(post_id);
CREATE INDEX IF NOT EXISTS idx_posts_archived ON posts(user_id, is_archived);
CREATE INDEX IF NOT EXISTS idx_stories_shared_post ON stories(shared_post_id);

-- Enable RLS on new tables
ALTER TABLE saved_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE hidden_posts ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist and recreate them
DROP POLICY IF EXISTS "Users can save posts" ON saved_posts;
DROP POLICY IF EXISTS "Users can view their saved posts" ON saved_posts;
DROP POLICY IF EXISTS "Users can unsave posts" ON saved_posts;
DROP POLICY IF EXISTS "Users can hide posts" ON hidden_posts;
DROP POLICY IF EXISTS "Users can view their hidden posts" ON hidden_posts;
DROP POLICY IF EXISTS "Users can unhide posts" ON hidden_posts;

-- RLS Policies for saved_posts
CREATE POLICY "Users can save posts" ON saved_posts
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their saved posts" ON saved_posts
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can unsave posts" ON saved_posts
  FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for hidden_posts
CREATE POLICY "Users can hide posts" ON hidden_posts
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their hidden posts" ON hidden_posts
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can unhide posts" ON hidden_posts
  FOR DELETE USING (auth.uid() = user_id);

-- Function to auto-delete archived posts after 30 days
CREATE OR REPLACE FUNCTION delete_old_archived_posts()
RETURNS void AS $$
BEGIN
  DELETE FROM posts
  WHERE is_archived = TRUE
  AND archived_at < NOW() - INTERVAL '30 days';
END;
$$ LANGUAGE plpgsql;

-- Create a scheduled job to run daily (requires pg_cron extension)
-- Note: This needs to be run manually in Supabase SQL Editor with admin privileges
-- SELECT cron.schedule('delete-old-archived-posts', '0 0 * * *', 'SELECT delete_old_archived_posts()');
