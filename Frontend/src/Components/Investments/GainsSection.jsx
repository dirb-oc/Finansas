
import { TrendingUp, TrendingDown, CheckCircle2, Activity, } from "lucide-react";
import {formatPercentage,formatSigned,} from "../../Services/utils";

import "./GainsSection.css";

export default function GainsSection({ ganancia, rentabilidadTotal, gananciaSobrePatrimonio, }) {
    const gananciaTotal = Number(ganancia?.total) || 0;
    const gananciaRealizada = Number(ganancia?.realizada) || 0;
    const gananciaNoRealizada = Number(ganancia?.no_realizada) || 0;


    // Determinar el tipo de gráfico
    const ambasPositivas =
        gananciaRealizada >= 0 && gananciaNoRealizada >= 0;

    const totalPositivo = gananciaTotal >= 0;

    // Distribución para la barra única
    const sumaPositivas = gananciaRealizada + gananciaNoRealizada;

    const porRealizada = sumaPositivas > 0
        ? (gananciaRealizada / sumaPositivas) * 100
        : 0;

    const porNoRealizada = sumaPositivas > 0
        ? (gananciaNoRealizada / sumaPositivas) * 100
        : 0;

    // Escala para las barras individuales
    const maxMagnitud = Math.max(
        Math.abs(gananciaRealizada),
        Math.abs(gananciaNoRealizada),
        1
    );

    const componentes = [
        {
            key: "realizada",
            title: "Ganancia realizada",
            description: "Resultados consolidados",
            value: gananciaRealizada,
            percentage: porRealizada,
            icon: CheckCircle2,
        },
        {
            key: "no-realizada",
            title: "Ganancia no realizada",
            description: "Valor actual de tus posiciones",
            value: gananciaNoRealizada,
            percentage: porNoRealizada,
            icon: Activity,
        },
    ];

    const yields = [
        {
            title: "Rentabilidad del capital",
            value: rentabilidadTotal,
        },
        {
            title: "Ganancia sobre patrimonio",
            value: gananciaSobrePatrimonio,
        },
    ];

    return (
        <section className="gains-section">

            {/* Resultado principal */}
            <article className="gains-card gains-overview">

                <header className="gains-header">
                    <div>
                        <h3>Resultado de inversiones</h3>
                        <span>Resumen de ganancias y pérdidas</span>
                    </div>

                    <div className={`gains-icon ${totalPositivo ? "positive" : "negative"}`}>
                        {totalPositivo
                            ? <TrendingUp size={20} />
                            : <TrendingDown size={20} />
                        }
                    </div>
                </header>

                <div className="gains-main-value">

                    <strong className={totalPositivo ? "increase" : "decrement"}>
                        {formatSigned(gananciaTotal)}
                    </strong>
                </div>

                {/* Etiquetas: horizontales o verticales */}


                <div className={`gains-components ${ambasPositivas ? "is-horizontal" : "is-vertical"}`}>

                    {componentes.map((item) => {
                        const positivo = item.value >= 0;
                        const Icon = positivo ? item.icon : TrendingDown;

                        return (
                            <div className="gains-component" key={item.key}>

                                <div className="gains-component-info">
                                    <div className={`gains-component-icon ${positivo ? "positive" : "negative"}`}>
                                        <Icon size={17} />
                                    </div>

                                    <span>{item.title}</span>
                                </div>

                                <strong className={positivo ? "increase" : "decrement"}>
                                    {formatSigned(item.value)}
                                </strong>

                            </div>
                        );
                    })}

                </div>

            </article>

            {/* Análisis del resultado */}
            <article className="gains-card gains-analysis">

                <header className="gains-header">
                    <div>
                        <h3>Composición del resultado</h3>
                        <span>
                            {ambasPositivas
                                ? "Distribución de las ganancias"
                                : "Magnitud de ganancias y pérdidas"
                            }
                        </span>
                    </div>
                </header>

                {/* Gráfico cuando ambas ganancias son positivas */}
                {ambasPositivas ? (

                    <div className="gains-positive-chart">

                        <div className="gains-stacked-track">
                            <div
                                className="gains-fill realized"
                                style={{ width: `${porRealizada}%` }}
                            />

                            <div
                                className="gains-fill unrealized"
                                style={{ width: `${porNoRealizada}%` }}
                            />
                        </div>

                        <div className="gains-stacked-legend">

                            <div className="gains-legend-item">
                                <div className="gains-legend-info">
                                    <span className="gains-dot realized" />
                                    <span>Realizada</span>
                                </div>

                                <strong>{Math.round(porRealizada)}%</strong>
                            </div>

                            <div className="gains-legend-item">
                                <div className="gains-legend-info">
                                    <span className="gains-dot unrealized" />
                                    <span>No realizada</span>
                                </div>

                                <strong>{Math.round(porNoRealizada)}%</strong>
                            </div>

                        </div>
                    </div>

                ) : (

                    /* Gráfico cuando existe alguna ganancia negativa */
                    <div className="gains-individual-chart">

                        {componentes.map((item) => {
                            const positivo = item.value >= 0;

                            const porcentaje =
                                (Math.abs(item.value) / maxMagnitud) * 100;

                            return (
                                <div className="gains-breakdown-item" key={item.key}>

                                    <div className="gains-breakdown-header">
                                        <div className="gains-breakdown-title">
                                            <span className={`gains-dot ${positivo ? "realized" : "negative"}`} />
                                            <span>{item.title}</span>
                                        </div>

                                        <strong className={positivo ? "increase" : "decrement"}>
                                            {formatSigned(item.value)}
                                        </strong>
                                    </div>

                                    <div className="gains-track">
                                        <div
                                            className={`gains-fill ${positivo ? "realized" : "negative"}`}
                                            style={{ width: `${porcentaje}%` }}
                                        />
                                    </div>

                                </div>
                            );
                        })}

                    </div>
                )}

                {/* Rentabilidades: siempre horizontales */}
                <div className="gains-yields">

                    {yields.map((item) => {
                        const positivo = Number(item.value) >= 0;

                        return (
                            <div className="gains-yield" key={item.title}>
                                <span>{item.title}</span>

                                <strong className={positivo ? "increase" : "decrement"}>
                                    {formatPercentage(item.value)}
                                </strong>
                            </div>
                        );
                    })}

                </div>

            </article>

        </section>
    );
}
