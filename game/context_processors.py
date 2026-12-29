from django.conf import settings


def site_branding(request):
    """Expose official KiddoPlay branding and SEO defaults to all templates."""
    return {
        "SITE_NAME": settings.SITE_NAME,
        "SITE_DOMAIN": settings.SITE_DOMAIN,
        "SITE_URL": settings.SITE_URL,
        "SITE_TAGLINE": settings.SITE_TAGLINE,
        "DEFAULT_META_TITLE": "KiddoPlay – Free Educational Games for Kids Ages 2–12",
        "DEFAULT_META_DESCRIPTION": (
            "Discover fun educational games for kids aged 2–12 on KiddoPlay. "
            "Learn maths, English, science, general knowledge, memory and problem-solving "
            "through interactive games."
        ),
        "DEFAULT_META_KEYWORDS": (
            "KiddoPlay, kids games, educational games, learning games, maths games, "
            "brain games, free kids games, online learning games."
        ),
    }
