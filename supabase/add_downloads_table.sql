-- Create downloads table for tracking downloaded reels
CREATE TABLE IF NOT EXISTS downloads (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE NOT NULL,
  file_uri TEXT NOT NULL,
  downloaded_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Add indexes
CREATE INDEX IF NOT EXISTS idx_downloads_user_id ON downloads(user_id);
CREATE INDEX IF NOT EXISTS idx_downloads_post_id ON downloads(post_id);
CREATE INDEX IF NOT EXISTS idx_downloads_downloaded_at ON downloads(downloaded_at DESC);

-- Enable RLS
ALTER TABLE downloads ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view their own downloads"
  ON downloads FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own downloads"
  ON downloads FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own downloads"
  ON downloads FOR DELETE
  USING (auth.uid() = user_id);

-- Add comments
COMMENT ON TABLE downloads IS 'Stores downloaded reels for offline viewing';
COMMENT ON COLUMN downloads.file_uri IS 'Local file path on user device';
COMMENT ON COLUMN downloads.downloaded_at IS 'When the reel was downloaded';
