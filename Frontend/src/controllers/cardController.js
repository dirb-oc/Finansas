import { apiGet, apiPost, apiPut } from "../Services/api";

export async function getCardById(id) {
    return await apiGet(`/credito/TarjetaCredito/${id}/`);
}

export async function CreateCompra(data) {
    return await apiPost("/credito/ComprasCredito/", data);
}

export async function EditCompra(id, data) {
    return await apiPut(`/credito/ComprasCredito/${id}/`, data);
}

export async function CreatePago(data) {
    return await apiPost("/credito/PagoCredito/", data);
}

export async function EditPago(id, data) {
    return await apiPut(`/credito/PagoCredito/${id}/`, data);
}

export async function getComprasPendientes() {
    const response = await apiGet("/credito/ComprasCredito/");

    return response.filter(compra => compra.estado !== "saldada");
}
