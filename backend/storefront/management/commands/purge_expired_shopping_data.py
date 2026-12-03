from django.contrib.sessions.models import Session
from django.core.management.base import BaseCommand
from django.utils import timezone

from storefront.models import Cart, Favorite


class Command(BaseCommand):
    help = "Delete carts and favorites belonging to missing or expired sessions."

    def handle(self, *args, **options):
        active_sessions = Session.objects.filter(
            expire_date__gt=timezone.now()
        ).values_list("session_key", flat=True)
        carts_deleted, _ = Cart.objects.exclude(
            session_key__in=active_sessions
        ).delete()
        favorites_deleted, _ = Favorite.objects.exclude(
            session_key__in=active_sessions
        ).delete()
        self.stdout.write(
            self.style.SUCCESS(
                f"Deleted {carts_deleted} expired carts and "
                f"{favorites_deleted} expired favorites."
            )
        )
