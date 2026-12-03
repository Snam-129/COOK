import api from "./api";

export const getIngredients = () => api("/ingredients");

export const getPopularIngredients = () => api("/ingredients/popular");

export const getIngredientById = (id) => api(`/ingredients/${id}`);
