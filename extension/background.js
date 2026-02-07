chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'captureJob') {
    handleJobCapture(request.data)
      .then((result) => sendResponse(result))
      .catch((error) => {
        console.error('Error capturing job:', error);
        sendResponse({ success: false, error: error.message });
      });
    return true;
  }

  if (request.action === 'checkAuth') {
    checkAuthStatus()
      .then((result) => sendResponse(result))
      .catch((error) => sendResponse({ authenticated: false, error: error.message }));
    return true;
  }

  if (request.action === 'saveAuth') {
    chrome.storage.local.set(
      {
        supabaseUrl: request.supabaseUrl,
        supabaseKey: request.supabaseKey,
        userId: request.userId,
        userEmail: request.userEmail
      },
      () => sendResponse({ success: true })
    );
    return true;
  }

  if (request.action === 'clearAuth') {
    chrome.storage.local.clear(() => sendResponse({ success: true }));
    return true;
  }
});

async function checkAuthStatus() {
  return new Promise((resolve) => {
    chrome.storage.local.get(['supabaseUrl', 'supabaseKey', 'userId', 'userEmail'], (result) => {
      const authenticated = !!(result.supabaseUrl && result.supabaseKey && result.userId);
      resolve({
        authenticated,
        supabaseUrl: result.supabaseUrl,
        userId: result.userId,
        userEmail: result.userEmail
      });
    });
  });
}

async function handleJobCapture(jobData) {
  const auth = await checkAuthStatus();

  if (!auth.authenticated) {
    return {
      success: false,
      error: 'Not authenticated. Please set up the extension first.'
    };
  }

  const templates = await getTemplates(auth);
  const defaultTemplate = templates.find((t) => t.is_default) || templates[0];

  const applicationData = {
    user_id: auth.userId,
    company_name: jobData.company || 'Unknown Company',
    role: jobData.jobTitle || 'Unknown Role',
    status: 'applied',
    date_applied: new Date().toISOString().split('T')[0],
    job_url: jobData.url || null,
    external_url: jobData.url || null,
    notes: `Captured from ${jobData.source}\n\n${jobData.description}`,
    template_id: defaultTemplate?.id || null,
    source_type: 'browser_extension',
    applied_via: 'chrome_extension',
    auto_applied: true,
  };

  try {
    const response = await fetch(`${auth.supabaseUrl}/rest/v1/applications`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': auth.supabaseKey,
        'Authorization': `Bearer ${auth.supabaseKey}`,
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify(applicationData)
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to capture job: ${response.status} ${errorText}`);
    }

    return { success: true };
  } catch (error) {
    console.error('Error saving application:', error);
    return { success: false, error: error.message };
  }
}

async function getTemplates(auth) {
  try {
    const response = await fetch(
      `${auth.supabaseUrl}/rest/v1/application_templates?user_id=eq.${auth.userId}`,
      {
        headers: {
          'apikey': auth.supabaseKey,
          'Authorization': `Bearer ${auth.supabaseKey}`
        }
      }
    );

    if (!response.ok) {
      return [];
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching templates:', error);
    return [];
  }
}

chrome.runtime.onInstalled.addListener(() => {
  console.log('Career OS Extension installed');
});
