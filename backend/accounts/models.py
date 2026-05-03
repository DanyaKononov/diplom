from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    phone = models.CharField(max_length=15, unique=True)
    apartment = models.CharField(max_length=10, blank=True)

    def __str__(self):
        return f"{self.username} - {self.phone}"