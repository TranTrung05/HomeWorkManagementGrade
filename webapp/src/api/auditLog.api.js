import apiClient from './client';

export async function listAuditLogs(params = {}) {
  const { data } = await apiClient.get('/audit-logs', { params });
  return data;
}
