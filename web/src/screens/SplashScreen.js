// ============================================
// SPLASH SCREEN
// ============================================
export function SplashScreen() {
  return `
    <div class="screen splash-screen">
      <div class="splash-content">
        <div class="splash-logo">
          <svg width="80" height="80" viewBox="0 0 80 80">
            <defs>
              <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" style="stop-color:#A855F7"/>
                <stop offset="100%" style="stop-color:#EC4899"/>
              </linearGradient>
            </defs>
            <rect width="80" height="80" rx="20" fill="url(#logoGradient)"/>
            <text x="40" y="55" text-anchor="middle" font-size="40" font-weight="bold" fill="white">U</text>
          </svg>
        </div>
        <h1 class="splash-title">Unfold</h1>
        <p class="splash-tagline">Share Your Story</p>
        <div class="splash-loader">
          <div class="loader-bar"></div>
        </div>
      </div>
    </div>
  `;
}

// Auto-navigate after 2 seconds
setTimeout(() => {
  const isAuthenticated = localStorage.getItem('supabase.auth.token');
  if (isAuthenticated) {
    window.router.navigate('/home');
  } else {
    window.router.navigate('/login');
  }
}, 2000);
