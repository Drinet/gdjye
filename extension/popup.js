document.addEventListener('DOMContentLoaded', async () => {
  const loading = document.getElementById('loading');
  const setupSection = document.getElementById('setupSection');
  const dashboardSection = document.getElementById('dashboardSection');
  const setupForm = document.getElementById('setupForm');
  const disconnectBtn = document.getElementById('disconnectBtn');
  const openDashboard = document.getElementById('openDashboard');
  const howToFindLink = document.getElementById('howToFindLink');

  async function checkAuth() {
    return new Promise((resolve) => {
      chrome.runtime.sendMessage({ action: 'checkAuth' }, resolve);
    });
  }

  async function init() {
    const auth = await checkAuth();

    loading.style.display = 'none';

    if (auth.authenticated) {
      showDashboard(auth);
    } else {
      showSetup();
    }
  }

  function showSetup() {
    setupSection.classList.add('active');
    dashboardSection.classList.remove('active');
  }

  async function showDashboard(auth) {
    setupSection.classList.remove('active');
    dashboardSection.classList.add('active');

    document.getElementById('userEmail').textContent = auth.userEmail || 'Connected';

    await loadStats(auth);
  }

  async function loadStats(auth) {
    try {
      const applicationsResponse = await fetch(
        `${auth.supabaseUrl}/rest/v1/applications?user_id=eq.${auth.userId}&select=id,source_type`,
        {
          headers: {
            'apikey': auth.supabaseKey,
            'Authorization': `Bearer ${auth.supabaseKey}`
          }
        }
      );

      if (applicationsResponse.ok) {
        const applications = await applicationsResponse.json();
        const extensionApps = applications.filter(app =>
          app.source_type === 'browser_extension'
        );

        document.getElementById('appliedCount').textContent = applications.length;
        document.getElementById('capturedCount').textContent = extensionApps.length;
      }
    } catch (error) {
      console.error('Error loading stats:', error);
      document.getElementById('appliedCount').textContent = '?';
      document.getElementById('capturedCount').textContent = '?';
    }
  }

  setupForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const supabaseUrl = document.getElementById('supabaseUrl').value.trim();
    const supabaseKey = document.getElementById('supabaseKey').value.trim();
    const userId = document.getElementById('userId').value.trim();

    const submitBtn = setupForm.querySelector('button[type="submit"]');
    submitBtn.textContent = 'Connecting...';
    submitBtn.disabled = true;

    try {
      const testResponse = await fetch(
        `${supabaseUrl}/rest/v1/profiles?id=eq.${userId}`,
        {
          headers: {
            'apikey': supabaseKey,
            'Authorization': `Bearer ${supabaseKey}`
          }
        }
      );

      if (!testResponse.ok) {
        throw new Error('Invalid credentials or user not found');
      }

      const profiles = await testResponse.json();
      const userEmail = profiles[0]?.email || 'Unknown';

      chrome.runtime.sendMessage(
        {
          action: 'saveAuth',
          supabaseUrl,
          supabaseKey,
          userId,
          userEmail
        },
        async () => {
          const auth = await checkAuth();
          showDashboard(auth);
        }
      );
    } catch (error) {
      alert(`Connection failed: ${error.message}`);
      submitBtn.textContent = 'Connect Extension';
      submitBtn.disabled = false;
    }
  });

  disconnectBtn.addEventListener('click', () => {
    if (confirm('Are you sure you want to disconnect this extension?')) {
      chrome.runtime.sendMessage({ action: 'clearAuth' }, () => {
        showSetup();
      });
    }
  });

  openDashboard.addEventListener('click', async () => {
    const auth = await checkAuth();
    if (auth.supabaseUrl) {
      const dashboardUrl = auth.supabaseUrl.replace('.supabase.co', '.supabase.co').replace('/rest/v1', '');
      chrome.tabs.create({ url: window.location.origin });
    }
  });

  howToFindLink.addEventListener('click', (e) => {
    e.preventDefault();
    alert(
      'To find these values:\n\n' +
      '1. Open your Career OS web app\n' +
      '2. Look in your .env file for:\n' +
      '   - VITE_SUPABASE_URL\n' +
      '   - VITE_SUPABASE_ANON_KEY\n\n' +
      '3. For User ID:\n' +
      '   - Open browser DevTools (F12)\n' +
      '   - Go to Console tab\n' +
      '   - Type: localStorage\n' +
      '   - Look for your user ID in the auth data\n\n' +
      'Or contact support for help!'
    );
  });

  init();
});
