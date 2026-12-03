from .serializers import *
from .models import *
from .Services.pago_service import realizar_pago_credito, editar_pago_credito
from .Services.compra_service import crear_compra_credito, editar_compra_credito
from rest_framework import viewsets


class TarjetaCreditoViewSet(viewsets.ModelViewSet):

    queryset = TarjetaCredito.objects.all().order_by("nombre")

    serializer_class = TarjetaCreditoSerializer

    def get_serializer_class(self):

        if self.action == "retrieve":
            return TarjetaCreditoDetailSerializer

        return TarjetaCreditoSerializer


class CompraCreditoViewSet(viewsets.ModelViewSet):

    queryset = (
        CompraCredito.objects
        .select_related("tarjeta", "tipo")
        .order_by("-fecha_compra")
    )

    serializer_class = CompraCreditoSerializer

    def perform_create(self, serializer):

        crear_compra_credito(
            **serializer.validated_data
        )

    def perform_update(self, serializer): 

        editar_compra_credito( 
            compra=self.get_object(), 
            **serializer.validated_data
        )


class PagoCreditoViewSet(viewsets.ModelViewSet):

    queryset = PagoCredito.objects.select_related(
        "compra",
        "movimiento",
        "movimiento__cuenta",
        "compra__tarjeta"
    )

    serializer_class = PagoCreditoSerializer

    def perform_create(self, serializer):

        realizar_pago_credito(
            **serializer.validated_data
        )

    def perform_update(self, serializer):

        pago = self.get_object()

        editar_pago_credito(
            pago=pago,
            cuenta=pago.movimiento.cuenta,
            monto=serializer.validated_data["monto"],
            fecha=serializer.validated_data["fecha"],
        )