from rest_framework import serializers
from .models import TarjetaCredito, CompraCredito, PagoCredito
from .Services.card_service import calcular_ciclo_actual, calcular_minimo_tarjeta
from finanzas.serializers import MovimientoSerializer
from finanzas.models import Cuenta

class TarjetaCreditoSerializer(serializers.ModelSerializer):

    deuda_actual = serializers.ReadOnlyField()
    cupo_disponible = serializers.ReadOnlyField()
    porcentaje_utilizado = serializers.ReadOnlyField()

    class Meta:
        model = TarjetaCredito
        fields = "__all__"


class PagoCreditoSerializer(serializers.ModelSerializer):

    cuenta = serializers.PrimaryKeyRelatedField(
        queryset=Cuenta.objects.all(),
        write_only=True
    )

    movimiento = MovimientoSerializer(read_only=True)

    class Meta:
        model = PagoCredito
        fields = [
            "id",
            "compra",
            "cuenta",
            "movimiento",
            "monto",
            "fecha",
        ]

        read_only_fields = [
            "id",
            "movimiento",
        ]


class CompraCreditoSerializer(serializers.ModelSerializer):

    tarjeta_nombre = serializers.CharField(
            source="tarjeta.nombre",
            read_only=True
        )
    
    tipo_nombre = serializers.CharField(
        source="tipo.nombre",
        read_only=True
    )

    total_pagado = serializers.ReadOnlyField()
    saldo_pendiente = serializers.ReadOnlyField()
    valor_cuota = serializers.ReadOnlyField()

    pagos = PagoCreditoSerializer(
        many=True,
        read_only=True
    )
    estado = serializers.ReadOnlyField()

    class Meta:
        model = CompraCredito
        fields = [
                    "id",
                    "tarjeta",
                    "tarjeta_nombre",
                    "tipo",
                    "tipo_nombre",
                    "monto",
                    "descripcion",
                    "fecha_compra",
                    "numero_cuotas",
                    "valor_cuota",
                    "total_pagado",
                    "saldo_pendiente",
                    "estado",
                    "pagos",
                ]


class CompraCreditoDetailSerializer(serializers.ModelSerializer):

    tarjeta_nombre = serializers.CharField(
        source="tarjeta.nombre",
        read_only=True
    )

    tipo_nombre = serializers.CharField(
        source="tipo.nombre",
        read_only=True
    )

    total_pagado = serializers.ReadOnlyField()
    saldo_pendiente = serializers.ReadOnlyField()
    valor_cuota = serializers.ReadOnlyField()

    pagos = PagoCreditoSerializer(
        many=True,
        read_only=True
    )

    class Meta:
        model = CompraCredito
        fields = [
            "id",
            "tarjeta",
            "tarjeta_nombre",
            "tipo",
            "tipo_nombre",
            "monto",
            "descripcion",
            "fecha_compra",
            "numero_cuotas",
            "valor_cuota",
            "total_pagado",
            "saldo_pendiente",
            "estado",
            "pagos",
        ]


class TarjetaCreditoDetailSerializer(serializers.ModelSerializer):

    deuda_actual = serializers.ReadOnlyField()
    cupo_disponible = serializers.ReadOnlyField()
    porcentaje_utilizado = serializers.ReadOnlyField()

    ciclo_actual = serializers.SerializerMethodField()
    proximo = serializers.SerializerMethodField()

    compras = CompraCreditoDetailSerializer(
        many=True,
        read_only=True
    )

    def get_ciclo_actual(self, obj):
        ciclo = calcular_ciclo_actual(obj)

        return {
            "inicio": ciclo["inicio"],
            "fin": ciclo["fin"],
            "dias_restantes": ciclo["dias_restantes"],
        }

    def get_proximo(self, obj):
            proximo = calcular_minimo_tarjeta(obj)
    
            return {
                "fecha": proximo["fecha"],
                "monto": proximo["monto"],
            }

    class Meta:
        model = TarjetaCredito
        fields = [
            "id",
            "nombre",
            "cupo_total",
            "cupo_disponible",
            "deuda_actual",
            "porcentaje_utilizado",
            "dia_corte",
            "dia_pago",
            "activa",
            "ciclo_actual",
            "proximo",
            "compras",
        ]