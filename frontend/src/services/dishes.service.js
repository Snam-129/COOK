import api from "./api";

export const getDishes = () => {
  return api("/dishes");
};

export const getDishById = (id) => {
  return api(`/dishes/${id}`);
};
