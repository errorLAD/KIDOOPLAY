# KiddoPlay – Play. Learn. Grow. 🎓🎮

**KiddoPlay** ([https://kiddoplay.in](https://kiddoplay.in)) is a joyful, ad-free educational gaming platform for children aged **2–12 years**, parents, and teachers.

- **Brand Name:** KiddoPlay
- **Official Website:** https://kiddoplay.in
- **Tagline:** Play. Learn. Grow.
- **Audience:** Children aged 2–12, parents, teachers, and schools

---

## 🛠️ Technology Stack

- **Backend:** Python 3.10+ / **Django 5.1.15** (WSGI for Vercel serverless; ASGI + Django Channels 4 / Daphne for local real-time WebSockets)
- **Static Files:** WhiteNoise (`CompressedStaticFilesStorage`, 13.27 MB total static footprint)
- **Database:** SQLite locally (or PostgreSQL via `DATABASE_URL` in production)
- **Frontend:** Semantic HTML5, Mobile-First Responsive CSS3, Vanilla JavaScript (ES6+), HTML5 Canvas
- **Audio & Voice:** Built-in Web Audio API synthesizer + Browser Web Speech API (`speechSynthesis`, English & Hindi)
- **Local Progress:** Browser `localStorage` (no child accounts required)

---

## 🎮 Key Features & Routes

- **Homepage:** `/` (featured Table World card, hero age-hub buttons, search & category filters, 4-column responsive footer)
- **Table World (Ages 5–12):** `/table-world/` (20 themed worlds, animated tables, English & Hindi sing-along beats, Staircase, Magical Train, Memory Magic, Build Your Table → printable poster, Boss Challenge, Learning Passport)
- **Math Tables SEO Hub:** `/math-tables/` and individual printable pages `/math-tables/1/` – `/math-tables/20/`
- **Age Hubs (100% locally hosted):**
  - Little Learners (Ages 2–5): `/little-learners/`
  - Junior Learners (Ages 6–9): `/junior-learners/`
  - Smart Learners (Ages 9–12): `/smart-learners/`
- **Educational Category Pages:** `/educational-games/`, `/math-games/`, `/english-games/`, `/memory-games/`, `/brain-games/`, `/general-knowledge-games/`, `/multiplayer-games/`, `/learning-games/`
- **Games:** GK Team Battle, Spelling Race, Magic Coloring Studio, Memory Match, Higher or Lower, Whack-a-Number, Word Scramble, Coin Collector, Pizza Fractions, Number Catcher, Practice & Learn Arena
- **Classroom Tools:** `/teacher/`, `/join/`, `/smartboard/<room_code>/`
- **Info, Legal & Support:** `/about/`, `/parents/`, `/faq/`, `/child-safety/`, `/contact/`, `/privacy/`, `/terms/`, `/cookies/`
- **SEO & PWA:** `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest`

---

## 💻 Local Installation & Development

```bash
# 1. Create and activate a virtual environment
python -m venv .venv
# Windows PowerShell:
.venv\Scripts\Activate.ps1
# macOS / Linux:
# source .venv/bin/activate

# 2. Install local dependencies (includes Channels/Daphne for WebSockets)
pip install -r requirements-local.txt

# 3. Apply database migrations
python manage.py migrate

# 4. Run tests
python manage.py test

# 5. Start local server
python manage.py runserver 8000
```

### Production Build Check (Local)

```bash
python manage.py collectstatic --noinput
python manage.py check --deploy
```

---

## 🔐 Environment Variables

Copy `.env.example` to `.env` for local overrides or add these in **Vercel → Project Settings → Environment Variables**:

| Variable | Required | Description |
|---|---|---|
| `DJANGO_SECRET_KEY` | **Yes** | Strong random secret key (50+ chars) |
| `DJANGO_DEBUG` | Yes (`False`) | Must be `False` in production (auto-defaults `False` on Vercel) |
| `DJANGO_ALLOWED_HOSTS` | Optional | Defaults to `kiddoplay.in,www.kiddoplay.in,.vercel.app,localhost,127.0.0.1` |
| `DJANGO_CSRF_TRUSTED_ORIGINS` | Optional | Defaults to `https://kiddoplay.in,https://www.kiddoplay.in,https://*.vercel.app` |
| `SITE_URL` | Optional | Defaults to `https://kiddoplay.in` |
| `DJANGO_SECURE_SSL_REDIRECT` | Optional | Defaults to `True` when `DEBUG=False` |
| `DATABASE_URL` | Recommended | PostgreSQL URL for persistent classroom room records on Vercel |

---

## 🚀 GitHub & Static Vercel Hosting (Zero Backend Server Required)

KiddoPlay builds into **56 pre-rendered static HTML pages** + all local images, audio, CSS, and JS in **`dist/` (~14.8 MB)** via `build_static.py`.
- **No serverless functions**, **no database**, and **no dedicated backend server** are required on Vercel.
- All solo games, Table World (20 worlds + Passport), Math Tables (1–20), age hubs (2–5, 6–9, 9–12), Coloring Studio, Spelling Race, GK Team Battle, AND Classroom Battle (`/smartboard/`) run directly in the browser with `localStorage` persistence.
- *(Optional: real-time multi-device WebSocket room sync across separate phones via `/join/` requires a persistent ASGI server running `mathtug.asgi:application` with `requirements-local.txt`.)*

### Vercel Project Settings (pre-configured in `vercel.json`)

| Setting | Value |
|---|---|
| **Framework Preset** | `Other` (`null`) |
| **Root Directory** | `./` (repository root) |
| **Install Command** | `uv venv .venv && uv pip install --python .venv/bin/python -r requirements.txt` |
| **Build Command** | `.venv/bin/python build_static.py` |
| **Output Directory** | `dist` |
| **Required Environment Variables** | **None** *(optional: `SITE_URL=https://kiddoplay.in`)* |

### Step 1: Push to GitHub
```bash
git init
git add .
git commit -m "Prepare KiddoPlay.in for static Vercel hosting"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

### Step 2: Deploy on Vercel
1. Open [https://vercel.com/new](https://vercel.com/new) and import your GitHub repository.
2. Vercel reads `vercel.json` automatically (`buildCommand: python3 build_static.py`, `outputDirectory: dist`, `trailingSlash: true`).
3. Click **Deploy** — zero environment variables or databases are required.

### Step 3: Connect Custom Domain (`kiddoplay.in`)
1. Go to **Vercel Project → Settings → Domains**.
2. Add `kiddoplay.in` and `www.kiddoplay.in`.
3. Add the **exact DNS records shown by Vercel** in your domain registrar (do not use guessed DNS values).
4. Configure the primary domain redirect (`www.kiddoplay.in` → `kiddoplay.in`) in **Vercel → Settings → Domains** (do not duplicate it in `vercel.json`, which can cause a redirect loop). `vercel.json` applies security headers, caches `/static/` immutably for 30 days, and adds `X-Robots-Tag: noindex, nofollow, noarchive` on `*.vercel.app` preview deployments.

### Step 4: Post-Deployment SEO Verification
1. Verify `https://kiddoplay.in` in **Google Search Console** and **Bing Webmaster Tools**.
2. Submit `https://kiddoplay.in/sitemap.xml`.
3. Check `https://kiddoplay.in/robots.txt`, `/math-tables/`, `/table-world/`, `/educational-games/`, and a few game pages directly via URL and browser refresh.
4. Review legal policies (`/privacy/`, `/terms/`, `/child-safety/`, `/cookies/`) and publish verified contact details on `/contact/`.

---

## 🔧 Troubleshooting

- **500 error on Vercel:** Check **Vercel → Logs** and verify `DJANGO_SECRET_KEY` is set and `DATABASE_URL` (if provided) accepts SSL connections.
- **Static files missing:** Confirm `whitenoise` is installed from `requirements.txt` and `game/static/` files are committed to Git.
- **Database readonly error:** Ensure `VERCEL=1` is present (automatically set by Vercel) or configure `DATABASE_URL` for PostgreSQL.
- **Need real-time WebSockets:** Deploy the ASGI entrypoint (`mathtug.asgi:application`) using `requirements-local.txt` (`daphne -b 0.0.0.0 -p 8000 mathtug.asgi:application`) on a persistent ASGI server.
