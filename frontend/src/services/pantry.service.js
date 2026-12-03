import api, { buildQuery } from "./api";

// params: search, filter (all | low | sufficient), low_page, sufficient_page, low_limit, sufficient_limit
export const getPantry = (params) => api(`/pantry${buildQuery(params)}`);

// Lấy toàn bộ nguyên liệu trong kho (dùng để biết "đã có / còn thiếu")
export const getAllPantryItems = async () => {
  const data = await getPantry({ filter: "all", low_limit: 1000, sufficient_limit: 1000 });
  return data.items;
};

export const getPantrySuggestions = () => api("/pantry/suggestions");

export const addPantryItem = (payload) =>
  api("/pantry", { method: "POST", body: payload });

export const createAndAddPantryItem = (payload) =>
  api("/pantry/custom", { method: "POST", body: payload });

export const updatePantryItem = (id, payload) =>
  api(`/pantry/${id}`, { method: "PATCH", body: payload });

export const deletePantryItem = (id) => api(`/pantry/${id}`, { method: "DELETE" });
