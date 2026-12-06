import { apiGet } from "../Services/api";

export async function getStats() {
  return await apiGet("/stats/");
}

export async function getAnnualStats(year) {
  return await apiGet(`/stats/annual/?${year}/`);
}