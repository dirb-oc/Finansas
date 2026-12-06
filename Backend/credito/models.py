from django.db import models
from django.db.models import Sum


class TarjetaCredito(models.Model):

    nombre = models.CharField(max_length=100)
    cupo_total = models.DecimalField(max_digits=12,decimal_places=2)
    dia_corte = models.PositiveSmallIntegerField()
    dia_pago = models.PositiveSmallIntegerField()
    activa = models.BooleanField(default=True)

    @property
    def deuda_actual(self):
        return sum(
            compra.saldo_pendiente
            for compra in self.compras.all()
        )

    @property
    def cupo_disponible(self):
        return self.cupo_total - self.deuda_actual

    @property
    def porcentaje_utilizado(self):
        if self.cupo_total == 0:
            return 0

        return round((self.deuda_actual / self.cupo_total) * 100, 2)

    def __str__(self):
        return self.nombre

    class Meta:
        db_table = "finanzas_tarjetacredito"

# class HistorialCupoCredito(models.Model):

#     tarjeta = models.ForeignKey( TarjetaCredito, on_delete=models.CASCADE, related_name="historial_cupo" )
#     cupo = models.DecimalField( max_digits=12, decimal_places=2 )
#     fecha = models.DateField()

#     def __str__(self):
#         return f"{self.tarjeta.nombre} - ${self.cupo:,.0f}"

class CompraCredito(models.Model):

    tarjeta = models.ForeignKey( TarjetaCredito, on_delete=models.CASCADE, related_name="compras" )
    tipo = models.ForeignKey( "finanzas.TipoMovimiento", on_delete=models.PROTECT, limit_choices_to={"tipo": "gasto"} )
    monto = models.DecimalField( max_digits=12, decimal_places=2 )
    descripcion = models.TextField( blank=True )
    fecha_compra = models.DateField()
    numero_cuotas = models.PositiveSmallIntegerField()

    estado = models.CharField(
        max_length=20,
        choices=[
            ("pendiente", "Pendiente"),
            ("pagando", "Pagando"),
            ("saldada", "Saldada"),
        ],
        default="pendiente"
    )

    def __str__(self):
        monto = f"{self.monto:,.0f}".replace(",", ".")
        return f"{self.tipo.nombre} - ${monto}"

    @property
    def total_pagado(self):
        return self.pagos.aggregate(
            total=Sum("monto")
        )["total"] or 0

    @property
    def saldo_pendiente(self):
        return self.monto - self.total_pagado

    @property
    def valor_cuota(self):
        return self.monto / self.numero_cuotas

    class Meta:
        db_table = "finanzas_compracredito"

class PagoCredito(models.Model):

    compra = models.ForeignKey( CompraCredito, on_delete=models.CASCADE, related_name="pagos" )
    movimiento = models.OneToOneField( "finanzas.Movimiento", on_delete=models.PROTECT, related_name="pago_credito", null=True, blank=True )
    monto = models.DecimalField( max_digits=12, decimal_places=2 )
    fecha = models.DateField()

    def __str__(self):
        return f"Pago - ${self.monto}"

    class Meta:
        db_table = "finanzas_pagocredito"
