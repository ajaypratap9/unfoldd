// Main App Initialization

document.addEventListener('DOMContentLoaded', async () => {
  console.log('🚀 Unfold Web App Starting...');

  // Check authentication state
  const { session, error } = await window.authAPI.getSession();
  
  if (session && session.user) {
    console.log('✅ User authenticated:', session.user.email);
    
    // Load user profile
    const { data: profile } = await window.dbAPI.getUserProfile(session.user.id);
    window.authState.setUser(session.user, profile);
    
    // Show main app
    window.router.showMainApp();
  } else {
    console.log('❌ No session found, showing login');
    // Show auth screen
    window.router.showAuthScreen();
  }

  // Listen to auth state changes
  window.authAPI.onAuthStateChange((event, session) => {
    console.log('Auth state changed:', event, session);
    
    if (event === 'SIGNED_IN' && session) {
      window.dbAPI.getUserProfile(session.user.id).then(({ data }) => {
        window.authState.setUser(session.user, data);
        window.router.showMainApp();
      });
    } else if (event === 'SIGNED_OUT') {
      window.authState.setUser(null, null);
      window.router.showAuthScreen();
    }
  });
});

console.log('✅ App initialized');
