// ============================================
// NOTIFICATIONS SCREEN
// ============================================
export function NotificationsScreen() {
  return `
    <div class="screen notifications-screen">
      <!-- Header -->
      <div class="screen-header">
        <button class="back-btn" onclick="router.back()">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M19 12H5M12 19l-7-7 7-7" stroke-width="2"/>
          </svg>
        </button>
        <h1 class="screen-title">Notifications</h1>
        <button class="header-icon" onclick="markAllAsRead()">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M9 12l2 2 4-4" stroke-width="2"/>
          </svg>
        </button>
      </div>

      <!-- Tabs -->
      <div class="notification-tabs">
        <button class="tab-btn active" data-tab="all">All</button>
        <button class="tab-btn" data-tab="likes">Likes</button>
        <button class="tab-btn" data-tab="comments">Comments</button>
        <button class="tab-btn" data-tab="follows">Follows</button>
      </div>

      <!-- Notifications List -->
      <div class="notifications-list" id="notificationsList">
        <div class="loading-spinner">Loading...</div>
      </div>
    </div>
  `;
}

// Load notifications
async function loadNotifications() {
  const container = document.getElementById('notificationsList');
  
  try {
    const { data: notifications } = await supabase
      .from('notifications')
      .select(`
        *,
        user:users!notifications_from_user_id_fkey(id, username, avatar_url),
        post:posts(id, media_url)
      `)
      .eq('user_id', supabase.auth.user().id)
      .order('created_at', { ascending: false })
      .limit(50);

    if (!notifications || notifications.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
          </svg>
          <p>No notifications yet</p>
        </div>
      `;
      return;
    }

    container.innerHTML = notifications.map(notif => `
      <div class="notification-item ${notif.read ? '' : 'unread'}" 
           onclick="handleNotificationClick('${notif.id}', '${notif.type}', '${notif.post_id}', '${notif.from_user_id}')">
        <img src="${notif.user?.avatar_url || '/assets/default-avatar.png'}" 
             alt="${notif.user?.username}" 
             class="notif-avatar">
        <div class="notif-content">
          <p class="notif-text">
            <strong>${notif.user?.username}</strong> ${getNotificationText(notif.type)}
          </p>
          <span class="notif-time">${formatTimeAgo(notif.created_at)}</span>
        </div>
        ${notif.post ? `
          <img src="${notif.post.media_url}" alt="Post" class="notif-thumbnail">
        ` : `
          <button class="follow-btn-small">${notif.type === 'follow' ? 'Follow Back' : ''}</button>
        `}
      </div>
    `).join('');
    
  } catch (error) {
    console.error('Load notifications error:', error);
    container.innerHTML = '<p class="error-text">Failed to load notifications</p>';
  }
}

function getNotificationText(type) {
  const texts = {
    like: 'liked your post',
    comment: 'commented on your post',
    follow: 'started following you',
    mention: 'mentioned you in a comment'
  };
  return texts[type] || 'interacted with your content';
}

function handleNotificationClick(id, type, postId, userId) {
  // Mark as read
  supabase.from('notifications')
    .update({ read: true })
    .eq('id', id)
    .then(() => {
      // Navigate based on type
      if (type === 'follow') {
        router.navigate(`/profile/${userId}`);
      } else if (postId) {
        router.navigate(`/post/${postId}`);
      }
    });
}

// Initialize when screen loads
if (document.querySelector('.notifications-screen')) {
  loadNotifications();
}
