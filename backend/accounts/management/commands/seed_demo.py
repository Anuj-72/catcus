from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand


class Command(BaseCommand):
    help = "Create the demo account if it does not already exist."

    def handle(self, *args, **options):
        User = get_user_model()
        email = "andrewmartin@catcus.com"
        if User.objects.filter(email=email).exists():
            self.stdout.write(f"Demo user already exists: {email}")
            return

        User.objects.create_user(
            email=email,
            full_name="Andrew Martin",
            password="Password@12",
        )
        self.stdout.write(f"Created demo user: {email}")
