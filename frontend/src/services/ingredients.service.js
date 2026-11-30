import api from "./api";

export const getIngredients = () => {
  return api("/ingredients");
};

export const getPopularIngredients = () => {
  return api("/ingredients/popular");
};
