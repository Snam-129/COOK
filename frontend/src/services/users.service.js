import api from "./api";

export const getMe = () => api("/users/me");

export const updateMe = (payload) =>
  api("/users/me", { method: "PATCH", body: payload });
