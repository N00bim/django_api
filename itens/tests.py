import json

from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.test import TestCase

from .models import Color, Item, Tier


class ValidacaoItemTests(TestCase):
    def setUp(self):
        self.color = Color.objects.create(name='Weapon')
        self.tier = Tier.objects.create(number=1, price=800)
        self.item = Item.objects.create(name='Item', description='Descrição', color=self.color, tier=self.tier)
        self.dados = {'name': 'Item', 'description': 'Descrição', 'color': 'Weapon', 'tier': 1}

    def test_post_rejeita_campos_vazios_ou_ausentes(self):
        for campo in self.dados:
            for valor in ['', '   ', None]:
                with self.subTest(campo=campo, valor=valor):
                    dados = self.dados.copy()
                    dados[campo] = valor
                    resposta = self.client.post('/api/item/', json.dumps(dados), content_type='application/json')
                    self.assertEqual(resposta.status_code, 400)
                    self.assertIn(campo, resposta.json()['erro'])
            dados = self.dados.copy()
            del dados[campo]
            resposta = self.client.post('/api/item/', json.dumps(dados), content_type='application/json')
            self.assertEqual(resposta.status_code, 400)

    def test_put_rejeita_campo_vazio_sem_alterar_item(self):
        resposta = self.client.put(f'/api/item/{self.item.id}/', json.dumps({'name': '  '}), content_type='application/json')
        self.assertEqual(resposta.status_code, 400)
        self.item.refresh_from_db()
        self.assertEqual(self.item.name, 'Item')


class PopulateTests(TestCase):
    def test_populate_cria_dados_e_admin_e_pode_ser_repetido(self):
        call_command('populate', verbosity=0)
        call_command('populate', verbosity=0)
        admin = get_user_model().objects.get(username='admin')
        self.assertTrue(admin.is_superuser and admin.is_staff and admin.check_password('admin'))
        self.assertEqual(Item.objects.count(), 12)
