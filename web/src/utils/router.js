// Router for navigation between screens

window.router = {
  currentScreen: null,

  navigate: (screenName) => {
    // Hide all screens
    document.querySelectorAll('.screen').forEach(screen => {
      screen.classList.remove('active');
    });

    // Update nav items
    document.querySelectorAll('.nav-item').forEach(item => {
      item.classList.remove('active');
      if (item.dataset.screen === screenName) {
        item.classList.add('active');
      }
    });

    // Show selected screen
    const screen = document.getElementById(`${screenName}-screen`);
    if (screen) {
      screen.classList.add('active');
      window.router.currentScreen = screenName;
    }

    // Load screen content if needed
    if (window[`load${screenName.charAt(0).toUpperCase() + screenName.slice(1)}Screen`]) {
      window[`load${screenName.charAt(0).toUpperCase() + screenName.slice(1)}Screen`]();
    }
  },

  showAuthScreen: () => {
    document.getElementById('loading-screen').style.display = 'none';
    document.getElementById('auth-container').style.display = 'block';
    document.getElementById('main-app').style.display = 'none';
    window.renderLoginScreen();
  },

  showMainApp: () => {
    document.getElementById('loading-screen').style.display = 'none';
    document.getElementById('auth-container').style.display = 'none';
    document.getElementById('main-app').style.display = 'flex';
    window.router.navigate('home');
  },
};

// Setup navigation listeners
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
      const screen = item.dataset.screen;
      window.router.navigate(screen);
    });
  });
});
