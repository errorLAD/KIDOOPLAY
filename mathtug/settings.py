"""
Django settings for KiddoPlay (mathtug project).
Environment-aware for local development and Vercel production deployment.
"""

from pathlib import Path
import importlib.util
import os
import sys

BASE_DIR = Path(__file__).resolve().parent.parent

# Detect Vercel serverless environment and test runs
IS_VERCEL = os.environ.get("VERCEL", "") == "1" or bool(os.environ.get("VERCEL_ENV"))
IS_TESTING = "test" in sys.argv

# Security: set DJANGO_SECRET_KEY in production environment variables
SECRET_KEY = os.environ.get(
    "DJANGO_SECRET_KEY",
    "django-insecure-z!*3gujw#(0qq1i0t*=@13c%k$&b9!(e$rncvy+pw+3e15^7vx",
)

# DEBUG defaults to False on Vercel, True for local development
_debug_default = "False" if IS_VERCEL else "True"
DEBUG = os.environ.get("DJANGO_DEBUG", _debug_default).strip().lower() in ("1", "true", "yes", "on")

# Allowed hosts (production domain, Vercel previews, and local dev)
_default_hosts = "kiddoplay.in,www.kiddoplay.in,.vercel.app,localhost,127.0.0.1"
ALLOWED_HOSTS = [
    h.strip()
    for h in os.environ.get("DJANGO_ALLOWED_HOSTS", _default_hosts).split(",")
    if h.strip()
]
if IS_TESTING and "testserver" not in ALLOWED_HOSTS:
    ALLOWED_HOSTS.append("testserver")

CSRF_TRUSTED_ORIGINS = [
    o.strip()
    for o in os.environ.get(
        "DJANGO_CSRF_TRUSTED_ORIGINS",
        "https://kiddoplay.in,https://www.kiddoplay.in,https://*.vercel.app",
    ).split(",")
    if o.strip()
]

# Conditionally include daphne/channels when installed (local ASGI / WebSockets)
HAS_DAPHNE = importlib.util.find_spec("daphne") is not None
HAS_CHANNELS = importlib.util.find_spec("channels") is not None

INSTALLED_APPS = [
    *(["daphne"] if (HAS_DAPHNE and not IS_VERCEL) else []),
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    *(["channels"] if (HAS_CHANNELS and not IS_VERCEL) else []),
    "game",
]

HAS_WHITENOISE = importlib.util.find_spec("whitenoise") is not None

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    *(["whitenoise.middleware.WhiteNoiseMiddleware"] if HAS_WHITENOISE else []),
    "game.middleware.ProductionHeadersMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "mathtug.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [BASE_DIR / "game" / "templates"],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.debug",
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
                "game.context_processors.site_branding",
            ],
        },
    },
]

WSGI_APPLICATION = "mathtug.wsgi.application"
ASGI_APPLICATION = "mathtug.asgi.application"

if HAS_CHANNELS and not IS_VERCEL:
    CHANNEL_LAYERS = {
        "default": {
            "BACKEND": "channels.layers.InMemoryChannelLayer"
        }
    }

# Database: prefer DATABASE_URL (PostgreSQL) in production; SQLite for local/testing
DATABASE_URL = os.environ.get("DATABASE_URL", "").strip()
if DATABASE_URL:
    import dj_database_url
    DATABASES = {
        "default": dj_database_url.parse(
            DATABASE_URL,
            conn_max_age=600,
            ssl_require=not DEBUG,
        )
    }
else:
    # Vercel serverless filesystem is read-only except /tmp (ephemeral!)
    sqlite_path = Path("/tmp/db.sqlite3") if (IS_VERCEL and not IS_TESTING) else (BASE_DIR / "db.sqlite3")
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.sqlite3",
            "NAME": sqlite_path,
        }
    }

AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator"},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

LANGUAGE_CODE = "en-us"
TIME_ZONE = "UTC"
USE_I18N = True
USE_TZ = True

# Static files (served efficiently by WhiteNoise in serverless / production)
STATIC_URL = "/static/"
STATIC_ROOT = BASE_DIR / "staticfiles"

if HAS_WHITENOISE and not IS_TESTING:
    STORAGES = {
        "default": {
            "BACKEND": "django.core.files.storage.FileSystemStorage",
        },
        "staticfiles": {
            "BACKEND": "whitenoise.storage.CompressedStaticFilesStorage",
        },
    }
WHITENOISE_MAX_AGE = 60 * 60 * 24 * 30  # 30 days browser caching

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

# Production security headers (active when DEBUG=False)
SECURE_CONTENT_TYPE_NOSNIFF = True
SECURE_REFERRER_POLICY = "strict-origin-when-cross-origin"
X_FRAME_OPTIONS = "DENY"
if not DEBUG:
    SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True
    SECURE_SSL_REDIRECT = os.environ.get("DJANGO_SECURE_SSL_REDIRECT", "True").lower() in ("1", "true", "yes")
    SECURE_HSTS_SECONDS = 31536000
    SECURE_HSTS_INCLUDE_SUBDOMAINS = True
    SECURE_HSTS_PRELOAD = True

# Official KiddoPlay Branding (Production URL: https://kiddoplay.in)
SITE_NAME = "KiddoPlay"
SITE_DOMAIN = "KiddoPlay.in"
SITE_URL = os.environ.get("SITE_URL", "https://kiddoplay.in").rstrip("/")
SITE_TAGLINE = "Play. Learn. Grow."
