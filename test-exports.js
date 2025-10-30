// Test file to verify story functions exist
import { database } from './src/services/supabase';

console.log('Testing database exports...');
console.log('createStory exists:', typeof database.createStory);
console.log('getFollowingStories exists:', typeof database.getFollowingStories);
console.log('getUserStories exists:', typeof database.getUserStories);
console.log('viewStory exists:', typeof database.viewStory);
console.log('likeStory exists:', typeof database.likeStory);
console.log('unlikeStory exists:', typeof database.unlikeStory);
console.log('replyToStory exists:', typeof database.replyToStory);
console.log('deleteStory exists:', typeof database.deleteStory);

console.log('\nAll database keys:', Object.keys(database));
