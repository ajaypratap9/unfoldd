// Login/Signup Screen

window.renderLoginScreen = () => {
  const container = document.getElementById('login-screen');
  let isLogin = true;

  const render = () => {
    container.innerHTML = `
      <div class="login-container">
        <h1 class="login-logo">Unfold</h1>
        
        <div class="login-form">
          <div class="login-tabs">
            <button class="tab-btn ${isLogin ? 'active' : ''}" id="login-tab">Login</button>
            <button class="tab-btn ${!isLogin ? 'active' : ''}" id="signup-tab">Sign Up</button>
          </div>

          <form id="auth-form">
            ${!isLogin ? `
              <div class="input-group">
                <label class="input-label">Name</label>
                <input type="text" class="input-field" id="name" placeholder="Enter your name" required />
              </div>
              <div class="input-group">
                <label class="input-label">Username</label>
                <input type="text" class="input-field" id="username" placeholder="Choose a username" required />
              </div>
            ` : ''}
            
            <div class="input-group">
              <label class="input-label">Email</label>
              <input type="email" class="input-field" id="email" placeholder="Enter your email" required />
            </div>
            
            <div class="input-group">
              <label class="input-label">Password</label>
              <input type="password" class="input-field" id="password" placeholder="Enter your password" required />
            </div>

            <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 16px;">
              ${isLogin ? 'Login' : 'Sign Up'}
            </button>
          </form>

          <div class="form-footer">
            ${isLogin ? 
              `Don't have an account? <a href="#" id="switch-to-signup">Sign up</a>` :
              `Already have an account? <a href="#" id="switch-to-login">Login</a>`
            }
          </div>
        </div>
      </div>
    `;

    // Event listeners
    document.getElementById('login-tab')?.addEventListener('click', () => {
      isLogin = true;
      render();
    });

    document.getElementById('signup-tab')?.addEventListener('click', () => {
      isLogin = false;
      render();
    });

    document.getElementById('switch-to-signup')?.addEventListener('click', (e) => {
      e.preventDefault();
      isLogin = false;
      render();
    });

    document.getElementById('switch-to-login')?.addEventListener('click', (e) => {
      e.preventDefault();
      isLogin = true;
      render();
    });

    document.getElementById('auth-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;
      
      if (isLogin) {
        await handleLogin(email, password);
      } else {
        const name = document.getElementById('name').value;
        const username = document.getElementById('username').value;
        await handleSignup(email, password, name, username);
      }
    });
  };

  const handleLogin = async (email, password) => {
    try {
      const { data, error } = await window.authAPI.signIn(email, password);
      
      if (error) throw error;
      
      if (data.user) {
        // Load user profile
        const { data: profile } = await window.dbAPI.getUserProfile(data.user.id);
        window.authState.setUser(data.user, profile);
        window.toast.success('Login successful! 🎉');
        window.router.showMainApp();
      }
    } catch (error) {
      window.toast.error(error.message || 'Login failed');
      console.error('Login error:', error);
    }
  };

  const handleSignup = async (email, password, name, username) => {
    try {
      const { data, error } = await window.authAPI.signUp(email, password, { name, username });
      
      if (error) throw error;
      
      if (data.user) {
        // Create user profile
        await window.dbAPI.createUserProfile({
          id: data.user.id,
          email,
          name,
          username,
          avatar_url: null,
          bio: '',
        });
        
        window.toast.success('Account created! Please login.');
        isLogin = true;
        render();
      }
    } catch (error) {
      window.toast.error(error.message || 'Signup failed');
      console.error('Signup error:', error);
    }
  };

  render();
};
