import { useEffect, useState } from "react";
import { Wallet, TrendingUp, TrendingDown, PiggyBank, } from "lucide-react";

import { getAnnualStats } from "../controllers/statsController";

import AnnualInvestments from "../Components/AnnualStats/AnnualInvestments";
import AnnualCategories from "../Components/AnnualStats/AnnualCategories";
import AnnualEvolution from "../Components/AnnualStats/AnnualEvolution";
import AnnualCredit from "../Components/AnnualStats/AnnualCredit";
import AnnualResult from "../Components/AnnualStats/AnnualResult";
import SummaryCards from "../Components/SummaryCards";
import BackFooter from "../Components/BackFooter"
import formatCOP from "../Services/utils";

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
        { length: Math.max(0, anioActual - 2026 + 1) },
        (_, i) => anioActual - i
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
            key: "invertido",
            title: "Ingresos del año",
            icon: <TrendingUp size={20} />,
            value: formatCOP(stats.inversiones.general.capital_invertido),
        },
        {
            key: "deuda",
            title: "Deuda del año",
            icon: <TrendingDown size={20} />,
            value: formatCOP(stats.credito.deuda_final),
        },
        {
            key: "income",
            title: "Balance anual",
            icon: <Wallet size={20} />,
            value: `${stats.balance >= 0 ? "+" : "-"}${formatCOP(Math.abs(Number(stats.balance) || 0))}`,
            negative: stats.balance < 0,
        },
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

            <AnnualCategories ingresos={stats.ingresos} gastos={stats.gastos} />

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
