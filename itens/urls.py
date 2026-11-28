from django.urls import path
from . import views

urlpatterns = [
    path('', views.index, name='index'),
    path("api/item/", views.item_list, name='item-list'),
    path("api/item/<int:item_id>/", views.item_detail, name='item-detail'),
]
