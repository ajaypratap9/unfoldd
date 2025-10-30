// Authentication State Management

window.authState = {
  user: null,
  profile: null,
  isAuthenticated: false,
  listeners: [],

  setUser: (user, profile) => {
    window.authState.user = user;
    window.authState.profile = profile;
    window.authState.isAuthenticated = !!user;
    window.authState.notifyListeners();
    
    // Save to localStorage
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('profile', JSON.stringify(profile));
    } else {
      localStorage.removeItem('user');
      localStorage.removeItem('profile');
    }
  },

  loadFromStorage: () => {
    try {
      const user = localStorage.getItem('user');
      const profile = localStorage.getItem('profile');
      if (user && profile) {
        window.authState.user = JSON.parse(user);
        window.authState.profile = JSON.parse(profile);
        window.authState.isAuthenticated = true;
      }
    } catch (error) {
      console.error('Error loading auth state:', error);
    }
  },

  subscribe: (callback) => {
    window.authState.listeners.push(callback);
    return () => {
      window.authState.listeners = window.authState.listeners.filter(cb => cb !== callback);
    };
  },

  notifyListeners: () => {
    window.authState.listeners.forEach(callback => callback(window.authState));
  },

  signOut: async () => {
    await window.authAPI.signOut();
    window.authState.setUser(null, null);
    window.router.navigate('login');
  },
};

// Initialize auth state
window.authState.loadFromStorage();
