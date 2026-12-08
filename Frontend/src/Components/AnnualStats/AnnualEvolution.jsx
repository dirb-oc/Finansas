
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, } from "recharts";

import formatCOP from "../../Services/utils";
import "./AnnualEvolution.css";

export default function AnnualEvolution({ evolucion = [] }) {
    if (!evolucion.length) return null;

    return (
        <section className="annual-evolution">

            {/* ENCABEZADO */}
            <div className="evolution-header">
                <div>
                    <h3>Evolución del patrimonio</h3>
                    <p>Distribución mensual de tus activos</p>
                </div>
            </div>

            {/* LEYENDA */}
            <div className="evolution-legend">
                <span>
                    <i style={{ background: COLORS.cuentas }} />
                    Cuentas
                </span>

                <span>
                    <i style={{ background: COLORS.inversiones }} />
                    Inversiones
                </span>

                <span>
                    <i style={{ background: COLORS.broker }} />
                    Broker
                </span>
            </div>

            {/* GRÁFICO */}
            <div className="evolution-chart">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        data={evolucion}
                        margin={{ top: 12, right: 8, left: 8, bottom: 0 }}
                        barCategoryGap="25%"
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
                            tick={{
                                fill: "var(--text-secondary)",
                                fontSize: 12,
                            }}
                            dy={8}
                        />

                        <YAxis
                            hide
                            domain={[0, (max) => max * 1.12]}
                        />

                        <Tooltip
                            content={<CustomTooltip />}
                            cursor={{
                                fill: "var(--bg-primary)",
                                opacity: 0.5,
                            }}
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
            <strong className="evolution-tooltip__title">{label}</strong>

            <div className="evolution-tooltip__items">
                {payload.slice().reverse().map((item) => (
                    <div className="evolution-tooltip-row" key={item.dataKey}>
                        <span>
                            <i style={{ background: item.color }} />
                            {item.name}
                        </span>

                        <strong>{formatCOP(item.value)}</strong>
                    </div>
                ))}
            </div>

            <div className="evolution-tooltip-total">
                <span>Total</span>
                <strong>{formatCOP(total)}</strong>
            </div>
        </div>
    );
};

