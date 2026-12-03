
import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):

    initial = True

    dependencies = [
        ("finanzas", "0007_alter_movimiento_fecha"),
    ]

    operations = [
        migrations.SeparateDatabaseAndState(
            database_operations=[],
            state_operations=[
                migrations.CreateModel(
                    name="TarjetaCredito",
                    fields=[
                        (
                            "id",
                            models.BigAutoField(
                                auto_created=True,
                                primary_key=True,
                                serialize=False,
                                verbose_name="ID",
                            ),
                        ),
                        ("nombre", models.CharField(max_length=100)),
                        (
                            "cupo_total",
                            models.DecimalField(
                                decimal_places=2,
                                max_digits=12,
                            ),
                        ),
                        ("dia_corte", models.PositiveSmallIntegerField()),
                        ("dia_pago", models.PositiveSmallIntegerField()),
                        ("activa", models.BooleanField(default=True)),
                    ],
                    options={
                        "db_table": "finanzas_tarjetacredito",
                    },
                ),
                migrations.CreateModel(
                    name="CompraCredito",
                    fields=[
                        (
                            "id",
                            models.BigAutoField(
                                auto_created=True,
                                primary_key=True,
                                serialize=False,
                                verbose_name="ID",
                            ),
                        ),
                        (
                            "monto",
                            models.DecimalField(
                                decimal_places=2,
                                max_digits=12,
                            ),
                        ),
                        ("descripcion", models.TextField(blank=True)),
                        ("fecha_compra", models.DateField()),
                        ("numero_cuotas", models.PositiveSmallIntegerField()),
                        (
                            "estado",
                            models.CharField(
                                choices=[
                                    ("pendiente", "Pendiente"),
                                    ("pagando", "Pagando"),
                                    ("saldada", "Saldada"),
                                ],
                                default="pendiente",
                                max_length=20,
                            ),
                        ),
                        (
                            "tipo",
                            models.ForeignKey(
                                limit_choices_to={"tipo": "gasto"},
                                on_delete=django.db.models.deletion.PROTECT,
                                to="finanzas.tipomovimiento",
                            ),
                        ),
                        (
                            "tarjeta",
                            models.ForeignKey(
                                on_delete=django.db.models.deletion.CASCADE,
                                related_name="compras",
                                to="credito.tarjetacredito",
                            ),
                        ),
                    ],
                    options={
                        "db_table": "finanzas_compracredito",
                    },
                ),
                migrations.CreateModel(
                    name="PagoCredito",
                    fields=[
                        (
                            "id",
                            models.BigAutoField(
                                auto_created=True,
                                primary_key=True,
                                serialize=False,
                                verbose_name="ID",
                            ),
                        ),
                        (
                            "monto",
                            models.DecimalField(
                                decimal_places=2,
                                max_digits=12,
                            ),
                        ),
                        ("fecha", models.DateField()),
                        (
                            "compra",
                            models.ForeignKey(
                                on_delete=django.db.models.deletion.CASCADE,
                                related_name="pagos",
                                to="credito.compracredito",
                            ),
                        ),
                        (
                            "movimiento",
                            models.OneToOneField(
                                blank=True,
                                null=True,
                                on_delete=django.db.models.deletion.PROTECT,
                                related_name="pago_credito",
                                to="finanzas.movimiento",
                            ),
                        ),
                    ],
                    options={
                        "db_table": "finanzas_pagocredito",
                    },
                ),
            ],
        ),
    ]
