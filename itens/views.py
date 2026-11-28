from django.shortcuts import render
from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt
import json 

from .models import Item, Color, Tier

@csrf_exempt
def item_dict(item):
    return {
        'id': item.id,
        'name': item.name,
        'description': item.description,
        'color': item.color.name,
        'tier': {
            'number': item.tier.number,
            'price': item.tier.price
        }
    }

def item_list(request):
    if request.method == 'GET':
        color = request.GET.get('color')
        tier = request.GET.get('tier')
        items = Item.objects.all()

        if color:
            if not Color.objects.filter(name__iexact=color).exists():
                return JsonResponse({"erro": "A cor deve ser um nome valido"}, status=400)
            items = items.filter(color__name__iexact=color)

        if tier:
            if not Tier.objects.filter(number=tier).exists():
                return JsonResponse({"erro": "O tier deve ser um numero valido"}, status=400)
            items = items.filter(tier__number=tier)

        lista = [item_dict(item) for item in items]
        return JsonResponse({"item_list": lista})

    if request.method == 'POST':
        try:
            data = json.loads(request.body)
        except json.JSONDecodeError:
            return JsonResponse({"erro": "Corpo da requisicao invalido"}, status=400)
        
        for field in ['name', 'description', 'color', 'tier']:
            if field not in data:
                return JsonResponse({"erro": f"Campo '{field}' ausente"}, status=400)
        
        try:
            color = Color.objects.get(name__iexact=data['color'])
        except Color.DoesNotExist:
            return JsonResponse({"erro": "A cor deve ser um nome valido"}, status=400)
        
        try:
            tier = Tier.objects.get(number=data['tier'])
        except Tier.DoesNotExist:
            return JsonResponse({"erro": "O tier deve ser um numero valido"}, status=400)
        
        item = Item.objects.create(
            name=data['name'],
            description=data['description'],
            color=color,
            tier=tier
        )
        return JsonResponse(item_dict(item), status=201)
    
    return JsonResponse({"erro": "Metodo nao permitido"}, status=405)


def item_detail(request, item_id):
    try:
        item = Item.objects.get(id=item_id)
    except Item.DoesNotExist:
        return JsonResponse({"erro": "Item nao encontrado"}, status=404)

    if request.method == 'GET':
        return JsonResponse(item_dict(item))

    if request.method == 'PUT':
        try:
            data = json.loads(request.body)
        except json.JSONDecodeError:
            return JsonResponse({"erro": "JSON invalido"}, status=400)

        try:
            item.name = data.get('name', item.name)
            item.description = data.get('description', item.description)
            item.color = Color.objects.get(name__iexact=data.get('color', item.color.name))
            item.tier = Tier.objects.get(number=data.get('tier', item.tier.number))
        except (Color.DoesNotExist):
            return JsonResponse({"erro": "Cor invalido"}, status=400)
        except (Tier.DoesNotExist, ValueError, TypeError):
            return JsonResponse({"erro": "Tier invalido"}, status=400)

        item.save()
        return JsonResponse(item_dict(item))

    if request.method == 'DELETE':   
        item.delete()
        return HttpResponse(status=204)

    return JsonResponse({"erro": "Metodo nao permitido"}, status=405)
