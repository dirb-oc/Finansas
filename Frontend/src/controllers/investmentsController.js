import { apiGet, apiPost } from "../Services/api";

export async function getStatsInversiones() {
  return await apiGet("/inversiones/stats");
}

export async function getCDTs() {
  return await apiGet("/inversiones/CDTstats");
}

export async function createCDT(data) {
  return apiPost("/inversiones/cdt/", data);
}

export async function finalizarCDT(id, data) {
  return apiPost(`/inversiones/cdt/${id}/finalizar/`, data);
}

export async function getassets() {
  return await apiGet("/inversiones/assetsstats");
}

export async function createCotizacion(data) {
  return apiPost("/inversiones/cotizaciones/", data);
}

export async function createPrecioActivo(data) {
    return apiPost("/inversiones/precios-activos/", data);
}

export async function createMovimientoBroker(data) {
    return apiPost("/inversiones/movimientosbroker/", data);
}

export async function getCotizacion(moneda, fecha) {
    return apiGet(
        `/inversiones/cotizaciones/ultima/?moneda=${moneda}&fecha=${fecha}`
    );
}

export async function getActivos() {
  return await apiGet("/inversiones/activos");
}

export async function createOperacionBroker(data) {
    return apiPost("/inversiones/operaciones/", data);
}

export async function createRendimientoCuenta(data) {
    return apiPost("/inversiones/rendimientos/", data);
}