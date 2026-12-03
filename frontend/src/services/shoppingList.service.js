import api from "./api";

export const getShoppingList = () => api("/shopping-list");

export const addShoppingListItem = (payload) =>
  api("/shopping-list", { method: "POST", body: payload });

// Backend yêu cầu gửi cả quantity và is_completed
export const updateShoppingListItem = (id, payload) =>
  api(`/shopping-list/${id}`, { method: "PATCH", body: payload });

export const deleteShoppingListItem = (id) =>
  api(`/shopping-list/${id}`, { method: "DELETE" });
