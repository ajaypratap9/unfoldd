# Setting Up Direct Messaging

## Step 1: Run the SQL Migration

You need to run the migration file to add direct messaging support to your Supabase database.

### Option A: Using Supabase Dashboard (Recommended)

1. Go to your Supabase Dashboard: https://app.supabase.com
2. Select your project
3. Go to **SQL Editor** (in the left sidebar)
4. Click **New Query**
5. Copy the entire contents of `supabase/add_direct_messaging.sql`
6. Paste it into the SQL editor
7. Click **Run** (or press Ctrl+Enter)

### Option B: Using Supabase CLI

If you have Supabase CLI installed:

```bash
# Make sure you're in the project directory
cd "c:\Users\dell\Desktop\unfold 3"

# Apply the migration
supabase db push supabase/add_direct_messaging.sql
```

## Step 2: Enable Realtime for Messages Table

1. In Supabase Dashboard, go to **Database** → **Replication**
2. Find the `messages` table
3. Toggle **Enable Realtime** to ON
4. Click **Save**

## Step 3: Verify the Changes

Run this query in SQL Editor to verify the columns were added:

```sql
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'messages';
```

You should see:
- `receiver_id` column (UUID, nullable)
- `chat_id` column (UUID, nullable)

## What Changed?

✅ Added `receiver_id` column to messages table for direct user-to-user messaging
✅ Made `chat_id` nullable (can be null for direct messages)
✅ Updated RLS policies to support both direct messages and group chat messages
✅ Created indexes for faster message queries
✅ Messages can now be sent without creating a chat first

## Testing the Messaging

After running the migration:

1. Log in with two different test accounts
2. Go to Chat screen
3. Start a conversation
4. Send a message
5. Check on the other account - you should see it appear in real-time!

## Troubleshooting

### "relation messages does not have column receiver_id"
- The migration didn't run. Go back to Step 1.

### Messages not appearing in real-time
- Check Step 2 - Realtime must be enabled for the messages table
- Check your internet connection
- Check Supabase logs in Dashboard → Logs → Realtime

### "permission denied for table messages"
- RLS policies weren't updated. Re-run the migration from Step 1.

## Notes

- Direct messages use `receiver_id` (no chat_id)
- Group chat messages use `chat_id` (no receiver_id)
- Both types coexist in the same messages table
- Real-time subscriptions work for both types
