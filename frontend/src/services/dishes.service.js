import api from "./api";

export const getDishes = () => api("/dishes");

export const getDishById = (id) => api(`/dishes/${id}`);

export const createDish = (payload) =>
  api("/dishes", { method: "POST", body: payload });

export const updateDish = (id, payload) =>
  api(`/dishes/${id}`, { method: "PATCH", body: payload });

export const deleteDish = (id) => api(`/dishes/${id}`, { method: "DELETE" });
