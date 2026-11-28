from django.core.management import call_command
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.db import transaction


class Command(BaseCommand):
    help = 'Carrega os dados de exemplo e configura o administrador de teste.'

    @transaction.atomic
    def handle(self, *args, **options):
        call_command('loaddata', 'dados', verbosity=options['verbosity'])
        usuario, _ = get_user_model().objects.get_or_create(username='admin')
        usuario.is_staff = True
        usuario.is_superuser = True
        usuario.is_active = True
        usuario.set_password('admin')
        usuario.save()
        self.stdout.write(self.style.SUCCESS('Administrador de teste configurado: admin / admin'))
