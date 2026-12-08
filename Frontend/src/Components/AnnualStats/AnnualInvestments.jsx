
import {
    TrendingUp,
    TrendingDown,
    Landmark,
    Layers3,
    ArrowUpRight,
    ArrowDownRight,
    Wallet,
    PieChart,
} from "lucide-react";

import formatCOP from "../../Services/utils";
import "./AnnualInvestments.css";

const formatQuantity = (value) =>
    new Intl.NumberFormat("es-CO", {
        maximumFractionDigits: 6,
    }).format(Number(value) || 0);

const formatPercent = (value) => `${(Number(value) || 0).toFixed(1)}%`;
const getValue = (value) => Number(value) || 0;

const Metric = ({ label, value, icon: Icon, color, className = "" }) => (
    <div className={`investment-metric ${className}`}>
        <span>
            {Icon && <Icon size={15} />}
            {label}
        </span>
        <strong className={color || ""}>{value}</strong>
    </div>
);

const SectionHeader = ({ icon: Icon, title, subtitle, variant, tag }) => (
    <div className="annual-investment-header">
        <div className="annual-investment-title">
            <div className={`annual-investment-icon ${variant}`}>
                <Icon size={19} />
            </div>
            <div>
                <h3>{title}</h3>
                <p>{subtitle}</p>
            </div>
        </div>

        {tag && <span className="annual-investment-tag">{tag}</span>}
    </div>
);

export default function AnnualInvestments({ inversiones }) {
    if (!inversiones) return null;

    const { general = {}, cdt = {}, activos = {} } = inversiones;

    const listaCDT = cdt.lista || [];
    const listaActivos = activos.lista || [];
    const distribucion = general.distribucion || {};

    const valorActual = getValue(general.valor_actual);
    const capitalInvertido = getValue(general.capital_invertido);
    const diferencia = valorActual - capitalInvertido;

    const capitalCDT = getValue(cdt.capital_invertido ?? cdt.capital_abierto);
    const valorCDT = getValue(cdt.valor_actual ?? cdt.capital_abierto);

    const capitalActivos = getValue(activos.capital_invertido);
    const valorActivos = getValue(activos.valor_actual);
    const gananciaActivos = valorActivos - capitalActivos;

    const porcentajeCDT = Math.min(100, Math.max(0, getValue(distribucion.cdt)));
    const porcentajeActivos = Math.min(100, Math.max(0, getValue(distribucion.activos)));

    const cantidadCDT = getValue(cdt.cantidad_abiertos);
    const cantidadActivos = getValue(activos.cantidad_activos) || listaActivos.length;

    return (
        <section className="annual-investments">

            {/* RESUMEN GENERAL */}
            <article className="annual-investment-card annual-investment-overview">

                <SectionHeader
                    icon={PieChart}
                    title="Resumen de inversiones"
                    subtitle="Estado actual de tu portafolio"
                    variant="overview"
                />

                <div className="annual-investment-overview-metrics">
                    <Metric
                        label="Valor actual"
                        value={formatCOP(valorActual)}
                        className="main"
                    />

                    <Metric
                        label="Capital invertido"
                        value={formatCOP(capitalInvertido)}
                    />

                    <Metric
                        label="Diferencia frente al capital"
                        value={`${diferencia > 0 ? "+" : ""}${formatCOP(diferencia)}`}
                        color={diferencia >= 0 ? "positive" : "negative"}
                    />
                </div>

                {/* DISTRIBUCIÓN */}
                <div className="annual-investment-distribution">
                    <strong className="investment-section-label">
                        Distribución del portafolio
                    </strong>

                    <div className="annual-investment-distribution-bar">
                        <div
                            className="distribution-cdt"
                            style={{ width: `${porcentajeCDT}%` }}
                        />
                        <div
                            className="distribution-assets"
                            style={{ width: `${porcentajeActivos}%` }}
                        />
                    </div>

                    <div className="annual-investment-distribution-legend">
                        {[
                            { label: "CDT", value: distribucion.cdt, type: "cdt" },
                            { label: "Renta variable", value: distribucion.activos, type: "assets" },
                        ].map((item) => (
                            <div className="distribution-legend-item" key={item.type}>
                                <span className={`legend-dot ${item.type}`} />
                                <span>{item.label}</span>
                                <strong>{formatPercent(item.value)}</strong>
                            </div>
                        ))}
                    </div>
                </div>
            </article>

            {/* DETALLE DE INVERSIONES */}
            <div className="annual-investments-details">

                {/* RENTA FIJA */}
                <article className="annual-investment-card">

                    <SectionHeader
                        icon={Landmark}
                        title="Renta fija"
                        subtitle="Certificados de depósito a término"
                        variant="cdt"
                        tag={`${cantidadCDT} activos`}
                    />

                    <div className="annual-investment-cdt-stats">
                        <Metric
                            label="Valor actual en CDT abiertos"
                            value={formatCOP(valorCDT)}
                            className="main"
                        />

                        <Metric
                            label="Aperturas"
                            value={cdt.cantidad_total || 0}
                            icon={ArrowUpRight}
                        />

                        <Metric
                            label="Finalizados"
                            value={cdt.cantidad_finalizados || 0}
                            icon={ArrowDownRight}
                        />

                        <Metric
                            label="Abiertos"
                            value={cantidadCDT}
                            icon={Layers3}
                        />
                    </div>

                    {/* LISTA DE CDT */}
                    <div className="annual-investment-list">
                        <div className="annual-investment-list-heading">
                            <strong>Certificados</strong>
                            <span>{listaCDT.length} registros</span>
                        </div>

                        {listaCDT.length ? (
                            <div className="annual-investment-table-wrapper">
                                <div className="annual-investment-table-scroll">
                                    <table className="annual-investment-cdt-table">
                                        <thead>
                                            <tr>
                                                <th>Entidad</th>
                                                <th>Apertura</th>
                                                <th>Vencimiento</th>
                                                <th className="text-right">Capital</th>
                                                <th className="text-right">Estado</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {listaCDT.map((item) => {
                                                const abierto = item.estado === "abierto";

                                                return (
                                                    <tr key={item.id}>
                                                        <td className="cdt-entity">
                                                            <strong>{item.entidad}</strong>
                                                        </td>
                                                        <td>{item.fecha_inicio || "—"}</td>
                                                        <td>{item.fecha_vencimiento || "—"}</td>
                                                        <td className="text-right cdt-capital">
                                                            {formatCOP(
                                                                item.capital_invertido ??
                                                                item.capital ??
                                                                item.monto
                                                            )}
                                                        </td>
                                                        <td className="text-right">
                                                            <span className={`investment-status ${
                                                                abierto ? "status-open" : "status-closed"
                                                            }`}>
                                                                {abierto ? "Abierto" : "Finalizado"}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        ) : (
                            <p className="annual-investment-empty">
                                No hay CDT registrados en este período.
                            </p>
                        )}
                    </div>
                </article>

                {/* RENTA VARIABLE */}
                <article className="annual-investment-card annual-investment-variable">

                    <SectionHeader
                        icon={TrendingUp}
                        title="Renta variable"
                        subtitle="Acciones, ETF y activos en brokers"
                        variant="variable"
                        tag={`${cantidadActivos} activos`}
                    />

                    {/* INDICADORES PRINCIPALES */}
                    <div className="annual-investment-variable-details">

                        <Metric
                            label="Valor actual"
                            value={formatCOP(valorActivos)}
                            className="main"
                        />

                        <Metric
                            label="Ganancia / pérdida no realizada"
                            value={`${gananciaActivos > 0 ? "+" : ""}${formatCOP(gananciaActivos)}`}
                            icon={gananciaActivos >= 0 ? TrendingUp : TrendingDown}
                            color={gananciaActivos >= 0 ? "positive" : "negative"}
                        />

                        <Metric
                            label="Efectivo en brokers"
                            value={formatCOP(activos.saldo_broker)}
                            icon={Wallet}
                        />

                        {/* CAPITAL INVERTIDO: SEGUNDA FILA */}
                        <div className="annual-investment-capital">
                            <div>
                                <span>Capital invertido</span>
                                <small>Dinero destinado a las posiciones actuales</small>
                            </div>
                            <strong>{formatCOP(capitalActivos)}</strong>
                        </div>
                    </div>

                    {/* POSICIONES */}
                    <div className="annual-investment-list">
                        <div className="annual-investment-list-heading">
                            <strong>Posiciones actuales</strong>
                            <span>{listaActivos.length} posiciones</span>
                        </div>

                        {listaActivos.length ? (
                            <div className="annual-investment-list-scroll">
                                {listaActivos.map((activo) => {
                                    const ganancia =
                                        getValue(activo.valor_actual_cop) -
                                        getValue(activo.capital_invertido_cop);

                                    return (
                                        <div
                                            className="annual-investment-asset"
                                            key={activo.activo_id ?? activo.ticker}
                                        >
                                            <div className="annual-investment-item-info">
                                                <strong>{activo.ticker}</strong>
                                                <span>{activo.nombre}</span>
                                                <small>
                                                    {formatQuantity(activo.cantidad)} unidades
                                                    {activo.moneda ? ` · ${activo.moneda}` : ""}
                                                </small>
                                            </div>

                                            <div className="annual-investment-item-value">
                                                <strong>{formatCOP(activo.valor_actual_cop)}</strong>
                                                <span>
                                                    Invertido: {formatCOP(activo.capital_invertido_cop)}
                                                </span>
                                                <small className={ganancia >= 0 ? "positive" : "negative"}>
                                                    {ganancia > 0 ? "+" : ""}
                                                    {formatCOP(ganancia)}
                                                </small>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <p className="annual-investment-empty">
                                No hay posiciones abiertas en esta fecha.
                            </p>
                        )}
                    </div>
                </article>
            </div>
        </section>
    );
}
