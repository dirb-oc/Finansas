from datetime import datetime, date
from decimal import Decimal

from django.utils import timezone

from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status

from ..models import Movimiento

from inversiones.Services.estadisticas_service import patrimonio_actual
from inversiones.Services.broker_service import estadisticas_rentabilidad_brokers
from inversiones.Services.CDT_service import resultado_cdts_periodo

from django.db.models import Sum, Q

from credito.models import ( CompraCredito, PagoCredito, TarjetaCredito, )


ZERO = Decimal("0")

EXCLUDE_NAMES = [
    "Inicio",
    "Transferencia",
    "Inversión",
    "Reintegro de inversión",
    "Venta de activo",
]


@api_view(["GET"])
def AnnualStatsView(request):

    ahora = timezone.localtime()

    try:
        anio = int(request.query_params.get("anio", ahora.year))
    except (ValueError, TypeError):
        return Response(
            {"error": "El año proporcionado no es válido."},
            status=status.HTTP_400_BAD_REQUEST
        )

    if anio < 1900 or anio > ahora.year:
        return Response(
            {"error": "El año solicitado no es válido."},
            status=status.HTTP_400_BAD_REQUEST
        )

    tz = timezone.get_current_timezone()

    inicio = timezone.make_aware( datetime(anio, 1, 1), tz )
    fin_anio = timezone.make_aware( datetime(anio + 1, 1, 1), tz )

    # Si el año está en curso, utilizar la fecha actual.
    fin = min(fin_anio, ahora)

    fecha_corte = min( ahora.date(), date(anio, 12, 31) )

    # Movimientos del período.
    movimientos = (
        Movimiento.objects
        .filter(
            fecha__gte=inicio,
            fecha__lt=fin,
        )
        .exclude(tipo__nombre__in=EXCLUDE_NAMES)
    )

    # Ingresos y gastos por categorías.
    ingresos_categorias = get_categorias_anuales(movimientos,"ingreso")
    gastos_categorias = get_categorias_anuales(movimientos,"gasto")

    # Resultados de brokers y CDT.
    brokers = estadisticas_rentabilidad_brokers( fecha_inicio=inicio, fecha_fin=fin, )

    costos_broker = brokers["costos_entrada_cop"] or ZERO

    resultado_cdt = resultado_cdts_periodo( inicio, fin ) or ZERO

    # Incorporar resultados adicionales a las categorías.
    if resultado_cdt > ZERO:
        ingresos_categorias.append({"nombre": "Resultado de CDT","monto": resultado_cdt,})

    elif resultado_cdt < ZERO:
        gastos_categorias.append({ "nombre": "Resultado de CDT", "monto": abs(resultado_cdt), })

    if costos_broker > ZERO:
        gastos_categorias.append({
        "nombre": "Costos de broker",
        "monto": costos_broker,
        })

    # Totales.
    ingresos = sum( (c["monto"] for c in ingresos_categorias), ZERO )

    gastos = sum( (c["monto"] for c in gastos_categorias), ZERO )

    balance = ingresos - gastos

    # Porcentajes de participación.
    ingresos_categorias = calcular_porcentajes( ingresos_categorias, ingresos )
    gastos_categorias = calcular_porcentajes( gastos_categorias, gastos )

    # Estadísticas de crédito
    credito = estadisticas_credito_periodo( fecha_inicio=date(anio, 1, 1), fecha_corte=fecha_corte, )
    inversiones = estadisticas_inversiones_periodo( fecha_inicio=date(anio, 1, 1), fecha_corte=fecha_corte, )
    evolucion = obtener_evolucion_anual(anio)

    return Response({
        "anio": anio,
        "fecha_corte": fecha_corte,

        "patrimonio": patrimonio_actual(),

        "ingresos": {
            "total": ingresos,
            "categorias": ingresos_categorias,
        },

        "gastos": {
            "total": gastos,
            "categorias": gastos_categorias,
        },

        "balance": balance,
        "credito": credito,
        "inversiones": inversiones,
        "evolucion": evolucion,
    })


def get_categorias_anuales(movimientos, tipo):

    categorias = (
        movimientos
        .filter(tipo__tipo=tipo)
        .values("tipo__nombre")
        .annotate(total=Sum("monto"))
        .order_by("-total")
    )

    return [
        {
            "nombre": categoria["tipo__nombre"],
            "monto": categoria["total"] or ZERO,
        }
        for categoria in categorias
    ]


def calcular_porcentajes(categorias, total):

    return [
        {
            "nombre": categoria["nombre"],
            "monto": categoria["monto"],
            "porcentaje": round(
                float(categoria["monto"] / total * 100), 1
            ) if total else 0,
        }
        for categoria in categorias
    ]


def estadisticas_credito_periodo(fecha_inicio, fecha_corte):

    # 1. Compras acumuladas hasta la fecha de corte.
    compras_acumuladas = CompraCredito.objects.filter(
        fecha_compra__lte=fecha_corte
    ).aggregate(
        total=Sum("monto")
    )["total"] or ZERO

    # 2. Pagos acumulados hasta la fecha de corte.
    pagos_acumulados = PagoCredito.objects.filter(
        fecha__lte=fecha_corte,
        compra__fecha_compra__lte=fecha_corte,
    ).aggregate(
        total=Sum("monto")
    )["total"] or ZERO

    # 3. Deuda inicial del período.
    compras_iniciales = CompraCredito.objects.filter(
        fecha_compra__lt=fecha_inicio
    ).aggregate(
        total=Sum("monto")
    )["total"] or ZERO

    pagos_iniciales = PagoCredito.objects.filter(
        fecha__lt=fecha_inicio,
        compra__fecha_compra__lt=fecha_inicio,
    ).aggregate(
        total=Sum("monto")
    )["total"] or ZERO

    deuda_inicial = compras_iniciales - pagos_iniciales

    # 4. Compras realizadas durante el período.
    compras_periodo = CompraCredito.objects.filter(
        fecha_compra__gte=fecha_inicio,
        fecha_compra__lte=fecha_corte,
    ).aggregate(
        total=Sum("monto")
    )["total"] or ZERO

    # 5. Pagos realizados durante el período.
    pagos_periodo = PagoCredito.objects.filter(
        fecha__gte=fecha_inicio,
        fecha__lte=fecha_corte,
        compra__fecha_compra__lte=fecha_corte,
    ).aggregate(
        total=Sum("monto")
    )["total"] or ZERO

    # 6. Deuda final.
    deuda_final = compras_acumuladas - pagos_acumulados

    # 7. Información individual de cada tarjeta.
    
    # Información individual de cada tarjeta.
    tarjetas = TarjetaCredito.objects.prefetch_related(
        "compras__pagos"
    ).filter(
        compras__fecha_compra__lte=fecha_corte
    ).distinct()

    detalle_tarjetas = []

    for tarjeta in tarjetas:

        compras = ZERO
        pagos = ZERO

        for compra in tarjeta.compras.all():

            # Ignorar compras posteriores al cierre.
            if compra.fecha_compra > fecha_corte:
                continue

            compras += compra.monto

            pagos += sum(
                (
                    pago.monto
                    for pago in compra.pagos.all()
                    if pago.fecha <= fecha_corte
                ),
                ZERO
            )

    deuda = compras - pagos
    cupo = tarjeta.cupo_total

    detalle_tarjetas.append({
        "id": tarjeta.id,
        "nombre": tarjeta.nombre,
        "cupo_total": cupo,
        "deuda": deuda,
        "cupo_disponible_estimado": cupo - deuda,
        "porcentaje_utilizado": (
            round(float(deuda / cupo * 100), 2)
            if cupo else 0
        ),
    })


    detalle_tarjetas = []

    for tarjeta in tarjetas:

        compras = ZERO
        pagos = ZERO
    
        for compra in tarjeta.compras.all():
        
            if compra.fecha_compra > fecha_corte:
                continue
            
            compras += compra.monto
    
            pagos += sum(
                (
                    pago.monto
                    for pago in compra.pagos.all()
                    if pago.fecha <= fecha_corte
                ),
                ZERO
            )
    
        deuda = compras - pagos
        cupo = tarjeta.cupo_total
    
        detalle_tarjetas.append({
            "id": tarjeta.id,
            "nombre": tarjeta.nombre,
            "cupo_total": cupo,
            "deuda": deuda,
            "cupo_disponible_estimado": cupo - deuda,
            "porcentaje_utilizado": (
                round(float(deuda / cupo * 100), 2)
                if cupo else 0
            ),
        })
    
    return {
        "fecha_corte": fecha_corte,

        "deuda_inicial": deuda_inicial,
        "compras_periodo": compras_periodo,
        "pagos_periodo": pagos_periodo,
        "deuda_final": deuda_final,

        "tarjetas": detalle_tarjetas,
    }



from datetime import date, datetime
from decimal import Decimal
from collections import defaultdict

from django.utils import timezone

from inversiones.models import CDT, Broker, OperacionActivo
from inversiones.Services.broker_service import calcular_estadisticas_broker


ZERO = Decimal("0")


def normalizar_fecha(fecha):
    if fecha is None:
        return None

    if isinstance(fecha, datetime):
        if timezone.is_aware(fecha):
            return timezone.localtime(fecha).date()

        return fecha.date()

    return fecha


def fecha_cierre_cdt(cdt):

    # Priorizar la fecha de cierre registrada.
    if cdt.fecha_cierre:
        return cdt.fecha_cierre

    # Si no existe, utilizar la fecha del movimiento de reintegro.
    if cdt.movimiento_reintegro:
        return normalizar_fecha(
            cdt.movimiento_reintegro.fecha
        )

    return None


def estadisticas_cdt_periodo(fecha_inicio, fecha_corte):

    cdts = CDT.objects.select_related(
        "movimiento_inversion",
        "movimiento_reintegro",
    ).filter(
        fecha_inicio__lte=fecha_corte
    )

    aperturas = 0
    cierres = 0
    abiertos = 0
    vencidos = 0
    capital_abierto = ZERO

    for cdt in cdts:

        fecha_cierre = fecha_cierre_cdt(cdt)

        # CDT abiertos durante el año consultado.
        if fecha_inicio <= cdt.fecha_inicio <= fecha_corte:
            aperturas += 1

        # Cierres realizados durante el período.
        if (
            fecha_cierre
            and fecha_inicio <= fecha_cierre <= fecha_corte
        ):
            cierres += 1

        # No existía todavía en la fecha consultada.
        if cdt.fecha_inicio > fecha_corte:
            continue

        # Cerrado antes o en la fecha de corte.
        if fecha_cierre and fecha_cierre <= fecha_corte:
            continue

        # Ya alcanzó su vencimiento.
        if cdt.fecha_vencimiento <= fecha_corte:
            vencidos += 1
            continue

        # Sigue abierto al cierre del período.
        abiertos += 1

        capital_abierto += (
            cdt.movimiento_inversion.monto or ZERO
        )

    return {
        "aperturas": aperturas,
        "cierres": cierres,
        "abiertos": abiertos,
        "vencidos": vencidos,
        "capital_abierto": capital_abierto,
    }


def estadisticas_renta_variable_periodo(fecha_corte):

    activos_por_ticker = {}

    capital_activos = ZERO
    capital_efectivo = ZERO

    detalle_brokers = []

    # No excluir brokers inactivos: pueden tener posiciones
    # históricas que siguen siendo relevantes.
    brokers = Broker.objects.all().prefetch_related("monedas")

    for broker in brokers:

        estadisticas = calcular_estadisticas_broker(
            broker=broker,
            fecha_corte=fecha_corte,
        )

        capital_activos += (
            estadisticas["capital_historico_activos_cop"]
        )

        capital_efectivo += (
            estadisticas["capital_historico_efectivo_cop"]
        )

        activos_broker = []

        for posicion in estadisticas["activos"]:

            ticker = posicion["ticker"]
            cantidad = posicion["cantidad"]

            # No mostrar posiciones completamente vendidas.
            if cantidad <= ZERO:
                continue

            activo = activos_por_ticker.setdefault(
                ticker,
                {
                    "ticker": ticker,
                    "cantidad": ZERO,
                    "capital_invertido_cop": ZERO,
                    "capital_invertido": ZERO,
                    "moneda": posicion["moneda"],
                }
            )

            activo["cantidad"] += cantidad

            activo["capital_invertido"] += (
                posicion["capital_invertido"]
            )

            activo["capital_invertido_cop"] += (
                posicion["capital_invertido_cop"]
            )

            activos_broker.append({
                "ticker": ticker,
                "cantidad": cantidad,
                "capital_invertido_cop": (
                    posicion["capital_invertido_cop"]
                ),
            })

        detalle_brokers.append({
            "nombre": broker.nombre,
            "capital_activos_cop": (
                estadisticas["capital_historico_activos_cop"]
            ),
            "capital_efectivo_cop": (
                estadisticas["capital_historico_efectivo_cop"]
            ),
            "capital_total_cop": (
                estadisticas["capital_historico_total_cop"]
            ),
            "activos": activos_broker,
        })

    activos = []

    for ticker, posicion in activos_por_ticker.items():

        activo_modelo = (
            OperacionActivo.objects
            .filter(
                activo__ticker=ticker,
                fecha__lte=fecha_corte,
            )
            .select_related("activo")
            .first()
        )

        activos.append({
            **posicion,
            "nombre": (
                activo_modelo.activo.nombre
                if activo_modelo else ticker
            ),
            "tipo": (
                activo_modelo.activo.tipo
                if activo_modelo else None
            ),
        })

    activos.sort(
        key=lambda activo: activo["capital_invertido_cop"],
        reverse=True
    )

    return {
        "capital_activos_cop": capital_activos,
        "capital_efectivo_cop": capital_efectivo,
        "capital_total_cop": capital_activos + capital_efectivo,
        "cantidad_activos": len(activos),
        "activos": activos,
        "brokers": detalle_brokers,
    }


def estadisticas_inversiones_periodo(fecha_inicio, fecha_corte):

    return {
        "cdt": estadisticas_cdt_periodo(
            fecha_inicio,
            fecha_corte,
        ),

        "renta_variable": estadisticas_renta_variable_periodo(
            fecha_corte
        ),
    }



from datetime import date
from decimal import Decimal

from django.db.models import Sum

from inversiones.models import (
    CDT,
    Broker,
    Moneda,
    Activo,
    PrecioActivo,
    CotizacionMoneda,
)

from inversiones.Services.broker_service import (
    calcular_estadisticas_broker,
)


MESES = [
    "Ene", "Feb", "Mar", "Abr",
    "May", "Jun", "Jul", "Ago",
    "Sep", "Oct", "Nov", "Dic",
]


def ultimo_dia_mes(anio, mes):
    from calendar import monthrange

    return date(anio, mes, monthrange(anio, mes)[1])


def obtener_cotizacion(moneda, fecha_corte):
    """
    Última cotización disponible hasta la fecha indicada.
    Si no existe ninguna, devuelve None.
    """

    if moneda.codigo == "COP":
        return Decimal("1")

    cotizacion = (
        CotizacionMoneda.objects
        .filter(
            moneda=moneda,
            fecha__lte=fecha_corte
        )
        .order_by("-fecha")
        .first()
    )

    return cotizacion.valor if cotizacion else None


def obtener_precio_activo(activo, fecha_corte):
    """
    Último precio disponible del activo hasta la fecha indicada.
    """

    precio = (
        PrecioActivo.objects
        .filter(
            activo=activo,
            fecha__lte=fecha_corte
        )
        .order_by("-fecha")
        .first()
    )

    return precio.precio if precio else None


def obtener_valor_broker(fecha_corte):
    total = Decimal("0")

    brokers = Broker.objects.all()

    for broker in brokers:

        estadisticas = calcular_estadisticas_broker(
            broker,
            fecha_corte
        )

        # Nivel 1: efectivo por moneda
        for efectivo in estadisticas["efectivo"]:

            moneda = Moneda.objects.get(
                codigo=efectivo["moneda"]
            )

            cotizacion = obtener_cotizacion(
                moneda,
                fecha_corte
            )

            if cotizacion is None:
                continue

            total += (
                Decimal(str(efectivo["efectivo"]))
                * cotizacion
            )

        # Nivel 2: activos por precio y moneda
        for posicion in estadisticas["activos"]:

            cantidad = Decimal(str(posicion["cantidad"]))

            if cantidad <= 0:
                continue

            activo = Activo.objects.select_related(
                "moneda"
            ).get(pk=posicion["activo_id"])

            precio = obtener_precio_activo(
                activo,
                fecha_corte
            )

            cotizacion = obtener_cotizacion(
                activo.moneda,
                fecha_corte
            )

            if precio is None or cotizacion is None:
                continue

            total += cantidad * precio * cotizacion

    return total



def obtener_valor_cdt(fecha_corte):
    total = Decimal("0")

    cdts = CDT.objects.filter(
        fecha_inicio__lte=fecha_corte
    ).select_related(
        "movimiento_inversion",
        "movimiento_reintegro",
    )

    for cdt in cdts:

        fecha_cierre = cdt.fecha_cierre

        if not fecha_cierre and cdt.movimiento_reintegro:
            fecha_cierre = cdt.movimiento_reintegro.fecha

            if hasattr(fecha_cierre, "date"):
                fecha_cierre = fecha_cierre.date()

        if fecha_cierre and fecha_cierre <= fecha_corte:
            continue

        if cdt.fecha_vencimiento <= fecha_corte:
            continue

        total += Decimal(
            str(cdt.movimiento_inversion.monto)
        )

    return total



def obtener_evolucion_anual(anio):

    evolucion = []

    for mes in range(1, 13):

        fecha_corte = ultimo_dia_mes(anio, mes)

        cuentas = obtener_saldo_cuentas_historico(
            fecha_corte
        )

        inversiones = obtener_valor_cdt(
            fecha_corte
        )

        broker = obtener_valor_broker(
            fecha_corte
        )

        evolucion.append({
            "mes": MESES[mes - 1],
            "cuentas": cuentas,
            "inversiones": inversiones,
            "broker": broker,
        })

    return evolucion



from django.db.models import Sum, Case, When, F, DecimalField, Value
from django.db.models.functions import Coalesce


def obtener_saldo_cuentas_historico(fecha_corte):

    saldo = (
        Movimiento.objects
        .filter(fecha__lte=fecha_corte)
        .aggregate(
            total=Coalesce(
                Sum(
                    Case(
                        When(tipo__tipo__in=["ingreso", "inicial"],
                             then=F("monto")),
                        When(tipo__tipo="gasto",
                             then=-F("monto")),
                        default=Value(0),
                        output_field=DecimalField(
                            max_digits=18,
                            decimal_places=2
                        ),
                    )
                ),
                Value(0),
                output_field=DecimalField(
                    max_digits=18,
                    decimal_places=2
                )
            )
        )
    )

    return saldo["total"]
