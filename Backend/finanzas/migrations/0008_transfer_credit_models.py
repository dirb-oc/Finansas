
from django.db import migrations


class Migration(migrations.Migration):

    dependencies = [
        ("credito", "0001_transfer_credit_models"),
        ("finanzas", "0007_alter_movimiento_fecha"),
    ]

    operations = [
        migrations.SeparateDatabaseAndState(
            database_operations=[],
            state_operations=[
                migrations.DeleteModel(
                    name="PagoCredito",
                ),
                migrations.DeleteModel(
                    name="CompraCredito",
                ),
                migrations.DeleteModel(
                    name="TarjetaCredito",
                ),
            ],
        ),
    ]
