import type {
  DashboardMetrics,
  DepartmentStat,
  Employee,
  EmployeeFormData,
  EmployeePayload,
  EmployeeValidationErrors,
} from '../types/employee';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_PATTERN = /^[+]?[\d\s().-]{7,20}$/;
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export const INITIAL_FORM_DATA: EmployeeFormData = {
  firstName: '',
  lastName: '',
  email: '',
  phoneNumber: '',
  department: '',
  designation: '',
  salary: '',
  joiningDate: '',
};

export const SUGGESTED_DEPARTMENTS = [
  'Engineering',
  'Product',
  'Design',
  'Human Resources',
  'Finance',
  'Operations',
  'Sales',
  'Marketing',
  'Customer Success',
  'Legal',
];

export function employeeToFormData(employee: Employee): EmployeeFormData {
  return {
    firstName: employee.firstName ?? '',
    lastName: employee.lastName ?? '',
    email: employee.email ?? '',
    phoneNumber: employee.phoneNumber ?? '',
    department: employee.department ?? '',
    designation: employee.designation ?? '',
    salary: Number.isFinite(employee.salary) ? String(employee.salary) : '',
    joiningDate: employee.joiningDate ? employee.joiningDate.slice(0, 10) : '',
  };
}

export function formDataToPayload(data: EmployeeFormData): EmployeePayload {
  return {
    firstName: data.firstName.trim(),
    lastName: data.lastName.trim(),
    email: data.email.trim(),
    phoneNumber: data.phoneNumber.trim(),
    department: data.department.trim(),
    designation: data.designation.trim(),
    salary: Number(data.salary),
    joiningDate: data.joiningDate.trim(),
  };
}

export function validateEmployeeForm(data: EmployeeFormData): EmployeeValidationErrors {
  const errors: EmployeeValidationErrors = {};

  if (!data.firstName.trim()) {
    errors.firstName = 'First name is required.';
  } else if (data.firstName.trim().length < 2) {
    errors.firstName = 'First name must be at least 2 characters.';
  }

  if (!data.lastName.trim()) {
    errors.lastName = 'Last name is required.';
  } else if (data.lastName.trim().length < 2) {
    errors.lastName = 'Last name must be at least 2 characters.';
  }

  const email = data.email.trim();
  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Enter a valid email address (e.g. name@company.com).';
  }

  const phone = data.phoneNumber.trim();
  const digitCount = phone.replace(/\D/g, '').length;
  if (!phone) {
    errors.phoneNumber = 'Phone number is required.';
  } else if (!PHONE_PATTERN.test(phone) || digitCount < 7) {
    errors.phoneNumber = 'Enter a valid phone number with at least 7 digits.';
  }

  if (!data.department.trim()) {
    errors.department = 'Department is required.';
  }

  if (!data.designation.trim()) {
    errors.designation = 'Designation is required.';
  }

  const rawSalary = data.salary.trim();
  const parsedSalary = Number(rawSalary);
  if (!rawSalary) {
    errors.salary = 'Salary is required.';
  } else if (!Number.isFinite(parsedSalary) || parsedSalary <= 0) {
    errors.salary = 'Salary must be a positive number greater than 0.';
  }

  const joiningDate = data.joiningDate.trim();
  if (!joiningDate) {
    errors.joiningDate = 'Joining date is required.';
  } else if (!ISO_DATE_PATTERN.test(joiningDate) || Number.isNaN(Date.parse(joiningDate))) {
    errors.joiningDate = 'Enter a valid joining date.';
  }

  return errors;
}

export function hasValidationErrors(errors: EmployeeValidationErrors): boolean {
  return Object.values(errors).some((msg) => Boolean(msg));
}

export function normalizeEmployee(raw: unknown): Employee {
  const item = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const salaryValue = Number(item.salary);
  const rawId = item.id ?? item.employeeId ?? '';
  const id =
    typeof rawId === 'number' || typeof rawId === 'string' ? rawId : String(rawId ?? '');

  return {
    id,
    firstName: typeof item.firstName === 'string' ? item.firstName : '',
    lastName: typeof item.lastName === 'string' ? item.lastName : '',
    email: typeof item.email === 'string' ? item.email : '',
    phoneNumber:
      typeof item.phoneNumber === 'string'
        ? item.phoneNumber
        : typeof item.phone === 'string'
          ? item.phone
          : '',
    department: typeof item.department === 'string' ? item.department : '',
    designation: typeof item.designation === 'string' ? item.designation : '',
    salary: Number.isFinite(salaryValue) ? salaryValue : 0,
    joiningDate: typeof item.joiningDate === 'string' ? item.joiningDate : '',
    status: typeof item.status === 'string' ? item.status : undefined,
    active: typeof item.active === 'boolean' ? item.active : undefined,
    createdAt: typeof item.createdAt === 'string' ? item.createdAt : undefined,
  };
}

export function isEmployeeActive(employee: Employee): boolean {
  if (typeof employee.active === 'boolean') {
    return employee.active;
  }
  if (typeof employee.status === 'string' && employee.status.trim() !== '') {
    return employee.status.trim().toUpperCase() === 'ACTIVE';
  }
  return true;
}

export function getFullName(employee: Pick<Employee, 'firstName' | 'lastName'>): string {
  const full = `${employee.firstName ?? ''} ${employee.lastName ?? ''}`.trim();
  return full || 'Unnamed Employee';
}

export function formatEmployeeId(id: number | string): string {
  if (typeof id === 'number') {
    return `EMP-${String(id).padStart(4, '0')}`;
  }
  const str = String(id).trim();
  if (!str) return '—';
  if (/^\d+$/.test(str)) {
    return `EMP-${str.padStart(4, '0')}`;
  }
  return str;
}

export function formatCurrency(amount: number): string {
  if (!Number.isFinite(amount)) return '$0';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return '—';
  const normalized = dateStr.slice(0, 10);
  const parts = normalized.split('-');
  if (parts.length === 3) {
    const year = Number(parts[0]);
    const month = Number(parts[1]) - 1;
    const day = Number(parts[2]);
    const dt = new Date(Date.UTC(year, month, day));
    if (!Number.isNaN(dt.getTime())) {
      return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        timeZone: 'UTC',
      }).format(dt);
    }
  }
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(parsed);
}

export function computeDashboardMetrics(employees: Employee[]): DashboardMetrics {
  const totalEmployees = employees.length;
  const activeEmployees = employees.filter(isEmployeeActive).length;

  const uniqueDepartments = new Set(
    employees.map((e) => e.department.trim()).filter(Boolean)
  );

  const salaries = employees
    .map((e) => e.salary)
    .filter((s) => Number.isFinite(s) && s >= 0)
    .sort((a, b) => a - b);

  const totalSalary = salaries.reduce((sum, s) => sum + s, 0);
  const averageSalary = salaries.length > 0 ? totalSalary / salaries.length : 0;
  const minSalary = salaries.length > 0 ? salaries[0] : 0;
  const maxSalary = salaries.length > 0 ? salaries[salaries.length - 1] : 0;

  let medianSalary = 0;
  if (salaries.length > 0) {
    const mid = Math.floor(salaries.length / 2);
    medianSalary =
      salaries.length % 2 === 0
        ? (salaries[mid - 1] + salaries[mid]) / 2
        : salaries[mid];
  }

  const validDates = employees
    .map((e) => e.joiningDate?.slice(0, 10))
    .filter((d): d is string => Boolean(d) && ISO_DATE_PATTERN.test(d))
    .sort((a, b) => b.localeCompare(a));

  return {
    totalEmployees,
    activeEmployees,
    departmentCount: uniqueDepartments.size,
    totalSalary,
    averageSalary,
    minSalary,
    maxSalary,
    medianSalary,
    newestJoiningDate: validDates[0] ?? null,
  };
}

export function computeDepartmentStats(employees: Employee[]): DepartmentStat[] {
  if (employees.length === 0) return [];

  const buckets = new Map<string, { count: number; totalSalary: number }>();

  for (const emp of employees) {
    const dept = emp.department.trim() || 'Unassigned';
    const existing = buckets.get(dept) ?? { count: 0, totalSalary: 0 };
    buckets.set(dept, {
      count: existing.count + 1,
      totalSalary: existing.totalSalary + (Number.isFinite(emp.salary) ? emp.salary : 0),
    });
  }

  const total = employees.length;
  return Array.from(buckets.entries())
    .map(([department, data]) => ({
      department,
      count: data.count,
      percentage: Math.round((data.count / total) * 100),
      totalSalary: data.totalSalary,
      averageSalary: data.count > 0 ? data.totalSalary / data.count : 0,
    }))
    .sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return a.department.localeCompare(b.department);
    });
}

export function getRecentEmployees(employees: Employee[], limit = 5): Employee[] {
  return [...employees]
    .sort((a, b) => {
      const dateA = a.joiningDate ? a.joiningDate.slice(0, 10) : '';
      const dateB = b.joiningDate ? b.joiningDate.slice(0, 10) : '';
      if (dateB !== dateA) {
        return dateB.localeCompare(dateA);
      }
      const numA = Number(a.id);
      const numB = Number(b.id);
      if (Number.isFinite(numA) && Number.isFinite(numB)) {
        return numB - numA;
      }
      return String(b.id).localeCompare(String(a.id));
    })
    .slice(0, limit);
}

export function formatEmployeeStatus(employee: Employee): string {
  if (typeof employee.active === 'boolean') {
    return employee.active ? 'Active' : 'Inactive';
  }
  if (typeof employee.status === 'string' && employee.status.trim() !== '') {
    const cleaned = employee.status.trim().toLowerCase().replace(/_/g, ' ');
    return cleaned.replace(/\b\w/g, (char) => char.toUpperCase());
  }
  return 'Active';
}

export function extractApiErrorMessage(
  error: unknown,
  context: 'collection' | 'record' = 'record'
): string {
  if (!error) return 'An unexpected error occurred.';

  const err = error as {
    code?: string;
    message?: string;
    response?: {
      status?: number;
      data?: {
        message?: string;
        error?: string;
        detail?: string;
        errors?: Record<string, string> | string[];
      };
    };
  };

  if (err.response) {
    const { status, data } = err.response;
    if (data?.message && typeof data.message === 'string') {
      return data.message;
    }
    if (data?.detail && typeof data.detail === 'string') {
      return data.detail;
    }
    if (data?.errors) {
      if (Array.isArray(data.errors) && data.errors.length > 0) {
        return data.errors.join(', ');
      }
      if (typeof data.errors === 'object') {
        const values = Object.values(data.errors).filter(Boolean);
        if (values.length > 0) return values.join(', ');
      }
    }
    if (status === 404) {
      return context === 'collection'
        ? 'The employee API endpoint was not found (HTTP 404). Verify that the Spring Boot backend is running at the configured URL.'
        : 'The requested employee record was not found.';
    }
    if (data?.error && typeof data.error === 'string') {
      return status ? `${data.error} (HTTP ${status})` : data.error;
    }
    if (status === 400) {
      return 'Invalid request data. Please check your inputs and try again.';
    }
    if (status === 409) {
      return 'A conflict occurred — an employee with this email may already exist.';
    }
    if (status && status >= 500) {
      return `Server error (HTTP ${status}). Please verify the Spring Boot backend logs.`;
    }
    return `Request failed with status ${status ?? 'unknown'}.`;
  }

  if (err.code === 'ERR_NETWORK' || err.message === 'Network Error') {
    return 'Unable to reach the Spring Boot backend API. Ensure the server is running and CORS is enabled.';
  }

  if (err instanceof Error && err.message) {
    return err.message;
  }

  if (typeof err.message === 'string' && err.message) {
    return err.message;
  }

  return 'An unexpected error occurred while communicating with the server.';
}
