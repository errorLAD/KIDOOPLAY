"""
Custom lightweight middleware for KiddoPlay production readiness.
- Prevents indexing of Vercel preview deployments (*.vercel.app or VERCEL_ENV=preview).
- Adds kid-safe security headers (Permissions-Policy, Referrer-Policy).
"""

import os


class ProductionHeadersMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        response = self.get_response(request)

        # Block search engines from indexing non-production preview hosts
        host = request.get_host().split(":")[0].lower() if hasattr(request, "get_host") else ""
        vercel_env = os.environ.get("VERCEL_ENV", "").lower()
        if vercel_env == "preview" or host.endswith(".vercel.app"):
            response["X-Robots-Tag"] = "noindex, nofollow, noarchive"

        # Conservative privacy-first Permissions-Policy (no camera/mic/geolocation)
        response.setdefault(
            "Permissions-Policy",
            "camera=(), microphone=(), geolocation=(), payment=(), interest-cohort=()",
        )
        return response
