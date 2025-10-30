-- ============================================
-- STORIES FEATURE - DATABASE MIGRATION
-- ============================================
-- Run this in Supabase SQL Editor to add stories functionality
-- Includes: stories, story_views, story_likes, story_replies tables
-- Auto-expiration after 24 hours

-- Create stories table
CREATE TABLE IF NOT EXISTS stories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  media_url TEXT NOT NULL,
  media_type TEXT NOT NULL CHECK (media_type IN ('image', 'video')),
  duration INTEGER DEFAULT 5,
  text_content TEXT,
  text_color TEXT DEFAULT '#FFFFFF',
  text_font TEXT DEFAULT 'default',
  text_position JSONB,
  text_animation TEXT,
  background_color TEXT,
  view_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '24 hours')
);

-- Create story_views table
CREATE TABLE IF NOT EXISTS story_views (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  story_id UUID NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
  viewer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  viewed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(story_id, viewer_id)
);

-- Create story_likes table
CREATE TABLE IF NOT EXISTS story_likes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  story_id UUID NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(story_id, user_id)
);

-- Create story_replies table
CREATE TABLE IF NOT EXISTS story_replies (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  story_id UUID NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_stories_user_id ON stories(user_id);
CREATE INDEX IF NOT EXISTS idx_stories_created_at ON stories(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_stories_expires_at ON stories(expires_at);
CREATE INDEX IF NOT EXISTS idx_story_views_story_id ON story_views(story_id);
CREATE INDEX IF NOT EXISTS idx_story_views_viewer_id ON story_views(viewer_id);
CREATE INDEX IF NOT EXISTS idx_story_likes_story_id ON story_likes(story_id);
CREATE INDEX IF NOT EXISTS idx_story_replies_story_id ON story_replies(story_id);

-- Function to update view count
CREATE OR REPLACE FUNCTION update_story_view_count()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE stories
  SET view_count = view_count + 1
  WHERE id = NEW.story_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update view count
DROP TRIGGER IF EXISTS story_view_count_trigger ON story_views;
CREATE TRIGGER story_view_count_trigger
AFTER INSERT ON story_views
FOR EACH ROW
EXECUTE FUNCTION update_story_view_count();

-- Function to delete expired stories
CREATE OR REPLACE FUNCTION delete_expired_stories()
RETURNS void AS $$
BEGIN
  DELETE FROM stories WHERE expires_at < NOW();
END;
$$ LANGUAGE plpgsql;

-- Enable RLS
ALTER TABLE stories ENABLE ROW LEVEL SECURITY;
ALTER TABLE story_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE story_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE story_replies ENABLE ROW LEVEL SECURITY;

-- RLS Policies for stories
DROP POLICY IF EXISTS "Users can view stories from users they follow or their own stories" ON stories;
CREATE POLICY "Users can view stories from users they follow or their own stories"
  ON stories FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM follows WHERE follower_id = auth.uid() AND following_id = stories.user_id
    )
    OR user_id = auth.uid()
  );

DROP POLICY IF EXISTS "Users can create their own stories" ON stories;
CREATE POLICY "Users can create their own stories"
  ON stories FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own stories" ON stories;
CREATE POLICY "Users can delete their own stories"
  ON stories FOR DELETE
  USING (auth.uid() = user_id);

-- RLS Policies for story_views
DROP POLICY IF EXISTS "Anyone can view story views" ON story_views;
CREATE POLICY "Anyone can view story views"
  ON story_views FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Users can add views to stories" ON story_views;
CREATE POLICY "Users can add views to stories"
  ON story_views FOR INSERT
  WITH CHECK (auth.uid() = viewer_id);

-- RLS Policies for story_likes
DROP POLICY IF EXISTS "Anyone can view story likes" ON story_likes;
CREATE POLICY "Anyone can view story likes"
  ON story_likes FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Users can like stories" ON story_likes;
CREATE POLICY "Users can like stories"
  ON story_likes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can unlike stories" ON story_likes;
CREATE POLICY "Users can unlike stories"
  ON story_likes FOR DELETE
  USING (auth.uid() = user_id);

-- RLS Policies for story_replies
DROP POLICY IF EXISTS "Story owner can view replies to their stories" ON story_replies;
CREATE POLICY "Story owner can view replies to their stories"
  ON story_replies FOR SELECT
  USING (
    story_id IN (SELECT id FROM stories WHERE user_id = auth.uid())
    OR sender_id = auth.uid()
  );

DROP POLICY IF EXISTS "Users can reply to stories" ON story_replies;
CREATE POLICY "Users can reply to stories"
  ON story_replies FOR INSERT
  WITH CHECK (auth.uid() = sender_id);

-- Success message
DO $$
BEGIN
  RAISE NOTICE 'Stories feature migration completed successfully!';
END $$;
