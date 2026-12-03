from django.db import transaction
from django.db.models import Sum
from rest_framework import serializers
from .models import Cuenta, TipoMovimiento, Movimiento
from .Services.movimiento_service import get_flujo_cuenta

class CuentaSerializer(serializers.ModelSerializer):
    porcentaje_total = serializers.SerializerMethodField()
    porcentaje_disponible = serializers.SerializerMethodField()
    saldo = serializers.SerializerMethodField()

    class Meta:
        model = Cuenta
        fields = "__all__"

    def get_saldo(self, obj):
        return self.context["saldos"].get(obj.id, 0)

    def get_porcentaje_total(self, obj):
        total_global = self.context["total_global"]
        if total_global == 0:
            return 0

        saldo = self.context["saldos"].get(obj.id, 0)

        total_cuenta = saldo 

        return round((total_cuenta / total_global) * 100, 2)

    def get_porcentaje_disponible(self, obj):
        disponible_total = self.context["disponible_total"]
        if disponible_total == 0:
            return 0

        saldo = self.context["saldos"].get(obj.id, 0)

        return round((saldo / disponible_total) * 100, 2)


class CuentaDetailSerializer(serializers.ModelSerializer):

    saldo = serializers.SerializerMethodField()
    movimientos = serializers.SerializerMethodField()
    ingresos_total = serializers.SerializerMethodField()
    gastos_total = serializers.SerializerMethodField()
    mes_resumen = serializers.SerializerMethodField()
    impacto = serializers.SerializerMethodField()
    flujo_caja = serializers.SerializerMethodField()

    class Meta:
        model = Cuenta
        fields = [
            "id",
            "nombre",
            "saldo",
            "mes_resumen",
            "ingresos_total",
            "gastos_total",
            "impacto",
            "flujo_caja",
            "movimientos",
        ]

    def get_saldo(self, obj):
        return obj.saldo_actual()

    def get_movimientos(self, obj):
        movimientos = obj.movimientos.all().order_by("-fecha")
        return MovimientoSerializer(movimientos, many=True).data

    def _get_ultimo_mes(self, obj):
        ultimo_movimiento = obj.movimientos.order_by("-fecha").first()
    
        if not ultimo_movimiento:
            return None, None
    
        fecha = ultimo_movimiento.fecha
    
        return fecha.year, fecha.month

    def get_mes_resumen(self, obj):
        year, month = self._get_ultimo_mes(obj)

        if not year:
            return None

        return f"{month:02}/{year}"

    def get_ingresos_total(self, obj):
        year, month = self._get_ultimo_mes(obj)

        if not year:
            return 0

        return Movimiento.objects.filter(
            cuenta=obj,
            tipo__tipo="ingreso",
            fecha__year=year,
            fecha__month=month
        ).aggregate(total=Sum("monto"))["total"] or 0

    def get_gastos_total(self, obj):
        year, month = self._get_ultimo_mes(obj)

        if not year:
            return 0

        return Movimiento.objects.filter(
            cuenta=obj,
            tipo__tipo="gasto",
            fecha__year=year,
            fecha__month=month
        ).aggregate(total=Sum("monto"))["total"] or 0

    def get_flujo_caja(self, obj):
        return get_flujo_cuenta(obj)
    
    def get_impacto(self, obj):
        year, month = self._get_ultimo_mes(obj)

        if not year:
            return {
                "gastos": [],
                "ingresos": []
            }

        gastos = Movimiento.objects.filter(
            cuenta=obj,
            tipo__tipo="gasto",
            fecha__year=year,
            fecha__month=month
        ).values(
            "tipo__nombre"
        ).annotate(
            total=Sum("monto")
        ).order_by("-total")

        ingresos = Movimiento.objects.filter(
            cuenta=obj,
            tipo__tipo="ingreso",
            fecha__year=year,
            fecha__month=month
        ).values(
            "tipo__nombre"
        ).annotate(
            total=Sum("monto")
        ).order_by("-total")

        total_gastos = sum(item["total"] for item in gastos) or 1
        total_ingresos = sum(item["total"] for item in ingresos) or 1

        return {
            "gastos": [
                {
                    "nombre": item["tipo__nombre"],
                    "total": item["total"],
                    "porcentaje": round(item["total"] * 100 / total_gastos, 2)
                }
                for item in gastos
            ],
            "ingresos": [
                {
                    "nombre": item["tipo__nombre"],
                    "total": item["total"],
                    "porcentaje": round(item["total"] * 100 / total_ingresos, 2)
                }
                for item in ingresos
            ]
        }


class TipoMovimientoSerializer(serializers.ModelSerializer):

    class Meta:
        model = TipoMovimiento
        fields = "__all__"


class MovimientoSerializer(serializers.ModelSerializer):

    tipo_nombre = serializers.CharField(source="tipo.nombre", read_only=True)
    tipo_base = serializers.CharField(source="tipo.tipo", read_only=True)

    class Meta:
        model = Movimiento
        fields = ["id","cuenta","tipo","tipo_nombre","tipo_base","monto","descripcion","fecha"]

