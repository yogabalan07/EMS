import axios from 'axios';
import type { Employee, EmployeePayload } from '../types/employee';
import { normalizeEmployee } from '../utils/employeeUtils';

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/employees'
).replace(/\/+$/, '');

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

export function getApiBaseUrl(): string {
  return API_BASE_URL;
}

export async function getAllEmployees(): Promise<Employee[]> {
  const response = await apiClient.get<unknown>('');
  const payload = response.data;
  if (Array.isArray(payload)) {
    return payload.map(normalizeEmployee);
  }
  if (
    payload &&
    typeof payload === 'object' &&
    'content' in payload &&
    Array.isArray((payload as { content: unknown[] }).content)
  ) {
    return (payload as { content: unknown[] }).content.map(normalizeEmployee);
  }
  if (
    payload &&
    typeof payload === 'object' &&
    'data' in payload &&
    Array.isArray((payload as { data: unknown[] }).data)
  ) {
    return (payload as { data: unknown[] }).data.map(normalizeEmployee);
  }
  return [];
}

export async function getEmployeeById(id: number | string): Promise<Employee> {
  const cleanId = encodeURIComponent(String(id).trim());
  const response = await apiClient.get<unknown>(`/${cleanId}`);
  return normalizeEmployee(response.data);
}

export async function createEmployee(payload: EmployeePayload): Promise<Employee> {
  const response = await apiClient.post<unknown>('', payload);
  return normalizeEmployee(response.data);
}

export async function updateEmployee(
  id: number | string,
  payload: EmployeePayload
): Promise<Employee> {
  const cleanId = encodeURIComponent(String(id).trim());
  const response = await apiClient.put<unknown>(`/${cleanId}`, payload);
  return normalizeEmployee(response.data);
}

export async function deleteEmployee(id: number | string): Promise<void> {
  const cleanId = encodeURIComponent(String(id).trim());
  await apiClient.delete(`/${cleanId}`);
}
