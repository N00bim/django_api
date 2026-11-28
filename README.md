# Item Vault — API de itens

Projeto Django para consultar e gerenciar itens de jogo. A página permite listar, filtrar por categoria e tier, buscar por ID, cadastrar, editar e excluir itens usando a API com `fetch`.

## Pré-requisitos

- Python 3.14 e pip. O projeto foi desenvolvido com Python 3.14.10 e Django 6.1.3.
- Git, para clonar o repositório.

## Como instalar e executar

1. Clone o repositório e entre na pasta:

   ```bash
   git clone https://github.com/N00bim/django_api.git
   cd django_api
   ```

2. Crie o ambiente virtual:

   ```bash
   python -m venv venv
   ```

3. Ative o ambiente virtual:

   Linux ou macOS:

   ```bash
   source venv/bin/activate
   ```

   Windows (Prompt de Comando):

   ```bat
   venv\Scripts\activate
   ```

   Windows (PowerShell):

   ```powershell
   .\venv\Scripts\Activate.ps1
   ```

4. Instale as dependências:

   ```bash
   python -m pip install -r requirements.txt
   ```

5. Aplique as migrações do banco:

   ```bash
   python manage.py migrate
   ```

6. Carregue os dados de exemplo:

   ```bash
   python manage.py populate
   ```

   O comando carrega 3 cores, 4 tiers e 12 itens de `itens/fixtures/dados.json` e configura o administrador de teste. Ele atualiza registros que já tenham os mesmos IDs e redefine a senha do usuário `admin`; portanto, execute-o com cuidado em um banco com alterações próprias. O repositório também contém `db.sqlite3` com dados de teste.

7. Inicie o servidor:

   ```bash
   python manage.py runserver
   ```

   Abra <http://127.0.0.1:8000/> no navegador. Para parar o servidor, pressione `Ctrl+C` no terminal.

## Administração

O painel está em <http://127.0.0.1:8000/admin/>. Depois de executar `populate`, use as credenciais de teste:

- Usuário: `admin`
- Senha: `admin`

Essa senha é apenas para o ambiente de estudo. Para criar outro usuário administrador, execute em outro terminal, com o ambiente virtual ativado:

```bash
python manage.py createsuperuser
```

Informe o nome de usuário, o e-mail e a senha solicitados pelo comando.

## Rotas da API

| Método | URL | Descrição | Respostas |
| --- | --- | --- | --- |
| GET | `/api/item/` | Lista os itens | 200 |
| POST | `/api/item/` | Cadastra um item | 201, 400 |
| GET | `/api/item/<id>/` | Busca um item pelo ID | 200, 404 |
| PUT | `/api/item/<id>/` | Altera um item | 200, 400, 404 |
| DELETE | `/api/item/<id>/` | Exclui um item | 204, 404 |

Para filtrar a lista, use os parâmetros `color` e `tier`, por exemplo: `/api/item/?color=Weapon&tier=1`. As categorias são `Weapon`, `Spirit` e `Vitality`; os tiers vão de 1 a 4.

Exemplo de JSON para cadastrar um item:

```json
{
  "name": "Novo item",
  "description": "Descrição do item",
  "color": "Weapon",
  "tier": 1
}
```

O preço é definido pelo tier cadastrado no banco. A resposta de exclusão bem-sucedida tem status 204 e não contém corpo.
