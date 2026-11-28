from django.db import models

class Color(models.Model):
    name = models.CharField(max_length=100)

    def __str__(self):
        return self.name

class Tier(models.Model): 
    number = models.IntegerField() 
    price = models.IntegerField() 
    def __str__(self): 
        return f"{self.number} ({self.price})"



class Item(models.Model):
    name = models.CharField(max_length=100)
    description = models.TextField()
    color = models.ForeignKey(Color, on_delete=models.CASCADE)
    tier = models.ForeignKey(Tier, on_delete=models.CASCADE)

    def __str__(self):
        return self.name