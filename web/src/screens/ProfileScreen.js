// Profile Screen
window.loadProfileScreen = async () => {
  const screen = document.getElementById('profile-screen');
  const profile = window.authState.profile;
  const user = window.authState.user;
  
  if (!profile || !user) {
    screen.innerHTML = '<div class="container" style="padding-top: 60px; text-align: center;"><p style="color: var(--color-dark-text-secondary);">Please login to view profile</p></div>';
    return;
  }

  const initial = profile.name ? profile.name[0].toUpperCase() : '?';
  
  screen.innerHTML = `
    <div class="profile-header">
      <div class="profile-avatar-large">
        ${profile.avatar_url ? `<img src="${profile.avatar_url}" alt="${profile.name}" />` : initial}
      </div>
      <h2 class="profile-name">${profile.name}</h2>
      <p class="profile-username">@${profile.username}</p>
      
      <div class="profile-stats">
        <div class="stat">
          <div class="stat-value">${profile.post_count || 0}</div>
          <div class="stat-label">Posts</div>
        </div>
        <div class="stat">
          <div class="stat-value">${profile.follower_count || 0}</div>
          <div class="stat-label">Followers</div>
        </div>
        <div class="stat">
          <div class="stat-value">${profile.following_count || 0}</div>
          <div class="stat-label">Following</div>
        </div>
      </div>
      
      ${profile.bio ? `<p class="profile-bio">${profile.bio}</p>` : ''}
      
      <div class="profile-actions">
        <button class="btn btn-outline">Edit Profile</button>
        <button class="btn btn-outline" onclick="window.authState.signOut()">
          <i class="fas fa-sign-out-alt"></i> Logout
        </button>
      </div>
    </div>
    
    <div class="profile-grid" style="margin-top: 20px;">
      <div class="container" style="padding: 60px 20px; text-align: center; grid-column: 1 / -1;">
        <p style="color: var(--color-dark-text-secondary);">No posts yet</p>
      </div>
    </div>
  `;
};
