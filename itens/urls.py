from django.urls import path
from . import views

urlpatterns = [
path("api/item/", views.item_list),
path("api/item/<int:item_id>/", views.item_detail),
]
