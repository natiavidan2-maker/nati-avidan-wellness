# Nati Avidan Wellness — Website

Boutique wellness studio website for **Nati Avidan** · Einstein 10, Tel Aviv.

**Live site:** [nati-avidan-wellness.netlify.app](https://nati-avidan-wellness.netlify.app/)

---

## 📌 Stack & Architecture

This is a **multi-page static website** built with:

- **HTML** (28 pages: homepage, services, articles, legal, English version)
- **CSS** (single shared `assets/site.css` — 2,200+ lines)
- **JavaScript** (vanilla, modular files in `assets/`)
- **Vite** as dev server + build tool (for `npm run dev` / `npm run build`)
- **No framework** — no React, no Next.js, no jQuery. Just clean HTML/CSS/JS.

### Why no framework?
- The site is **content-heavy and SEO-critical** — every page renders instantly without JS
- Easy for anyone to edit HTML directly without learning React
- Tiny bundle, perfect for static hosting (Netlify, Vercel, GitHub Pages, Cloudflare Pages)
- All "WOW effects" (kinetic typography, smooth scroll, cursor follower, magnetic buttons, marquee, image masks, sound design) are vanilla JS modules in `assets/wow*.js`

---

## 🚀 Quick Start

```bash
# 1. Install dependencies (one time)
npm install

# 2. Run local dev server with hot reload
npm run dev
# → opens at http://localhost:3000

# 3. Build for production (creates dist/)
npm run build

# 4. Preview the production build locally
npm run preview
```

---

## 📂 Project Structure

```
nati-avidan-wellness/
├── package.json              # npm dependencies + scripts
├── vite.config.js            # Vite multi-page config (one entry per HTML)
├── netlify.toml              # Netlify deploy config
├── .gitignore                # Files Git should ignore
├── README.md                 # This file
│
├── index.html                # Homepage (Hebrew, RTL)
├── enter.html                # Splash/entry screen
├── about.html                # סיפור — About / Story
├── studio.html               # הסטודיו — Studio
├── nutrition.html            # תזונה — Nutrition (Oshri Adri)
├── imbody.html               # IMBODY device page
├── infrabike.html            # INFRABIKE device page
├── shop.html                 # המוצרים — Products
├── journal.html              # יומן — Blog/Articles index
├── gallery.html              # האווירה — Gallery
├── contact.html              # צור קשר — Contact
├── refer.html                # תפנו חבר — Referral
├── privacy.html              # מדיניות פרטיות
├── terms.html                # תקנון
├── accessibility.html        # הצהרת נגישות
├── 404.html                  # Not found page
│
├── article-*.html            # 12 SEO blog articles
│
├── en/
│   └── index.html            # English version of homepage
│
├── assets/                   # CSS + JS bundle
│   ├── site.css              # All site styles (single file)
│   ├── lead-submit.js        # Form submission handler (→ Make.com webhook)
│   ├── analytics.js          # GA4 + Meta Pixel + A/B testing
│   ├── email-popup.js        # Email capture popup
│   ├── quiz-modal.js         # 5-question quiz modal
│   ├── wow.js                # Cursor follower, scroll reveal, parallax
│   ├── wow-premium.js        # Kinetic typography, magnetic buttons, loader
│   └── wow-extras.js         # Image masks, sound design
│
├── brand-assets/             # Logo, favicons, PWA manifest
│   ├── logo-transparent.png
│   ├── favicon-32.png
│   ├── apple-touch-icon.png
│   └── site.webmanifest      # PWA manifest
│
├── video-assets/             # Hero videos
│   ├── hero-720p.mp4         # Optimized for web
│   ├── hero-1080p.mp4
│   └── poster-web.jpg        # Video poster (lazy fallback)
│
├── sw.js                     # Service Worker (PWA offline cache)
├── sitemap.xml               # SEO sitemap
└── robots.txt                # SEO crawl rules
```

---

## 🎨 Editing the Site

### To change text on a page
Open the HTML file (e.g., `about.html`) in any editor (VS Code, Notepad++, even a browser). Edit the Hebrew text directly. Save. Refresh `npm run dev` browser — change appears instantly.

### To change styles globally
Edit `assets/site.css`. The file is organized into sections:
- `:root` — color variables (Onyx, Ivory, Gold, Red, Paper)
- Layout (`.section`, `.subhero`)
- Components (`.btn`, `.card`, `.lead-form`)
- WOW effects (cursor, loader, marquee, masks)

### To add a new page
1. Create `new-page.html` at root, copy structure from an existing page (e.g., `about.html`)
2. Add it to `vite.config.js` under `rollupOptions.input`
3. Add a navigation link in the `<nav>` of all other pages

### To change forms / leads behavior
Edit `assets/lead-submit.js`. The webhook URL constant at the top points to your Make.com endpoint.

---

## 🚢 Deploying

### Option A: Netlify (recommended, currently in use)

**Auto-deploy from GitHub:**
1. Push this project to a GitHub repo
2. In Netlify: New site from Git → connect repo
3. Build settings: command `npm run build`, publish directory `dist`
4. Every git push → auto-deploy

**Manual deploy:**
1. Run `npm run build` locally
2. Drag the `dist/` folder to [app.netlify.com/drop](https://app.netlify.com/drop)

### Option B: GitHub Pages
1. Push to GitHub
2. In repo settings → Pages → branch `main` → folder `/dist`
3. Add to `package.json`: `"homepage": "https://<user>.github.io/<repo>"`

### Option C: Vercel
1. `npm i -g vercel`
2. `vercel` in the project root
3. Vercel auto-detects Vite

### Option D: Cloudflare Pages
1. Connect GitHub repo
2. Build command: `npm run build`, Output directory: `dist`

---

## 🎯 Lovable Editing

To open this project in **Lovable** for AI-assisted editing:

1. Push the project to GitHub (see above)
2. In Lovable: Settings → Connectors → GitHub → Connect
3. Import the repo
4. Lovable will detect Vite and run `npm install` + `npm run dev` automatically
5. Use Lovable's chat to request changes — AI edits the source files in-place

---

## 📋 Currently TODO (placeholders to replace before going live with real domain)

In `assets/lead-submit.js`:
```js
const LEAD_WEBHOOK_URL = 'https://hook.eu2.make.com/REPLACE_WITH_REAL_HOOK';
```

In every HTML's `<head>`:
```html
gtag('config', 'G-REPLACE_WITH_REAL_ID', ...);
fbq('init', 'REPLACE_WITH_PIXEL_ID');
```

In `journal.html` (3 press URLs):
```html
<a href="#" target="_blank">  ← Mako, Calcalist, YouTube articles
```

---

## 🌐 Multi-language

- **Default:** Hebrew (`lang="he" dir="rtl"`)
- **English:** Available at `/en/` (1 page so far — homepage). Can be expanded.
- Language switcher in the top-right (EN button) / top-left of EN page (HE button)

---

## ⚙️ Key Features Already Built

- ✅ 28 HTML pages
- ✅ 12 SEO blog articles
- ✅ Lead generation forms (4 types: contact, referral, popup, quiz)
- ✅ Email capture popup (auto-trigger on intent)
- ✅ 5-question quiz modal
- ✅ Arbox calendar embed with brand colors
- ✅ WhatsApp floating button with personalized message
- ✅ Google Maps embed
- ✅ Cookie consent banner (GDPR + Israeli Privacy Amendment 13)
- ✅ Schema.org JSON-LD (LocalBusiness, HealthAndBeautyBusiness)
- ✅ Open Graph + Twitter Cards
- ✅ Sitemap + robots.txt
- ✅ PWA (Service Worker + manifest)
- ✅ Service Worker for offline-capable
- ✅ Accessibility (WCAG 2.1 AA, Israeli Standard 5568)
- ✅ A/B testing infrastructure (variant tracking)
- ✅ GA4 + Meta Pixel placeholders
- ✅ Splash/intro screen on first visit (sessionStorage)
- ✅ Bidi-safe English brand names (IMBODY, INFRABIKE) in Hebrew text
- ✅ WOW effects: kinetic typography, smooth scroll, magnetic buttons, custom cursor, marquee, image masks, sound design (toggleable)

---

## 📞 Contact & Brand

- **Nati Avidan Wellness**
- Einstein 10, Tel Aviv
- 054-713-4355 / 053-447-5226
- WhatsApp: [+972-54-713-4355](https://wa.me/972547134355)
- Email: hi@natiavidan.com
- Instagram: [@natiavidan_wellness](https://instagram.com/natiavidan_wellness)
- Brand palette: Onyx (#0b0b0b), Ivory (#F4EEE1), Paper (#FAF6EC), Gold (#B8965A), Red (#D61B34)
- Fonts: Heebo (Hebrew), Cormorant Garamond (italic accents), Inter (UI)

---

**Version:** 1.0 · **Updated:** May 27, 2026
