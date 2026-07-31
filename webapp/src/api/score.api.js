import apiClient from "./client";

export async function listScores(params = {}) {
  const { data } = await apiClient.get("/scores", { params });
  return data.scores;
}

export async function getScore(id) {
  const { data } = await apiClient.get(`/scores/${id}`);
  return data.score;
}

export async function createScore(payload) {
  const { data } = await apiClient.post("/scores", payload);
  return data.score;
}

export async function updateScore(id, payload) {
  const { data } = await apiClient.put(`/scores/${id}`, payload);
  return data.score;
}

export async function deleteScore(id) {
  const { data } = await apiClient.delete(`/scores/${id}`);
  return data;
}

export async function getClassificationSummary() {
  const { data } = await apiClient.get("/scores/classification-summary");
  return data;
}
