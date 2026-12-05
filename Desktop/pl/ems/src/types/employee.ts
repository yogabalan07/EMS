export interface Employee {
  id: number | string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  department: string;
  designation: string;
  salary: number;
  joiningDate: string;
  status?: string;
  active?: boolean;
  createdAt?: string;
}

export interface EmployeePayload {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  department: string;
  designation: string;
  salary: number;
  joiningDate: string;
}

export interface EmployeeFormData {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  department: string;
  designation: string;
  salary: string;
  joiningDate: string;
}

export type EmployeeFormField = keyof EmployeeFormData;

export type EmployeeValidationErrors = Partial<Record<EmployeeFormField, string>>;

export interface DepartmentStat {
  department: string;
  count: number;
  percentage: number;
  totalSalary: number;
  averageSalary: number;
}

export interface DashboardMetrics {
  totalEmployees: number;
  activeEmployees: number;
  departmentCount: number;
  totalSalary: number;
  averageSalary: number;
  minSalary: number;
  maxSalary: number;
  medianSalary: number;
  newestJoiningDate: string | null;
}

export type AppView = 'dashboard' | 'employees';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
}
