-- Migration to add direct messaging support to messages table
-- This allows messages without a chat_id for direct user-to-user messaging

-- Add receiver_id column to messages table
ALTER TABLE messages 
ADD COLUMN IF NOT EXISTS receiver_id UUID REFERENCES users(id) ON DELETE CASCADE;

-- Make chat_id nullable for direct messages
ALTER TABLE messages 
ALTER COLUMN chat_id DROP NOT NULL;

-- Create index for receiver_id
CREATE INDEX IF NOT EXISTS idx_messages_receiver_id ON messages(receiver_id);

-- Create index for sender-receiver pairs
CREATE INDEX IF NOT EXISTS idx_messages_sender_receiver ON messages(sender_id, receiver_id);

-- Update RLS policies for direct messages
DROP POLICY IF EXISTS "Users can view messages in their chats" ON messages;
DROP POLICY IF EXISTS "Users can insert messages in their chats" ON messages;

-- New policy for viewing messages (includes direct messages)
CREATE POLICY "Users can view their messages" 
  ON messages FOR SELECT 
  USING (
    auth.uid() = sender_id OR 
    auth.uid() = receiver_id OR
    EXISTS (
      SELECT 1 FROM chats 
      WHERE chats.id = messages.chat_id 
      AND auth.uid() = ANY(chats.participants)
    )
  );

-- New policy for inserting messages (includes direct messages)
CREATE POLICY "Users can send messages" 
  ON messages FOR INSERT 
  WITH CHECK (
    auth.uid() = sender_id AND (
      receiver_id IS NOT NULL OR
      EXISTS (
        SELECT 1 FROM chats 
        WHERE chats.id = chat_id 
        AND auth.uid() = ANY(chats.participants)
      )
    )
  );

-- Policy for updating messages (mark as read)
CREATE POLICY "Users can update their received messages" 
  ON messages FOR UPDATE 
  USING (
    auth.uid() = receiver_id OR
    EXISTS (
      SELECT 1 FROM chats 
      WHERE chats.id = messages.chat_id 
      AND auth.uid() = ANY(chats.participants)
    )
  );

COMMENT ON COLUMN messages.receiver_id IS 'For direct messages between two users. If null, message is in a group chat.';
COMMENT ON COLUMN messages.chat_id IS 'For group chat messages. If null, message is a direct message.';
