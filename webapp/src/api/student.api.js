import apiClient from "./client";

export async function listStudents(params = {}) {
  const { data } = await apiClient.get("/students", { params });
  return data.students;
}

export async function getStudent(id) {
  const { data } = await apiClient.get(`/students/${id}`);
  return data.student;
}

export async function createStudent(payload) {
  const { data } = await apiClient.post("/students", payload);
  return data.student;
}

export async function deleteStudent(id) {
  const { data } = await apiClient.delete(`/students/${id}`);
  return data;
}
