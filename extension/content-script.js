const JOB_INDICATORS = [
  'greenhouse.io',
  'lever.co',
  'workday.com',
  'linkedin.com/jobs',
  'indeed.com',
  'glassdoor.com',
  'angel.co',
  'wellfound.com',
  'cv.lt',
  'careers',
  'apply',
  'job',
  'position',
  'opening'
];

const SELECTORS = {
  jobTitle: [
    '[class*="job-title"]',
    '[class*="jobTitle"]',
    '[class*="position-title"]',
    'h1[class*="title"]',
    '.job-view-layout h1',
    '[data-automation-id="jobPostingHeader"]',
    '.app-title',
    '.posting-headline h2'
  ],
  company: [
    '[class*="company-name"]',
    '[class*="companyName"]',
    '[class*="employer"]',
    '.jobs-unified-top-card__company-name',
    '[data-automation-id="jobPostingCompany"]',
    '.company',
    '.app-company'
  ],
  location: [
    '[class*="location"]',
    '[class*="job-location"]',
    '.jobs-unified-top-card__bullet',
    '[data-automation-id="jobPostingLocation"]',
    '.location'
  ],
  description: [
    '[class*="description"]',
    '[class*="job-description"]',
    '.jobs-description',
    '[data-automation-id="jobPostingDescription"]',
    '.posting-description',
    '.app-description'
  ]
};

function isJobPage() {
  const url = window.location.href.toLowerCase();
  const title = document.title.toLowerCase();
  const bodyText = document.body.textContent.toLowerCase();

  const urlMatch = JOB_INDICATORS.some(indicator => url.includes(indicator));
  const titleMatch = JOB_INDICATORS.some(indicator => title.includes(indicator));

  const hasApplyButton = document.querySelector('[class*="apply"], [id*="apply"], button:has-text("Apply")');

  const hasJobKeywords = (bodyText.match(/\b(apply|position|job|role|career|opening)\b/gi) || []).length > 3;

  return urlMatch || (titleMatch && hasApplyButton) || (hasJobKeywords && hasApplyButton);
}

function extractJobDetails() {
  function getTextBySelectors(selectors) {
    for (const selector of selectors) {
      const element = document.querySelector(selector);
      if (element && element.textContent.trim()) {
        return element.textContent.trim();
      }
    }
    return '';
  }

  const jobTitle = getTextBySelectors(SELECTORS.jobTitle) || document.querySelector('h1')?.textContent.trim() || '';
  const company = getTextBySelectors(SELECTORS.company) || '';
  const location = getTextBySelectors(SELECTORS.location) || '';
  const description = getTextBySelectors(SELECTORS.description) || '';

  return {
    jobTitle,
    company,
    location,
    description: description.substring(0, 500),
    url: window.location.href,
    source: window.location.hostname
  };
}

function injectCaptureButton() {
  if (document.getElementById('career-os-capture-button')) {
    return;
  }

  const button = document.createElement('div');
  button.id = 'career-os-capture-button';
  button.innerHTML = `
    <div class="career-os-button-container">
      <button class="career-os-button">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
        </svg>
        <span>Quick Apply</span>
      </button>
    </div>
  `;

  document.body.appendChild(button);

  const captureButton = button.querySelector('.career-os-button');
  captureButton.addEventListener('click', handleCapture);
}

async function handleCapture() {
  const button = document.querySelector('.career-os-button');
  if (!button) return;

  button.disabled = true;
  button.innerHTML = `
    <div class="career-os-spinner"></div>
    <span>Capturing...</span>
  `;

  const jobDetails = extractJobDetails();

  chrome.runtime.sendMessage(
    {
      action: 'captureJob',
      data: jobDetails
    },
    (response) => {
      if (response && response.success) {
        button.innerHTML = `
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20 6L9 17l-5-5"/>
          </svg>
          <span>Captured!</span>
        `;
        button.style.background = 'linear-gradient(135deg, #10b981 0%, #059669 100%)';

        setTimeout(() => {
          const container = document.getElementById('career-os-capture-button');
          if (container) {
            container.style.opacity = '0';
            setTimeout(() => container.remove(), 300);
          }
        }, 2000);
      } else {
        button.innerHTML = `
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          <span>Error - Try Again</span>
        `;
        button.disabled = false;
        button.style.background = 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)';
      }
    }
  );
}

function init() {
  if (isJobPage()) {
    setTimeout(() => {
      injectCaptureButton();
    }, 1000);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

let lastUrl = location.href;
new MutationObserver(() => {
  const url = location.href;
  if (url !== lastUrl) {
    lastUrl = url;
    init();
  }
}).observe(document, { subtree: true, childList: true });
