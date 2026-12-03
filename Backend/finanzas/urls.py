from .views import CuentaViewSet, TipoMovimientoViewSet, MovimientoViewSet
from rest_framework.routers import DefaultRouter
from .Views.StatsView import StatsView 
from django.urls import path, include

router = DefaultRouter()
router.register("cuentas", CuentaViewSet)
router.register("tipos", TipoMovimientoViewSet)
router.register("movimientos", MovimientoViewSet)

urlpatterns = [
    path("stats/", StatsView),
    path("", include(router.urls)),
]