from django.utils import timezone
from django.db import models
from django.db.models import Sum

class Cuenta(models.Model):

    nombre = models.CharField(max_length=100)

    def __str__(self):
        return self.nombre

    def saldo_actual(self):
        from .models import Movimiento

        ingresos = Movimiento.objects.filter(
            cuenta=self,
            tipo__tipo="ingreso"
        ).aggregate(total=Sum("monto"))["total"] or 0

        gastos = Movimiento.objects.filter(
            cuenta=self,
            tipo__tipo="gasto"
        ).aggregate(total=Sum("monto"))["total"] or 0

        inicial = Movimiento.objects.filter(
            cuenta=self,
            tipo__tipo="inicial"
        ).aggregate(total=Sum("monto"))["total"] or 0

        return ingresos + inicial - gastos

class TipoMovimiento(models.Model):

    TIPO_CHOICES = [
        ("ingreso", "Ingreso"),
        ("gasto", "Gasto"),
        ("inicial", "Monto inicial"),
    ]

    nombre = models.CharField(max_length=100)
    tipo = models.CharField(max_length=10,choices=TIPO_CHOICES)

    def __str__(self):
        return f"{self.nombre} ({self.tipo})"

class Movimiento(models.Model):

    cuenta = models.ForeignKey(Cuenta,on_delete=models.CASCADE,related_name="movimientos")
    tipo = models.ForeignKey(TipoMovimiento,on_delete=models.CASCADE)
    monto = models.DecimalField(max_digits=10,decimal_places=2)
    descripcion = models.TextField(blank=True)
    fecha = models.DateField(default=timezone.localdate)

    def __str__(self):
        return f"{self.tipo.nombre} - {self.monto}"
