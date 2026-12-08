import DonutChart from "../Stats/DonutChart";
import "./AnnualCategories.css"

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

export default function AnnualCategories({ ingresos, gastos }) {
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