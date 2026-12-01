
import { useEffect, useState } from "react";
import { CalendarDays, Loader2 } from "lucide-react";

import { createRendimientoCuenta } from "../../controllers/investmentsController";
import { handleFormattedPriceChange, getToday } from "../../Services/utils";
import { getCuentas } from "../../controllers/AccountController";

import formatCOP from "../../Services/utils";

export default function FormRendimientoCuenta({ onSuccess, onClose }) {

    const [cuentas, setCuentas] = useState([]);

    const [form, setForm] = useState({
        cuenta: "",
        fecha: getToday(),
        monto: "",
        montoFormatted: "",
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        getCuentas()
            .then(setCuentas)
            .catch((err) => {
                console.error("Error cargando cuentas:", err);
                setError("No se pudieron cargar las cuentas.");
            })
            .finally(() => setLoading(false));
    }, []);

    const cuentaSeleccionada = cuentas.find(
        cuenta => String(cuenta.id) === String(form.cuenta)
    );

    const monto = Number(form.monto) || 0;
    const saldoActual = Number(cuentaSeleccionada?.saldo) || 0;
    const saldoNuevo = saldoActual + monto;

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm(prev => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSave = async (e) => {
        e.preventDefault();

        setError("");

        if (!form.cuenta) {
            setError("Selecciona una cuenta.");
            return;
        }

        if (!form.monto || monto <= 0) {
            setError("El monto debe ser mayor a cero.");
            return;
        }

        if (!form.fecha) {
            setError("Selecciona una fecha.");
            return;
        }

        try {
            setSaving(true);

            const data = {
                cuenta: Number(form.cuenta),
                fecha: form.fecha,
                monto: monto,
            };

            await createRendimientoCuenta(data);

            onSuccess?.();

        } catch (err) {
            console.error("Error registrando rendimiento:", err);

            const response = err?.response?.data;

            setError(
                typeof response === "string"
                    ? response
                    : response?.detail ||
                      response?.monto?.[0] ||
                      response?.cuenta?.[0] ||
                      response?.fecha?.[0] ||
                      "No se pudo registrar el rendimiento."
            );
        } finally {
            setSaving(false);
        }
    };

    const isInvalid =
        !form.cuenta ||
        !form.monto ||
        monto <= 0 ||
        !form.fecha ||
        saving;

    if (loading) {
        return <p className="loading">Cargando cuentas...</p>;
    }

    return (
        <form className="form-add" onSubmit={handleSave}>

            <div className="purchase-form__header">
                <div>
                    <span className="purchase-form__eyebrow">
                        Finanzas
                    </span>

                    <h2>Registrar rendimiento</h2>

                    <p>
                        Registra los intereses generados por una cuenta.
                    </p>
                </div>
            </div>

            <div className="purchase-form__body">

                <div className="form-group">
                    <label htmlFor="cuenta">
                        Cuenta
                    </label>

                    <div className="form-input">
                        <select
                            id="cuenta"
                            name="cuenta"
                            value={form.cuenta}
                            onChange={handleChange}
                        >
                            <option value="">
                                Seleccionar cuenta
                            </option>

                            {cuentas.map(cuenta => (
                                <option key={cuenta.id} value={cuenta.id}>
                                    {cuenta.nombre}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="form-group">
                    <label htmlFor="monto">
                        Monto del rendimiento (COP)
                    </label>

                    <div className="form-input">
                        <input
                            id="monto"
                            name="monto"
                            type="text"
                            inputMode="numeric"
                            placeholder="$1.000.000"
                            value={form.montoFormatted}
                            onChange={(e) =>
                                handleFormattedPriceChange(
                                    e,
                                    setForm,
                                    "monto"
                                )
                            }
                        />
                    </div>
                </div>

                <div className="form-group">
                    <label htmlFor="fecha">
                        Fecha
                    </label>

                    <div className="form-input">
                        <CalendarDays size={18} />

                        <input
                            id="fecha"
                            name="fecha"
                            type="date"
                            max={getToday()}
                            value={form.fecha}
                            onChange={handleChange}
                        />
                    </div>
                </div>

                {cuentaSeleccionada && (
                    <div className="broker-movement-summary">
                        <div>
                            <span>Saldo actual</span>
                            <strong>
                                {formatCOP(saldoActual)}
                            </strong>
                        </div>

                        <div>
                            <span>Saldo después del rendimiento</span>
                            <strong className="plus">
                                {formatCOP(saldoNuevo)}
                            </strong>
                        </div>
                    </div>
                )}

                {error && (
                    <div className="purchase-form__error">
                        {error}
                    </div>
                )}

            </div>

            <div className="purchase-form__footer">

                <button
                    type="button"
                    className="purchase-form__button purchase-form__button--secondary"
                    onClick={onClose}
                    disabled={saving}
                >
                    Cancelar
                </button>

                <button
                    type="submit"
                    className="purchase-form__button purchase-form__button--primary"
                    disabled={isInvalid}
                >
                    {saving ? (
                        <>
                            <Loader2
                                size={18}
                                className="purchase-form__spinner"
                            />
                            Registrando...
                        </>
                    ) : (
                        "Registrar rendimiento"
                    )}
                </button>

            </div>

        </form>
    );
}
