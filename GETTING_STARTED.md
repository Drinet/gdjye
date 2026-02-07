# Career OS - Getting Started

## What You Have

A complete, production-ready job application management platform with:
- User authentication via Supabase
- Profile management
- Application templates & tracking
- Browser extension for one-click applications
- Document management

---

## Quick Start (5 minutes)

### 1. Check Environment
Your Supabase credentials are already configured in `.env`:
```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-key-here
```

### 2. Create a Test Account
The site is fully functional. You can:
- Sign up with any email/password
- Create your profile
- Build application templates
- Test the extension

### 3. Install the Extension
- Open `extension/` folder
- Follow `README.md` for installation steps
- Generate icons using `extension/icons/generate-icons.html`

### 4. Test Everything Works
Visit each tab:
- **Profile**: Fill out your information
- **Templates**: Create an application template
- **Extension**: Copy your credentials
- **Applications**: Track your job applications

---

## Development vs Production

### Development (Testing Locally)
```bash
npm run dev
```
Open `http://localhost:5173`

### Production Build
```bash
npm run build
npm run preview
```
Open `http://localhost:4173`

The `dist/` folder contains your production-ready files.

---

## Ready to Publish?

See `DEPLOYMENT.md` for detailed instructions for:
- Netlify (recommended - easiest)
- Vercel
- GitHub Pages
- Traditional hosting (Apache, Nginx, etc.)

Quick summary:
1. Run: `npm run build`
2. Upload `dist/` folder to your hosting
3. Set environment variables on your host
4. Done!

---

## File Structure

```
src/
├── App.tsx                 # Main app component
├── main.tsx               # Entry point
├── components/            # All UI components
│   ├── Auth.tsx          # Login/signup
│   ├── Dashboard.tsx      # Main dashboard
│   ├── Profile.tsx        # User profile
│   ├── Templates.tsx      # Application templates
│   ├── Applications.tsx    # Job applications tracker
│   ├── Documents.tsx      # File management
│   ├── ExtensionSetup.tsx # Browser extension setup
│   └── ErrorBoundary.tsx  # Error handling
├── contexts/
│   └── AuthContext.tsx    # Authentication state
└── lib/
    └── supabase.ts        # Supabase client & types

extension/
├── manifest.json          # Extension configuration
├── content-script.js      # Injects button on job pages
├── background.js          # Handles API calls
├── popup.html/js          # Extension popup UI
├── content-styles.css     # Button styling
└── README.md              # Installation guide

supabase/
└── migrations/            # Database schemas

dist/                       # Built files (from npm run build)
```

---

## Database

All data is stored in Supabase:
- **profiles** - User profiles
- **applications** - Job applications
- **application_templates** - Application templates
- **documents** - Uploaded resumes
- **social_links** - GitHub, LinkedIn, etc.

No setup needed - migrations already applied.

---

## Troubleshooting

### Site doesn't load
- Check browser console (F12)
- Verify `.env` file has correct Supabase credentials
- Try `npm run build` and `npm run preview`

### Can't sign up
- Check Supabase project is active
- Verify database migrations ran
- Check browser console for errors

### Extension doesn't appear
- Ensure extension is installed in Chrome
- Check `chrome://extensions/` - extension should be listed
- Try refreshing a job page (LinkedIn, Indeed, etc.)

### Deployment issues
See "Troubleshooting Deployment" in `DEPLOYMENT.md`

---

## Next Steps

1. **Test locally** - Run `npm run dev` and explore
2. **Create profile** - Fill out your details
3. **Add templates** - Create your standard application
4. **Install extension** - Follow `extension/README.md`
5. **Test extension** - Visit LinkedIn/Indeed and click button
6. **Deploy** - Follow `DEPLOYMENT.md`
7. **Share** - Give users the extension setup guide

---

## Key Files to Know

- `src/App.tsx` - Main app component
- `src/contexts/AuthContext.tsx` - Auth management
- `extension/content-script.js` - Where magic happens
- `.env` - Your Supabase configuration

---

## Support

If something breaks:
1. Check browser console (F12)
2. Look at Supabase logs
3. Verify environment variables
4. Try rebuilding: `npm run build`

---

You're all set! 🎉

Start with: `npm run dev` or read `DEPLOYMENT.md` to go live.
