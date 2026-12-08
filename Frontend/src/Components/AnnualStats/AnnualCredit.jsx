
import {
    Wallet,
    TrendingDown,
    CreditCard,
    ShoppingBag,
    Landmark,
} from "lucide-react";

import formatCOP from "../../Services/utils";
import "./AnnualCredit.css";

export default function AnnualCredit({ credito }) {
    if (!credito) return null;

    const tarjeta = credito.tarjetas?.[0];

    const deuda = Number(credito.deuda_final) || 0;
    const cupoTotal = Number(tarjeta?.cupo_total) || 0;
    const cupoDisponible = Number(tarjeta?.cupo_disponible_estimado) || 0;

    const porcentajeUtilizado = cupoTotal > 0
        ? Math.min(Math.max((deuda / cupoTotal) * 100, 0), 100)
        : 0;

    const indicadores = [
        {
            label: "Deuda inicial",
            value: credito.deuda_inicial,
            icon: <Wallet size={17} />,
        },
        {
            label: "Compras del año",
            value: credito.compras_periodo,
            icon: <ShoppingBag size={17} />,
        },
        {
            label: "Pagos realizados",
            value: credito.pagos_periodo,
            icon: <TrendingDown size={17} />,
        },
        {
            label: "Cupo total",
            value: cupoTotal,
            icon: <Landmark size={17} />,
        },
    ];


    return (
        <section className="annual-credit">

            {/* SECCIÓN PRINCIPAL */}
            <div className="annual-credit__overview">

                {/* DEUDA Y TARJETA */}
                <div className="annual-credit__debt">
                    <div className="annual-credit__debt-top">
                        <div className="annual-credit__icon">
                            <CreditCard size={19} />
                        </div>

                        <span>{tarjeta?.nombre || "Tarjeta de crédito"}</span>
                    </div>

                    <div className="annual-credit__debt-main">
                        <strong className="annual-credit__debt-value">
                            {formatCOP(deuda)}
                        </strong>
                    </div>

                    <div className="annual-credit__debt-footer">
                        <span>Saldo pendiente</span>
                        <span>Al {credito.fecha_corte}</span>
                    </div>
                </div>

                {/* DETALLES Y UTILIZACIÓN */}
                <div className="annual-credit__details">

                    <div className="annual-credit__header">
                        <div>
                            <h3>Resumen de crédito</h3>
                            <p>Actividad y capacidad de financiación</p>
                        </div>
                    </div>

                    {/* INDICADORES */}
                    <div className="annual-credit__indicators">
                        {indicadores.map((item) => (
                            <div className="annual-credit__indicator" key={item.label}>
                                <div className="annual-credit__indicator-label">
                                    {item.icon}
                                    <span>{item.label}</span>
                                </div>

                                <strong>{formatCOP(item.value)}</strong>
                            </div>
                        ))}
                    </div>

                    {/* UTILIZACIÓN DEL CUPO */}
                    <div className="annual-credit__utilization">

                        <div className="annual-credit__utilization-heading">
                            <div>
                                <strong>Utilización de la tarjeta</strong>
                                <span>Cupo disponible: <strong>{formatCOP(cupoDisponible)}</strong></span>
                            </div>

                            <strong className="annual-credit__percentage">
                                {porcentajeUtilizado.toFixed(1)}%
                            </strong>
                        </div>

                        <div
                            className="annual-credit__progress"
                            role="progressbar"
                            aria-valuenow={porcentajeUtilizado}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-label="Porcentaje de cupo utilizado"
                        >
                            <div style={{ width: `${porcentajeUtilizado}%` }} />
                        </div>


                    </div>
                </div>
            </div>

        </section>
    );
}
