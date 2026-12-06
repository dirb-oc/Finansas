import { useEffect, useState } from "react";
import { Wallet, TrendingUp, TrendingDown, PiggyBank, CreditCard, Landmark, Layers3, ArrowUpRight, ArrowDownRight, } from "lucide-react";

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from "recharts";

import { ShoppingBag, } from "lucide-react";


import { getAnnualStats } from "../controllers/statsController";
import SummaryCards from "../Components/SummaryCards";
import formatCOP from "../Services/utils";
import BackFooter from "../Components/BackFooter"



import "../AnnualStats.css";


function SectionHeading({ title, subtitle }) {
    return (
        <div className="heading">
            <div>
                <h2>{title}</h2>
                <p>{subtitle}</p>
            </div>
        </div>
    );
}




export default function AnnualStats() {
    const [anio, setAnio] = useState(new Date().getFullYear());
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        let active = true;

        setLoading(true);
        setError(null);

        getAnnualStats(anio)
            .then((data) => {
                if (active) setStats(data);
            })
            .catch(() => {
                if (active) setError("No fue posible cargar las estadísticas del año.");
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [anio]);

    const anioActual = new Date().getFullYear();

    const years = Array.from(
        { length: Math.max(anioActual - 2020 + 1, 1) },
        (_, index) => anioActual - index
    );

    if (loading && !stats) {
        return <p className="loading">Cargando estadísticas anuales...</p>;
    }

    if (error && !stats) {
        return <p className="loading">{error}</p>;
    }

    if (!stats) return null;

    const cards = [
        {
            key: "patrimonio",
            title: "Patrimonio",
            icon: <PiggyBank size={20} />,
            value: formatCOP(stats.patrimonio),
        },
        {
            key: "income",
            title: "Ingresos del año",
            icon: <TrendingUp size={20} />,
            value: formatCOP(stats.ingresos.total),
        },
        {
            key: "expense",
            title: "Gastos del año",
            icon: <TrendingDown size={20} />,
            value: formatCOP(stats.gastos.total),
        },
        {
            key: "income",
            title: "Balance anual",
            icon: <Wallet size={20} />,
            value: `${stats.balance >= 0 ? "+" : "-"}${formatCOP(Math.abs(Number(stats.balance) || 0))}`,
            negative: stats.balance < 0,
        },
    ];


const evolucionDemo = [
  { mes: "Ene", cuentas: 2500000, inversiones: 3000000, broker: 1500000 },
  { mes: "Feb", cuentas: 2700000, inversiones: 3000000, broker: 1650000 },
  { mes: "Mar", cuentas: 2600000, inversiones: 3500000, broker: 1800000 },
  { mes: "Abr", cuentas: 2900000, inversiones: 3500000, broker: 2100000 },
  { mes: "May", cuentas: 3100000, inversiones: 4000000, broker: 2200000 },
  { mes: "Jun", cuentas: 2800000, inversiones: 4000000, broker: 2500000 },
  { mes: "Jul", cuentas: 3200000, inversiones: 4500000, broker: 2700000 },
  { mes: "Ago", cuentas: 3000000, inversiones: 4500000, broker: 2900000 },
  { mes: "Sep", cuentas: 3400000, inversiones: 5000000, broker: 3100000 },
  { mes: "Oct", cuentas: 3600000, inversiones: 5000000, broker: 3500000 },
  { mes: "Nov", cuentas: 3300000, inversiones: 5500000, broker: 3800000 },
  { mes: "Dic", cuentas: 4000000, inversiones: 5500000, broker: 4200000 },
];

    return (
        <div className="General">
            <div className="annual-title-row">
                <div>
                    <h1 className="title">Estadísticas anuales</h1>
                    <p className="subtitle">
                        Resumen financiero · {stats.anio}
                        {stats.fecha_corte && ` · Corte al ${stats.fecha_corte}`}
                    </p>
                </div>

                <div className="annual-year-selector">
                    <label htmlFor="annual-year">Año</label>
                    <select
                        id="annual-year"
                        value={anio}
                        onChange={(e) => setAnio(Number(e.target.value))}
                    >
                        {years.map((year) => (
                            <option key={year} value={year}>
                                {year}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="divisor" />

            {error && <p className="annual-error">{error}</p>}

            <SummaryCards
                cards={cards}
                ariaLabel="Resumen financiero anual"
            />

            <SectionHeading
                title="Distribución de ingresos y gastos"
                subtitle="Origen de tus ingresos y destino de tus gastos durante el año."
            />

            <AnnualCategories
                ingresos={stats.ingresos}
                gastos={stats.gastos}
            />

            <SectionHeading
                title="Resultado del año"
                subtitle="Indicadores de eficiencia, gastos y capacidad de ahorro."
            />

            <AnnualResult stats={stats} />
            <SectionHeading
                title="Crédito y endeudamiento"
                subtitle="Evolución de tus obligaciones, compras y pagos durante el año."
            />

            <AnnualCredit credito={stats.credito} />

            <SectionHeading
                title="Inversiones"
                subtitle="Distribución de capital y evolución de tus posiciones."
            />

            <AnnualInvestments inversiones={stats.inversiones} />

            <SectionHeading
                title="Evolución anual"
                subtitle="Distribución de tu patrimonio durante el año."
            />

            <AnnualEvolution evolucion={stats.evolucion} />

            <BackFooter />
        </div>
    );
}





import DonutChart from "../Components/Stats/DonutChart";

function CategoryPanel({ title, data, total, type }) {
    const categories = (data || []).map(item => ({
        name: item.nombre,
        value: Number(item.monto),
        percentage: Number(item.porcentaje),
    }));

    return (
        <div className={`annual-category annual-category--${type}`}>
            <div className="annual-category__header">
                <div>
                    <h3>{title}</h3>
                    <p>Distribución por categoría</p>
                </div>
            </div>

            <DonutChart
                data={categories}
                type={type}
                totalValue={Number(total)}
                showLegend
            />
        </div>
    );
}

function AnnualCategories({ ingresos, gastos }) {
    return (
        <div className="annual-categories">
            <CategoryPanel
                title="Ingresos"
                data={ingresos?.categorias}
                total={ingresos?.total}
                type="ingresos"
            />

            <CategoryPanel
                title="Gastos"
                data={gastos?.categorias}
                total={gastos?.total}
                type="gastos"
            />
        </div>
    );
}


import { formatPercentage } from "../Services/utils";

function AnnualResult({ stats }) {
    const ingresos = Number(stats.ingresos?.total) || 0;
    const gastos = Number(stats.gastos?.total) || 0;
    const balance = Number(stats.balance) || 0;

    const balancePositivo = balance >= 0;
    const margenAhorro = ingresos > 0 ? (balance / ingresos) * 100 : 0;
    const tasaGastos = ingresos > 0 ? (gastos / ingresos) * 100 : 0;
    const coberturaGastos = gastos > 0 ? ingresos / gastos : null;

    // Meses incluidos hasta la fecha de corte.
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
            title: "Margen de ahorro",
            value: formatPercentage(margenAhorro),
            description: "Balance sobre ingresos",
            color: balancePositivo ? "positive" : "negative",
        },
        {
            title: "Tasa de gastos",
            value: formatPercentage(tasaGastos),
            description: "Gastos sobre ingresos",
            color: "negative",
        },
        {
            title: "Cobertura de gastos",
            value: coberturaGastos !== null
                ? `${formatRatio(coberturaGastos)}×`
                : "—",
            description: "Ingresos por cada peso gastado",
            color: "neutral",
        },
        {
            title: "Balance mensual promedio",
            value: formatCOP(promedioBalance),
            description: `Promedio de ${meses} ${meses === 1 ? "mes" : "meses"}`,
            color: balancePositivo ? "positive" : "negative",
        },
        {
            title: "Ingreso mensual promedio",
            value: formatCOP(promedioIngresos),
            description: `Ingresos / ${meses} meses`,
            color: "neutral",
        },
        {
            title: "Gasto mensual promedio",
            value: formatCOP(promedioGastos),
            description: `Gastos / ${meses} meses`,
            color: "neutral",
        },
    ];

    const porcentajeGastosVisual = Math.min(Math.max(tasaGastos, 0), 100);
    const porcentajeBalanceVisual = balancePositivo ? Math.max(0, 100 - porcentajeGastosVisual) : 0;

    return (
        <div className="annual-result">
            <div className="annual-result__main">
                <div className="annual-result__heading">
                    <div>
                        <span>Resultado financiero</span>
                        <h3>Balance de {stats.anio}</h3>
                    </div>

                    <span className={`annual-result__status ${balancePositivo ? "positive" : "negative"}`}>
                        {balancePositivo ? "Superávit" : "Déficit"}
                    </span>
                </div>

                <strong className={`annual-result__balance ${balancePositivo ? "positive" : "negative"}`}>
                    {balancePositivo ? "+" : "-"}
                    {formatCOP(Math.abs(balance))}
                </strong>

                <p className="annual-result__description">
                    {balancePositivo
                        ? "Tus ingresos superaron tus gastos durante este periodo."
                        : "Tus gastos superaron tus ingresos durante este periodo."}
                </p>

                <div className="annual-result__totals">
                    <div>
                        <span>Ingresos</span>
                        <strong>{formatCOP(ingresos)}</strong>
                    </div>

                    <div>
                        <span>Gastos</span>
                        <strong>{formatCOP(gastos)}</strong>
                    </div>
                </div>
            </div>

            <div className="annual-result__indicators">
                {indicators.map((item) => (
                    <div className="annual-indicator" key={item.title}>
                        <span>{item.title}</span>
                        <strong className={item.color}>
                            {item.value}
                        </strong>
                        <small>{item.description}</small>
                    </div>
                ))}
            </div>

            <div className="annual-result__distribution">
                <div className="annual-result__distribution-heading">
                    <strong>Distribución de ingresos</strong>
                    <span>¿A dónde fue tu dinero?</span>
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

                <div className="annual-result__legend">
                    <span>
                        <i className="expenses" />
                        Gastos · {formatPercentage(tasaGastos)}
                    </span>

                    <span>
                        <i className="balance" />
                        Balance · {formatPercentage(margenAhorro)}
                    </span>
                </div>

                {tasaGastos > 100 && (
                    <small className="annual-result__warning">
                        Tus gastos superaron el total de tus ingresos.
                    </small>
                )}
            </div>
        </div>
    );
}





function AnnualCredit({ credito }) {
    if (!credito) return null;

    const tarjetas = credito.tarjetas || [];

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
    ];

    return (
        <section className="annual-credit">

            <div className="annual-credit__header">
                <div className="annual-credit__title">
                    <div className="annual-credit__icon">
                        <CreditCard size={19} />
                    </div>

                    <div>
                        <h3>Crédito</h3>
                        <p>Resumen de tus obligaciones financieras</p>
                    </div>
                </div>

                <span className="annual-credit__date">
                    Al {credito.fecha_corte}
                </span>
            </div>

            <div className="annual-credit__main">
                <div>
                    <span>Deuda al cierre</span>
                    <strong>{formatCOP(credito.deuda_final)}</strong>
                    <small>Saldo pendiente a la fecha de corte</small>
                </div>

                <div className="annual-credit__badge">
                    <CreditCard size={18} />
                    {tarjetas.length} {tarjetas.length === 1 ? "tarjeta" : "tarjetas"}
                </div>
            </div>

            <div className="annual-credit__indicators">
                {indicadores.map((item) => (
                    <div className="annual-credit__indicator" key={item.label}>
                        <div>
                            {item.icon}
                            <span>{item.label}</span>
                        </div>

                        <strong>{formatCOP(item.value)}</strong>
                    </div>
                ))}
            </div>

            {tarjetas.length > 0 && (
                <div className="annual-credit__cards">
                    <div className="annual-credit__cards-heading">
                        <strong>Tus tarjetas</strong>
                        <span>{tarjetas.length} registradas</span>
                    </div>

                    {tarjetas.map((tarjeta) => {
                        const porcentaje = Math.min(
                            Math.max(Number(tarjeta.porcentaje_utilizado) || 0, 0),
                            100
                        );

                        return (
                            <div className="annual-credit__card" key={tarjeta.id}>
                                <div className="annual-credit__card-info">
                                    <div>
                                        <strong>{tarjeta.nombre}</strong>
                                        <small>
                                            Cupo: {formatCOP(tarjeta.cupo_total)}
                                        </small>
                                    </div>

                                    <div>
                                        <strong>{formatCOP(tarjeta.deuda)}</strong>
                                        <small>{porcentaje.toFixed(1)}% utilizado</small>
                                    </div>
                                </div>

                                <div
                                    className="annual-credit__progress"
                                    role="progressbar"
                                    aria-valuenow={porcentaje}
                                    aria-valuemin={0}
                                    aria-valuemax={100}
                                    aria-label={`Cupo utilizado de ${tarjeta.nombre}`}
                                >
                                    <div
                                        style={{ width: `${porcentaje}%` }}
                                    />
                                </div>

                                <div className="annual-credit__available">
                                    <span>Cupo disponible estimado</span>
                                    <strong>
                                        {formatCOP(tarjeta.cupo_disponible_estimado)}
                                    </strong>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

        </section>
    );
}






const formatQuantity = (value) => {
    return new Intl.NumberFormat("es-CO", {
        maximumFractionDigits: 6,
    }).format(Number(value) || 0);
};

function AnnualInvestments({ inversiones }) {

    if (!inversiones) return null;

    const { cdt, renta_variable } = inversiones;

    return (
        <section className="annual-investments">

            {/* CDT */}

            <article className="annual-investment-card">

                <div className="annual-investment-header">
                    <div className="annual-investment-title">
                        <div className="annual-investment-icon cdt">
                            <Landmark size={19} />
                        </div>

                        <div>
                            <h3>Renta fija</h3>
                            <p>Certificados de depósito a término</p>
                        </div>
                    </div>

                    <span className="annual-investment-tag">
                        CDT
                    </span>
                </div>

                <div className="annual-investment-cdt-stats">

                    <div className="annual-investment-cdt-main">
                        <span>Capital en CDT abiertos</span>
                        <strong>
                            {formatCOP(cdt.capital_abierto)}
                        </strong>
                    </div>

                    <div className="annual-investment-cdt-grid">

                        <div>
                            <span>
                                <ArrowUpRight size={15} />
                                Aperturas
                            </span>
                            <strong>{cdt.aperturas}</strong>
                        </div>

                        <div>
                            <span>
                                <ArrowDownRight size={15} />
                                Cierres
                            </span>
                            <strong>{cdt.cierres}</strong>
                        </div>

                        <div>
                            <span>
                                <Layers3 size={15} />
                                Abiertos
                            </span>
                            <strong>{cdt.abiertos}</strong>
                        </div>

                        <div>
                            <span>
                                <TrendingDown size={15} />
                                Vencidos
                            </span>
                            <strong>{cdt.vencidos}</strong>
                        </div>

                    </div>
                </div>

            </article>

            {/* RENTA VARIABLE */}

            <article className="annual-investment-card">

                <div className="annual-investment-header">
                    <div className="annual-investment-title">
                        <div className="annual-investment-icon variable">
                            <TrendingUp size={19} />
                        </div>

                        <div>
                            <h3>Renta variable</h3>
                            <p>Acciones y fondos cotizados</p>
                        </div>
                    </div>

                    <span className="annual-investment-tag">
                        {renta_variable.cantidad_activos} activos
                    </span>
                </div>

                <div className="annual-investment-capital">

                    <div>
                        <span>Capital histórico total</span>
                        <strong>
                            {formatCOP(renta_variable.capital_total_cop)}
                        </strong>
                    </div>

                    <div className="annual-investment-capital-details">
                        <div>
                            <span>En activos</span>
                            <strong>
                                {formatCOP(renta_variable.capital_activos_cop)}
                            </strong>
                        </div>

                        <div>
                            <span>Efectivo en brokers</span>
                            <strong>
                                {formatCOP(renta_variable.capital_efectivo_cop)}
                            </strong>
                        </div>
                    </div>

                </div>

                {renta_variable.activos.length > 0 ? (
                    <div className="annual-investment-assets">

                        <div className="annual-investment-assets-heading">
                            <strong>Posiciones actuales al cierre</strong>
                            <span>{renta_variable.activos.length} posiciones</span>
                        </div>

                        {renta_variable.activos.map((activo) => (

                            <div
                                className="annual-investment-asset"
                                key={activo.ticker}
                            >
                                <div className="annual-investment-asset-name">
                                    <strong>{activo.ticker}</strong>

                                    <span>
                                        {activo.nombre}
                                    </span>
                                </div>

                                <div className="annual-investment-asset-value">
                                    <strong>
                                        {formatCOP(activo.capital_invertido_cop)}
                                    </strong>

                                    <span>
                                        {formatQuantity(activo.cantidad)} unidades
                                    </span>
                                </div>
                            </div>

                        ))}

                    </div>
                ) : (
                    <p className="annual-investment-empty">
                        No hay posiciones abiertas en esta fecha.
                    </p>
                )}

            </article>

        </section>
    );
}


const COLORS = {
    cuentas: "#3984D6",
    inversiones: "#F5B94C",
    broker: "#D9822B",
};


const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;

    const total = payload.reduce(
        (sum, item) => sum + (Number(item.value) || 0),
        0
    );

    return (
        <div className="evolution-tooltip">
            <strong>{label}</strong>

            {payload.slice().reverse().map((item) => (
                <div className="evolution-tooltip-row" key={item.dataKey}>
                    <span>
                        <i style={{ background: item.color }} />
                        {item.name}
                    </span>
                    <strong>{formatCOP(item.value)}</strong>
                </div>
            ))}

            <div className="evolution-tooltip-total">
                <span>Total</span>
                <strong>{formatCOP(total)}</strong>
            </div>
        </div>
    );
};

const AnnualEvolution = ({ evolucion = [] }) => {
    if (!evolucion.length) return null;

    return (
        <section className="annual-evolution">
            <div className="evolution-legend">
                <span><i style={{ background: COLORS.cuentas }} />Cuentas</span>
                <span><i style={{ background: COLORS.inversiones }} />Inversiones</span>
                <span><i style={{ background: COLORS.broker }} />Broker</span>
            </div>

            <div className="evolution-chart">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        data={evolucion}
                        margin={{ top: 10, right: 8, left: 8, bottom: 0 }}
                    >
                        <CartesianGrid
                            strokeDasharray="3 3"
                            vertical={false}
                            stroke="var(--border)"
                        />

                        <XAxis
                            dataKey="mes"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: "var(--text-secondary)", fontSize: 12 }}
                        />

                        <YAxis
                            hide
                            domain={[0, (max) => max * 1.12]}
                        />

                        <Tooltip
                            content={<CustomTooltip />}
                            cursor={{ fill: "var(--bg-primary)", opacity: 0.5 }}
                        />

                        <Bar
                            dataKey="cuentas"
                            name="Cuentas"
                            stackId="patrimonio"
                            fill={COLORS.cuentas}
                        />

                        <Bar
                            dataKey="inversiones"
                            name="Inversiones"
                            stackId="patrimonio"
                            fill={COLORS.inversiones}
                        />

                        <Bar
                            dataKey="broker"
                            name="Broker"
                            stackId="patrimonio"
                            fill={COLORS.broker}
                            radius={[5, 5, 0, 0]}
                        />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </section>
    );
};

