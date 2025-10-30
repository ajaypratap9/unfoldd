// Story Card Component

window.createStoryCard = (story) => {
  const user = story.users || {};
  const userInitial = user.name ? user.name[0].toUpperCase() : '?';

  return `
    <div class="story-card" onclick="window.viewStory('${story.id}')">
      <div class="story-avatar">
        <div class="story-avatar-inner">
          ${user.avatar_url ?
            `<img src="${user.avatar_url}" alt="${user.name}" />` :
            `<div style="font-size: 24px; font-weight: bold; color: white;">${userInitial}</div>`
          }
        </div>
      </div>
      <p class="story-username">${user.username || 'user'}</p>
    </div>
  `;
};

window.viewStory = (storyId) => {
  window.toast.info('Story viewer coming soon! 📱');
  // TODO: Implement story viewer modal
};
