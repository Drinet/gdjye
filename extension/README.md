# Career OS Browser Extension

## One-Click Job Applications from ANY Website

This Chrome extension allows you to capture and apply to jobs from anywhere on the web with a single click.

---

## Features

- **Automatic Job Detection**: Detects job postings on LinkedIn, Indeed, Greenhouse, Lever, company career pages, and more
- **Floating Quick Apply Button**: Appears automatically when viewing a job posting
- **Instant Capture**: One click to save the job and apply using your profile
- **Works Everywhere**: LinkedIn, Indeed, Glassdoor, AngelList, company websites, etc.
- **Seamless Sync**: All applications instantly appear in your Career OS dashboard

---

## Installation Steps

### Step 1: Load the Extension

1. Open Chrome and go to `chrome://extensions/`
2. Enable **Developer mode** (toggle in top right)
3. Click **Load unpacked**
4. Select the `extension` folder from your Career OS project
5. The extension icon should appear in your browser toolbar

### Step 2: Get Your Connection Details

You need 3 values to connect the extension:

#### A. Supabase URL and Key

Open your Career OS project's `.env` file and copy:
- `VITE_SUPABASE_URL` (e.g., https://xxxxx.supabase.co)
- `VITE_SUPABASE_ANON_KEY` (the long JWT token)

#### B. Your User ID

**Option 1: Via Browser Console**
1. Open your Career OS web app
2. Press `F12` to open DevTools
3. Go to the **Console** tab
4. Run this command:
   ```javascript
   JSON.parse(localStorage.getItem('sb-xxxxx-auth-token')).user.id
   ```
5. Copy the UUID that appears

**Option 2: Via Database**
1. Open Supabase dashboard
2. Go to **Table Editor** > **profiles**
3. Find your profile and copy the `id` field

### Step 3: Configure the Extension

1. Click the Career OS extension icon in your toolbar
2. Paste the 3 values:
   - Supabase URL
   - Supabase Anon Key
   - Your User ID
3. Click **Connect Extension**
4. You should see the dashboard with your stats

---

## How to Use

### Capturing Jobs

1. Visit any job posting on:
   - LinkedIn Jobs
   - Indeed
   - Company career pages (e.g., company.com/careers)
   - Job boards (Greenhouse, Lever, Workday, etc.)
   - AngelList/Wellfound
   - CV.lt and other platforms

2. A floating **Quick Apply** button appears in the bottom-right

3. Click the button to instantly capture the job

4. The job is saved to your Career OS dashboard as "applied"

### Viewing Your Applications

- Click the extension icon to see your stats
- Click **Open Dashboard** to view all applications
- All captured jobs appear in the "My Applications" tab

---

## Supported Platforms

The extension automatically detects jobs on:

- LinkedIn Jobs
- Indeed
- Glassdoor
- AngelList/Wellfound
- Greenhouse ATS
- Lever ATS
- Workday careers
- CV.lt (Lithuania)
- Company career pages
- Any page with job-related keywords

---

## Troubleshooting

### Button Doesn't Appear

- Make sure you're on an actual job posting page
- Try refreshing the page
- Check that the extension is enabled in `chrome://extensions/`

### "Not Authenticated" Error

- Verify your Supabase URL, Key, and User ID are correct
- Make sure you have at least one application template created
- Try disconnecting and reconnecting the extension

### Job Not Capturing

- Check your internet connection
- Verify the extension has permission for the website
- Open the extension popup to see if you're still connected

### Finding Templates

The extension uses your default application template. Make sure you:
1. Go to Career OS web app
2. Navigate to **Templates** tab
3. Create at least one template
4. Mark one as default

---

## Privacy & Security

- Your credentials are stored locally in the browser only
- No data is sent to third parties
- All communication goes directly to your Supabase instance
- The extension only runs on job-related pages

---

## Firefox Installation

To use with Firefox:

1. Go to `about:debugging#/runtime/this-firefox`
2. Click **Load Temporary Add-on**
3. Select `manifest.json` from the `extension` folder
4. Follow the same setup steps

Note: Firefox extensions are temporary and need to be reloaded after browser restart.

---

## Development

The extension consists of:

- `manifest.json` - Extension configuration
- `content-script.js` - Detects job pages and injects button
- `content-styles.css` - Button styling
- `background.js` - Handles API communication
- `popup.html/js` - Extension popup interface

To modify detection logic, edit the `JOB_INDICATORS` and `SELECTORS` arrays in `content-script.js`.

---

## Next Steps After Installation

1. Create application templates in Career OS
2. Fill out your profile completely
3. Visit job sites and start capturing!
4. Track all applications in one place

---

## Need Help?

If you encounter issues:

1. Check the browser console for errors (F12 > Console)
2. Verify all setup values are correct
3. Make sure Career OS web app is working
4. Try disconnecting and reconnecting the extension

---

Built with Career OS - Your career, automated.
