# IFIN Localization Website

Official landing page for IFIN — India & South Asia localization studio for short dramas, games, and player support.

## What's Inside

| File/Folder | Purpose |
|---|---|
| `docs/index.html` | Static website (single-file, all CSS/JS embedded) |
| `docs/assets/` | Logo, team photos, favicon |
| `server.js` | Optional Node.js server for self-hosting (serves static files + form API) |
| `.gitignore` | Git ignore rules |

## Deploy to GitHub Pages

### Step 1 — Create the repository

1. Go to [github.com/new](https://github.com/new)
2. Repository name: `ifin-website` (or any name)
3. Set to **Public** (required for free GitHub Pages)
4. **Don't** initialize with README (we already have files)
5. Click **Create repository**

### Step 2 — Push your code

```bash
cd C:\Users\yingz\Desktop\IFIN

git init
git add .
git commit -m "IFIN localization website"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/ifin-website.git
git push -u origin main
```

### Step 3 — Enable GitHub Pages

1. Go to your repo on GitHub → **Settings** → **Pages**
2. Under **Source**, select **Deploy from a branch**
3. Branch: `main` / Folder: `/docs`
4. Click **Save**
5. Wait 1-2 minutes, your site goes live at:
   `https://YOUR_USERNAME.github.io/ifin-website/`

### Step 4 — Set up form submissions (Formspree)

The quote form uses [Formspree](https://formspree.io) (free, no backend needed):

1. Create a free account at [formspree.io](https://formspree.io)
2. Create a new form — you'll get a form ID (e.g., `xayzbnql`)
3. Open `docs/index.html`, find this line:
   ```html
   <form id="quoteForm" action="https://formspree.io/f/YOUR_FORMSPREE_ID" method="POST" novalidate>
   ```
4. Replace `YOUR_FORMSPREE_ID` with your actual form ID
5. Commit and push:
   ```bash
   git add docs/index.html
   git commit -m "Add Formspree form ID"
   git push
   ```
6. Form submissions will now arrive in your Formspree dashboard and email inbox

## Custom Domain (Optional)

To use your own domain instead of `username.github.io`:

1. In your repo → **Settings** → **Pages** → **Custom domain**
2. Enter your domain (e.g., `ifin.com`)
3. At your DNS provider, add:
   - **CNAME** record: `www` → `YOUR_USERNAME.github.io`
   - **A** records (apex domain):
     ```
     185.199.108.153
     185.199.109.153
     185.199.110.153
     185.199.111.153
     ```
4. Check **Enforce HTTPS** in GitHub Pages settings

## Self-Hosting (Optional)

If you prefer to host on your own server with the form-to-JSON backend:

```bash
# Requires Node.js 18+
node server.js
# Site runs on http://localhost:3000
# Form submissions saved to submissions.json
# GET /api/quotes to view all submissions
```

## Tech Stack

- Pure HTML/CSS/JS — no build step, no framework
- Fonts: Bricolage Grotesque, Figtree, Noto Sans Devanagari/Telugu/Gujarati (Google Fonts)
- Form backend: Formspree (GitHub Pages) or built-in JSON store (self-hosted)

## License

© 2026 IFIN. All rights reserved.
