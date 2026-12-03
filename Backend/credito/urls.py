from .views import TarjetaCreditoViewSet, CompraCreditoViewSet, PagoCreditoViewSet
from rest_framework.routers import DefaultRouter
from django.urls import path, include

router = DefaultRouter()
router.register("TarjetaCredito", TarjetaCreditoViewSet)
router.register("ComprasCredito", CompraCreditoViewSet)
router.register("PagoCredito", PagoCreditoViewSet)

urlpatterns = [
    path("", include(router.urls)),
]