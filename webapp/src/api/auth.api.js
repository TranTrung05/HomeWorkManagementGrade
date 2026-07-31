import apiClient from "./client";
import { nativeBridge } from "../bridge/nativeBridge";

export async function login(email, password) {
  const { data } = await apiClient.post("/auth/login", { email, password });
  await nativeBridge.setToken("accessToken", data.accessToken);
  await nativeBridge.setToken("refreshToken", data.refreshToken);
  return data.user;
}

export async function logout() {
  const refreshToken = await nativeBridge.getToken("refreshToken");
  await apiClient.post("/auth/logout", { refreshToken }).catch(() => {});
  await nativeBridge.clearTokens();
}

export async function getMe() {
  const { data } = await apiClient.get("/auth/me");
  return data.user;
}

export async function updateMe(payload) {
  const { data } = await apiClient.put("/auth/me", payload);
  return data.user;
}

export async function changePassword(oldPassword, newPassword) {
  const { data } = await apiClient.post("/auth/change-password", {
    oldPassword,
    newPassword,
  });
  return data;
}

export async function forgotPassword(email) {
  const { data } = await apiClient.post("/auth/forgot-password", { email });
  return data;
}

export async function resetPassword(email, otp, newPassword) {
  const { data } = await apiClient.post("/auth/reset-password", {
    email,
    otp,
    newPassword,
  });
  return data;
}
