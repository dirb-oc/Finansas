from .serializers import *
from .models import *
from rest_framework import viewsets
from django.db.models import Sum

from .Services.movimiento_service import crear_movimiento, actualizar_movimiento

class CuentaViewSet(viewsets.ModelViewSet):
    queryset = Cuenta.objects.all()
    serializer_class = CuentaSerializer

    def get_serializer_class(self):
        if self.action == "retrieve":
            return CuentaDetailSerializer
        return CuentaSerializer

    def get_serializer_context(self):
        context = super().get_serializer_context()

        cuentas = Cuenta.objects.all()

        # 🔹 Saldos
        saldos = {c.id: c.saldo_actual() for c in cuentas}
        disponible_total = sum(saldos.values())

        total_global = disponible_total 

        context.update({
            "saldos": saldos,
            "disponible_total": disponible_total,
            "total_global": total_global,
        })

        return context

class TipoMovimientoViewSet(viewsets.ModelViewSet):

    queryset = TipoMovimiento.objects.all()
    serializer_class = TipoMovimientoSerializer

class MovimientoViewSet(viewsets.ModelViewSet):

    queryset = Movimiento.objects.select_related("cuenta","tipo").all()

    serializer_class = MovimientoSerializer

    def perform_create(self, serializer):

        crear_movimiento(
            cuenta=serializer.validated_data["cuenta"],
            tipo=serializer.validated_data["tipo"],
            monto=serializer.validated_data["monto"],
            descripcion=serializer.validated_data.get("descripcion", ""),
            fecha=serializer.validated_data.get("fecha")
        )

    def perform_update(self, serializer):

        actualizar_movimiento(
            movimiento=self.get_object(),
            cuenta=serializer.validated_data["cuenta"],
            tipo=serializer.validated_data["tipo"],
            monto=serializer.validated_data["monto"],
            descripcion=serializer.validated_data.get("descripcion",""),
            fecha=serializer.validated_data.get("fecha")
        )
