-- Add metadata column to posts table for storing video editing data
ALTER TABLE posts ADD COLUMN IF NOT EXISTS metadata JSONB;

-- Add index for metadata queries
CREATE INDEX IF NOT EXISTS idx_posts_metadata ON posts USING GIN(metadata);

COMMENT ON COLUMN posts.metadata IS 'Stores video editing metadata like text overlays, filters, trim data, etc.';
