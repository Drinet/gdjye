# Deployment Guide - Career OS

Your application is ready to deploy! Choose your preferred platform:

---

## Netlify (Recommended - Easiest)

### Quick Deploy
1. Connect your GitHub repo to Netlify
2. Set build command: `npm run build`
3. Set publish directory: `dist`
4. Add environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Deploy!

### Manual Deploy
```bash
npm install -g netlify-cli
npm run build
netlify deploy --prod --dir=dist
```

---

## Vercel (Fast & Reliable)

### Via GitHub
1. Go to [vercel.com](https://vercel.com)
2. Import your Git repository
3. Vercel auto-detects Vite settings
4. Add environment variables in project settings
5. Deploy!

### CLI Deploy
```bash
npm install -g vercel
npm run build
vercel --prod
```

---

## GitHub Pages

### Setup
1. Update `vite.config.ts` with:
```typescript
export default defineConfig({
  base: '/your-repo-name/',
  plugins: [react()],
});
```

2. Deploy:
```bash
npm run build
npx gh-pages -d dist
```

---

## Traditional Hosting (Apache, Nginx, etc.)

1. Build the project:
```bash
npm run build
```

2. Upload the `dist` folder contents to your server

3. Configure your web server to serve `index.html` for all routes:

### Nginx
```nginx
server {
  listen 80;
  server_name yourdomain.com;
  root /var/www/dist;

  location / {
    try_files $uri /index.html;
  }
}
```

### Apache
```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
```

---

## Environment Variables

Before deploying, ensure these are set in your deployment platform:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

Find these values:
- Go to your Supabase dashboard
- Project Settings > API
- Copy URL and anon key

---

## Pre-Deployment Checklist

- [ ] Environment variables are set correctly
- [ ] Extension setup page is accessible
- [ ] Login page loads without errors
- [ ] Dashboard displays after authentication
- [ ] All tabs work (Profile, Templates, Applications, etc.)
- [ ] Extension tab shows connection instructions

---

## Production Optimization

Your build is already optimized:
- ✓ Code splitting enabled
- ✓ Tree shaking configured
- ✓ CSS minified
- ✓ JavaScript minified and gzipped
- ✓ Error boundary for graceful error handling

Current build size: **~95KB gzipped**

---

## Testing Before Deploy

```bash
npm run build
npm run preview
```

Then visit `http://localhost:4173` to test the production build locally.

---

## Troubleshooting Deployment

### "Page not found" errors
- Make sure `_redirects` or web server rewrites are configured
- All routes should serve `index.html`

### Environment variables not loading
- Verify variable names exactly match: `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
- Restart deployment after changing variables

### API calls failing
- Check Supabase project is running
- Verify RLS policies allow your authenticated users
- Check browser console for CORS errors

### Extension not working after deploy
- Users need to reconnect extension with production URLs
- Extension stores data locally in browser

---

## Post-Deployment

1. Test the live site thoroughly
2. Share the extension setup guide with users
3. Monitor browser console for errors
4. Collect user feedback

---

You're ready to go live! 🚀
