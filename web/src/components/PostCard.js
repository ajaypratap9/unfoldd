// Post Card Component

window.createPostCard = (post) => {
  const user = post.users || {};
  const userInitial = user.name ? user.name[0].toUpperCase() : '?';

  return `
    <div class="post-card">
      <div class="post-header">
        <div class="post-user">
          <div class="post-avatar">
            ${user.avatar_url ? 
              `<img src="${user.avatar_url}" alt="${user.name}" />` :
              userInitial
            }
          </div>
          <div class="post-user-info">
            <h3>${user.name || 'Unknown'}</h3>
            <p>@${user.username || 'user'}</p>
          </div>
        </div>
        <button class="post-options">
          <i class="fas fa-ellipsis-v"></i>
        </button>
      </div>

      <img src="${post.media_url}" alt="Post" class="post-media" />

      <div class="post-actions">
        <button class="action-btn" onclick="window.handleLike('${post.id}')">
          <i class="far fa-heart"></i>
          <span>${post.like_count || 0}</span>
        </button>
        <button class="action-btn">
          <i class="far fa-comment"></i>
          <span>${post.comment_count || 0}</span>
        </button>
        <button class="action-btn">
          <i class="far fa-paper-plane"></i>
        </button>
      </div>

      ${post.caption ? `
        <div class="post-caption">
          <strong>${user.username || 'user'}</strong>
          ${post.caption}
        </div>
      ` : ''}

      <div class="post-time">
        ${window.formatTime(post.created_at)}
      </div>
    </div>
  `;
};

window.formatTime = (timestamp) => {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = Math.floor((now - date) / 1000);

  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return date.toLocaleDateString();
};

window.handleLike = async (postId) => {
  const user = window.authState.user;
  if (!user) {
    window.toast.error('Please login to like posts');
    return;
  }

  try {
    await window.dbAPI.likePost(postId, user.id);
    window.toast.success('Post liked! ❤️');
    // Reload feed
    window.loadHomeScreen();
  } catch (error) {
    console.error('Like error:', error);
    window.toast.error('Failed to like post');
  }
};
