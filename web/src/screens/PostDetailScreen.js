// ============================================
// POST DETAIL SCREEN
// ============================================
export function PostDetailScreen(postId) {
  return `
    <div class="screen post-detail-screen">
      <!-- Header -->
      <div class="screen-header">
        <button class="back-btn" onclick="router.back()">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M19 12H5M12 19l-7-7 7-7" stroke-width="2"/>
          </svg>
        </button>
        <h1 class="screen-title">Post</h1>
        <button class="header-icon" onclick="sharePost('${postId}')">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <circle cx="18" cy="5" r="3"/>
            <circle cx="6" cy="12" r="3"/>
            <circle cx="18" cy="19" r="3"/>
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
            <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
          </svg>
        </button>
      </div>

      <!-- Post Content -->
      <div id="postContent" class="post-detail-content">
        <div class="loading-spinner">Loading post...</div>
      </div>

      <!-- Comments Section -->
      <div class="comments-section">
        <h3 class="comments-title">Comments</h3>
        <div id="commentsList" class="comments-list">
          <div class="loading-spinner">Loading comments...</div>
        </div>
      </div>

      <!-- Add Comment -->
      <div class="add-comment-container">
        <img src="${getUserAvatar()}" alt="You" class="comment-avatar">
        <input type="text" 
               id="commentInput" 
               class="comment-input" 
               placeholder="Add a comment...">
        <button class="send-comment-btn" onclick="postComment('${postId}')">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <line x1="22" y1="2" x2="11" y2="13"/>
            <polygon points="22 2 15 22 11 13 2 9 22 2"/>
          </svg>
        </button>
      </div>
    </div>
  `;
}

async function loadPostDetail(postId) {
  try {
    // Load post
    const { data: post } = await supabase
      .from('posts')
      .select(`
        *,
        user:users(id, username, avatar_url, is_verified),
        likes:likes(count),
        comments:comments(count)
      `)
      .eq('id', postId)
      .single();

    if (!post) {
      document.getElementById('postContent').innerHTML = '<p class="error-text">Post not found</p>';
      return;
    }

    // Check if liked by current user
    const { data: userLike } = await supabase
      .from('likes')
      .select('id')
      .eq('post_id', postId)
      .eq('user_id', supabase.auth.user().id)
      .single();

    const isLiked = !!userLike;

    document.getElementById('postContent').innerHTML = `
      <div class="post-detail-card">
        <!-- Post Header -->
        <div class="post-header">
          <img src="${post.user.avatar_url || '/assets/default-avatar.png'}" 
               alt="${post.user.username}" 
               class="post-user-avatar"
               onclick="router.navigate('/profile/${post.user.id}')">
          <div class="post-user-info">
            <div class="post-username">
              <strong>${post.user.username}</strong>
              ${post.user.is_verified ? '<span class="verified-badge">✓</span>' : ''}
            </div>
            ${post.location ? `<span class="post-location">${post.location}</span>` : ''}
          </div>
          <button class="post-menu-btn" onclick="showPostMenu('${post.id}')">•••</button>
        </div>

        <!-- Post Media -->
        <div class="post-media">
          ${post.type === 'video' ? `
            <video src="${post.media_url}" controls class="post-video"></video>
          ` : `
            <img src="${post.media_url}" alt="Post" class="post-image">
          `}
        </div>

        <!-- Post Actions -->
        <div class="post-actions">
          <div class="post-actions-left">
            <button class="action-btn ${isLiked ? 'liked' : ''}" onclick="toggleLike('${post.id}', this)">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="${isLiked ? 'currentColor' : 'none'}" stroke="currentColor">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
              </svg>
            </button>
            <button class="action-btn" onclick="focusCommentInput()">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
              </svg>
            </button>
            <button class="action-btn" onclick="sharePost('${post.id}')">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <line x1="22" y1="2" x2="11" y2="13"/>
                <polygon points="22 2 15 22 11 13 2 9 22 2"/>
              </svg>
            </button>
          </div>
          <button class="action-btn" onclick="toggleSave('${post.id}', this)">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
            </svg>
          </button>
        </div>

        <!-- Post Stats -->
        <div class="post-stats">
          <strong>${post.like_count || 0} likes</strong>
        </div>

        <!-- Caption -->
        ${post.caption ? `
          <div class="post-caption">
            <strong>${post.user.username}</strong> ${post.caption}
          </div>
        ` : ''}

        <!-- Post Time -->
        <div class="post-time">${formatTimeAgo(post.created_at)}</div>
      </div>
    `;

    // Load comments
    loadComments(postId);

  } catch (error) {
    console.error('Load post error:', error);
    document.getElementById('postContent').innerHTML = '<p class="error-text">Failed to load post</p>';
  }
}

async function loadComments(postId) {
  try {
    const { data: comments } = await supabase
      .from('comments')
      .select(`
        *,
        user:users(id, username, avatar_url, is_verified)
      `)
      .eq('post_id', postId)
      .is('parent_id', null)
      .order('created_at', { ascending: false });

    const container = document.getElementById('commentsList');

    if (!comments || comments.length === 0) {
      container.innerHTML = '<p class="empty-comments">No comments yet. Be the first!</p>';
      return;
    }

    container.innerHTML = comments.map(comment => `
      <div class="comment-item">
        <img src="${comment.user.avatar_url || '/assets/default-avatar.png'}" 
             alt="${comment.user.username}" 
             class="comment-avatar"
             onclick="router.navigate('/profile/${comment.user.id}')">
        <div class="comment-content">
          <div class="comment-header">
            <strong>${comment.user.username}</strong>
            ${comment.user.is_verified ? '<span class="verified-badge">✓</span>' : ''}
            <span class="comment-time">${formatTimeAgo(comment.created_at)}</span>
          </div>
          <p class="comment-text">${comment.text}</p>
          <div class="comment-actions">
            <button onclick="likeComment('${comment.id}')">Like</button>
            <button onclick="replyToComment('${comment.id}', '${comment.user.username}')">Reply</button>
            ${comment.like_count > 0 ? `<span>${comment.like_count} likes</span>` : ''}
          </div>
        </div>
      </div>
    `).join('');

  } catch (error) {
    console.error('Load comments error:', error);
  }
}

async function postComment(postId) {
  const input = document.getElementById('commentInput');
  const text = input.value.trim();
  
  if (!text) return;

  try {
    const { data: comment, error } = await supabase
      .from('comments')
      .insert({
        post_id: postId,
        user_id: supabase.auth.user().id,
        text: text
      })
      .select(`
        *,
        user:users(id, username, avatar_url, is_verified)
      `)
      .single();

    if (error) throw error;

    // Clear input
    input.value = '';

    // Reload comments
    loadComments(postId);

    showToast('Comment posted!', 'success');

  } catch (error) {
    console.error('Post comment error:', error);
    showToast('Failed to post comment', 'error');
  }
}

function focusCommentInput() {
  document.getElementById('commentInput').focus();
}

// Initialize when screen loads
const postId = window.location.pathname.split('/').pop();
if (document.querySelector('.post-detail-screen') && postId) {
  loadPostDetail(postId);
}
