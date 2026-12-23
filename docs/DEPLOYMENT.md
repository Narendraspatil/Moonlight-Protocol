# Deployment Guide — GitHub Pages

1. **Prepare config.** Fill `js/config.js` with your Supabase URL and anon key.
2. **Create the repository** on GitHub (neutral name, e.g. `notes-app`).
3. **Upload files**
   ```bash
   cd moonlight-protocol
   git init && git add . && git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOURNAME/REPO.git
   git push -u origin main
   ```
   Make sure hidden file `.nojekyll` is included.
4. **Enable Pages:** Settings → Pages → Source: *Deploy from a branch* → `main` → `/ (root)` → Save.
5. **Wait** 1–2 minutes. Your site: `https://YOURNAME.github.io/REPO/`.
6. **Tell Supabase:** Authentication → URL Configuration → Site URL and Redirect URLs = that address (with trailing slash).
7. **First login**, complete onboarding, then disable sign-ups.
8. **Optional custom domain:** Pages → Custom domain; update Supabase URLs accordingly.
9. **Updating:** commit and push; Pages redeploys. Hard refresh to bypass cache.

All paths in the app are relative, so it works under a repository sub-path.

Why the anon key in a public repo is OK: it identifies the project only. Row Level Security and login protect the data. Never commit the `service_role` key or `RESEND_API_KEY`.
