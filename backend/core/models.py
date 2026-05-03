from django.db import models
from django.conf import settings

class Announcement(models.Model):
    """Объявление для жителей"""
    title = models.CharField(max_length=200, verbose_name='Заголовок')
    content = models.TextField(verbose_name='Содержание')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Дата создания')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='Дата обновления')
    is_published = models.BooleanField(default=True, verbose_name='Опубликовано')

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Объявление'
        verbose_name_plural = 'Объявления'

    def __str__(self):
        return self.title


class Request(models.Model):
    """Заявка от жителя"""
    STATUS_CHOICES = [
        ('new', 'Новая'),
        ('in_progress', 'В работе'),
        ('completed', 'Выполнена'),
        ('cancelled', 'Отменена'),
    ]

    CATEGORY_CHOICES = [
        ('plumbing', 'Сантехника'),
        ('electrical', 'Электрика'),
        ('cleaning', 'Уборка'),
        ('repair', 'Ремонт'),
        ('other', 'Другое'),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='requests',
        verbose_name='Житель'
    )
    title = models.CharField(max_length=200, verbose_name='Краткое описание')
    description = models.TextField(verbose_name='Подробное описание')
    category = models.CharField(
        max_length=20,
        choices=CATEGORY_CHOICES,
        default='other',
        verbose_name='Категория'
    )
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='new',
        verbose_name='Статус'
    )
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Дата создания')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='Дата обновления')

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Заявка'
        verbose_name_plural = 'Заявки'

    def __str__(self):
        return f"Заявка #{self.id} от {self.user.username}"


class MeterReading(models.Model):
    """Показания счётчиков"""
    METER_TYPES = [
        ('hot', 'Горячая вода'),
        ('cold', 'Холодная вода'),
        ('electricity', 'Электричество'),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='meter_readings',
        verbose_name='Житель'
    )
    meter_type = models.CharField(max_length=20, choices=METER_TYPES, verbose_name='Тип счётчика')
    value = models.DecimalField(max_digits=10, decimal_places=2, verbose_name='Показание')
    date = models.DateField(auto_now_add=True, verbose_name='Дата передачи')
    is_confirmed = models.BooleanField(default=False, verbose_name='Подтверждено')

    class Meta:
        ordering = ['-date']
        verbose_name = 'Показание счётчика'
        verbose_name_plural = 'Показания счётчиков'

    def __str__(self):
        return f"{self.get_meter_type_display()}: {self.value} от {self.user.username}"


class CallLog(models.Model):
    """Журнал звонков (интеграция с телефонией)"""
    phone_number = models.CharField(max_length=15, verbose_name='Номер телефона')
    call_time = models.DateTimeField(auto_now_add=True, verbose_name='Время звонка')
    dtmf = models.CharField(max_length=10, blank=True, verbose_name='Нажатые клавиши')
    action = models.CharField(max_length=50, blank=True, verbose_name='Действие')
    result = models.CharField(max_length=100, blank=True, verbose_name='Результат')
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        verbose_name='Пользователь'
    )

    class Meta:
        ordering = ['-call_time']
        verbose_name = 'Запись звонка'
        verbose_name_plural = 'Журнал звонков'

    def __str__(self):
        return f"Звонок с {self.phone_number} в {self.call_time}"