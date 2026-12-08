
import { formatPercentage } from "../../Services/utils";
import formatCOP from "../../Services/utils";

import "./AnnualResult.css";

export default function AnnualResult({ stats }) {
    const ingresos = Number(stats.ingresos?.total) || 0;
    const gastos = Number(stats.gastos?.total) || 0;
    const balance = Number(stats.balance) || 0;

    const balancePositivo = balance >= 0;

    const margenAhorro = ingresos > 0
        ? (balance / ingresos) * 100
        : 0;

    const tasaGastos = ingresos > 0
        ? (gastos / ingresos) * 100
        : 0;

    const coberturaGastos = gastos > 0
        ? ingresos / gastos
        : null;

    const mesCorte = stats.fecha_corte
        ? Number(stats.fecha_corte.split("-")[1])
        : new Date().getMonth() + 1;

    const meses = Math.max(1, Math.min(12, mesCorte));

    const promedioIngresos = ingresos / meses;
    const promedioGastos = gastos / meses;
    const promedioBalance = balance / meses;

    const formatRatio = (value) =>
        new Intl.NumberFormat("es-CO", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(value);

    const indicators = [
        {
            title: "Cobertura de gastos",
            value: coberturaGastos !== null
                ? `${formatRatio(coberturaGastos)}×`
                : "—",
            description: "Ingresos por peso gastado",
            color: "neutral",
        },
        {
            title: "Balance mensual",
            value: formatCOP(promedioBalance),
            description: "Promedio mensual",
            color: "neutral"
        },
        {
            title: "Ingreso mensual",
            value: formatCOP(promedioIngresos),
            description: "Promedio mensual",
            color: "positive",
        },
        {
            title: "Gasto mensual",
            value: formatCOP(promedioGastos),
            description: "Promedio mensual",
            color: "negative",
        },
    ];

    const porcentajeGastosVisual = Math.min(
        Math.max(tasaGastos, 0),
        100
    );

    const porcentajeBalanceVisual = balancePositivo
        ? Math.max(0, 100 - porcentajeGastosVisual)
        : 0;

    return (
        <section className="annual-result">

            {/* HEADER */}
            <header className="annual-result__header">
                <div className="annual-result__title">
                    <span>RESUMEN FINANCIERO</span>
                    <h3>Resultado anual {stats.anio}</h3>
                </div>

                <div className={`annual-result__status ${balancePositivo ? "positive" : "negative"}`}>
                    <i />
                    {balancePositivo ? "Superávit" : "Déficit"}
                </div>
            </header>

            {/* DISTRIBUCIÓN */}
            <div className="annual-result__distribution">

                <div className="annual-result__distribution-heading">
                    <div>
                        <span>Cómo se utilizó tu dinero</span>
                    </div>
                </div>

                <div className="annual-result__bar">
                    <div
                        className="expenses"
                        style={{ width: `${porcentajeGastosVisual}%` }}
                    />

                    {balancePositivo && (
                        <div
                            className="balance"
                            style={{ width: `${porcentajeBalanceVisual}%` }}
                        />
                    )}
                </div>

                {tasaGastos > 100 && (
                    <small className="annual-result__warning">
                        Tus gastos superaron el total de tus ingresos.
                    </small>
                )}

                <div className="annual-result__distribution-stats">

                    <div className="annual-distribution-stat expenses">

                        <span className="annual-distribution-stat__label">Gastos</span>
                        <strong>{formatPercentage(tasaGastos)}</strong>

                    </div>

                    <div className="annual-distribution-stat balance">
                        
                        <span className="annual-distribution-stat__label">Balance</span>
                        <strong>{formatPercentage(margenAhorro)}</strong>

                    </div>

                </div>

                

            </div>


            {/* INDICADORES */}
            <div className="annual-result__indicators">

                <div className="annual-result__indicators-heading">
                    <strong>Indicadores financieros</strong>
                    <span>Rendimiento del periodo</span>
                </div>

                <div className="annual-result__indicators-grid">
                    {indicators.map((item) => (
                        <div className="annual-indicator" key={item.title}>
                            <span>{item.title}</span>
                            <strong className={item.color}>{item.value}</strong>
                            <small>{item.description}</small>
                        </div>
                    ))}
                </div>

            </div>

        </section>
    );
}
