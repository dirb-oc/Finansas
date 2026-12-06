import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, } from "recharts";
import { Link } from "react-router-dom";
import formatCOP from "../../Services/utils";
import "./BalanceChart.css";

const BalanceChart = ({ patrimonio }) => {
    const data = patrimonio.map((item) => {
        const [year, month] = item.mes.split("-");

        const fecha = new Date(
            Number(year),
            Number(month) - 1,
            1
        );

        return {
            mes: fecha.toLocaleDateString("es-CO", {
                month: "short",
            }),
            total: item.total,
        };
    });

    const CustomTooltip = ({ active, payload, label }) => {

        if (!active || !payload?.length) {
            return null;
        }

        return (
            <div className="balance-tooltip">

                <span className="balance-tooltip__month">
                    {label}
                </span>

                <strong className="balance-tooltip__value">
                    {formatCOP(payload[0].value)}
                </strong>

            </div>
        );
    };

    const valores = data.map((item) => item.total);

    const min = Math.min(...valores);
    const max = Math.max(...valores);

    // Margen del 15% del rango
    const margen = (max - min) * 0.15;

    const dominio = [
        Math.max(0, min - margen),
        max + margen,
    ];

    return (
        <Link to={`/anual/`} className="chart-card Investment BalanceChart">

            <div className="chart-header">
                <h3>Evolución del Capital</h3>
                <span>Últimos 6 meses · {formatCOP(patrimonio[5].total)}</span>
            </div>

            <ResponsiveContainer width="100%" height={300}>
                <AreaChart
                    data={data}
                    margin={{
                        top: 10,
                        right: 10,
                        left: 10,
                        bottom: 0,
                    }}
                >
                    <defs>
                        <linearGradient
                            id="patrimonioGradient"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                        >
                            <stop
                                offset="0%"
                                stopColor="var(--total)"
                                stopOpacity={0.5}
                            />

                            <stop
                                offset="50%"
                                stopColor="var(--total)"
                                stopOpacity={0.2}
                            />

                            <stop
                                offset="100%"
                                stopColor="var(--total)"
                                stopOpacity={0}
                            />
                        </linearGradient>
                    </defs>

                    <CartesianGrid strokeDasharray="3 3" stroke="#363636" vertical={false} />

                    <XAxis
                        dataKey="mes"
                        stroke="#94a3b8"
                    />

                    <YAxis
                        stroke="#94a3b8"
                        domain={dominio}
                        tickFormatter={(value) =>
                            `$${(value / 1000000).toFixed(1)}M`
                        }
                    />

                    <Tooltip
                        content={<CustomTooltip />}
                        cursor={{
                            stroke: "#3a4248",
                            strokeDasharray: "4 4",
                        }}
                    />

                    <Area
                        type="monotone"
                        dataKey="total"
                        stroke="var(--total)"
                        fill="url(#patrimonioGradient)"
                        strokeWidth={2}
                    />
                </AreaChart>
            </ResponsiveContainer>

        </Link>
    );
};

export default BalanceChart;