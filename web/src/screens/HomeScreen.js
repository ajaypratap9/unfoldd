// Home Screen - Feed with Stories and Posts

window.loadHomeScreen = async () => {
  const screen = document.getElementById('home-screen');
  
  // Show loading
  screen.innerHTML = `
    <div class="home-header">
      <h1 class="home-logo">Unfold</h1>
      <div class="home-actions">
        <button class="btn-icon">
          <i class="far fa-heart"></i>
        </button>
        <button class="btn-icon">
          <i class="far fa-comment"></i>
        </button>
      </div>
    </div>
    <div class="container" style="padding-top: 20px; text-align: center;">
      <div class="loading-spinner"></div>
      <p style="margin-top: 16px; color: var(--color-dark-text-secondary);">Loading feed...</p>
    </div>
  `;

  try {
    // Load stories
    const { data: stories } = await window.dbAPI.getStories();
    
    // Load posts
    const { data: posts } = await window.dbAPI.getPosts(20);

    // Render screen
    let storiesHTML = '';
    if (stories && stories.length > 0) {
      storiesHTML = `
        <div class="stories-container">
          ${stories.map(story => window.createStoryCard(story)).join('')}
        </div>
      `;
    }

    let postsHTML = '';
    if (posts && posts.length > 0) {
      postsHTML = posts.map(post => window.createPostCard(post)).join('');
    } else {
      postsHTML = `
        <div class="container" style="text-align: center; padding: 60px 20px;">
          <i class="fas fa-image" style="font-size: 48px; color: var(--color-dark-text-secondary); margin-bottom: 16px;"></i>
          <p style="color: var(--color-dark-text-secondary);">No posts yet. Start following people to see their posts!</p>
        </div>
      `;
    }

    screen.innerHTML = `
      <div class="home-header">
        <h1 class="home-logo">Unfold</h1>
        <div class="home-actions">
          <button class="btn-icon">
            <i class="far fa-heart"></i>
          </button>
          <button class="btn-icon">
            <i class="far fa-comment"></i>
          </button>
        </div>
      </div>
      ${storiesHTML}
      <div class="home-feed">
        ${postsHTML}
      </div>
    `;
  } catch (error) {
    console.error('Error loading home screen:', error);
    screen.innerHTML = `
      <div class="home-header">
        <h1 class="home-logo">Unfold</h1>
      </div>
      <div class="container" style="text-align: center; padding: 60px 20px;">
        <i class="fas fa-exclamation-circle" style="font-size: 48px; color: var(--color-error); margin-bottom: 16px;"></i>
        <p style="color: var(--color-dark-text-secondary);">Failed to load feed. Please try again.</p>
        <button class="btn btn-primary" onclick="window.loadHomeScreen()" style="margin-top: 16px;">Retry</button>
      </div>
    `;
  }
};
