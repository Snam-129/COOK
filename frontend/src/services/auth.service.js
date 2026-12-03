import api from "./api";

export const registerUser = (payload) =>
  api("/auth/register", { method: "POST", body: payload, skipAuth: true });

export const loginUser = (payload) =>
  api("/auth/login", { method: "POST", body: payload, skipAuth: true });
