import { useEffect } from 'react';
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  DollarSign,
  Hash,
  Mail,
  Pencil,
  Phone,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import type { Employee } from '../types/employee';
import {
  formatCurrency,
  formatDate,
  formatEmployeeId,
  getFullName,
  isEmployeeActive,
} from '../utils/employeeUtils';

interface EmployeeDetailsModalProps {
  employee: Employee | null;
  isLoading?: boolean;
  onClose: () => void;
  onEdit: (employee: Employee) => void;
  onDelete: (employee: Employee) => void;
}

export function EmployeeDetailsModal({
  employee,
  isLoading = false,
  onClose,
  onEdit,
  onDelete,
}: EmployeeDetailsModalProps) {
  useEffect(() => {
    if (!employee) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [employee, onClose]);

  if (!employee) return null;

  const fullName = getFullName(employee);
  const active = isEmployeeActive(employee);
  const initials = `${employee.firstName?.[0] ?? ''}${employee.lastName?.[0] ?? ''}`.toUpperCase() || 'E';

  const details = [
    {
      label: 'Employee ID',
      value: formatEmployeeId(employee.id),
      icon: Hash,
      mono: true,
    },
    {
      label: 'Email Address',
      value: employee.email || '—',
      icon: Mail,
      mono: false,
    },
    {
      label: 'Phone Number',
      value: employee.phoneNumber || '—',
      icon: Phone,
      mono: true,
    },
    {
      label: 'Department',
      value: employee.department || '—',
      icon: Briefcase,
      mono: false,
    },
    {
      label: 'Annual Salary',
      value: formatCurrency(employee.salary),
      icon: DollarSign,
      mono: true,
    },
    {
      label: 'Joining Date',
      value: formatDate(employee.joiningDate),
      icon: Calendar,
      mono: true,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="employee-details-title"
    >
      <div
        className="fixed inset-0 bg-slate-900/45 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-xl rounded-xl border border-slate-200 bg-white shadow-xl overflow-hidden">
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-slate-200">
          <div className="flex items-center gap-4 min-w-0">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-700 text-white font-display text-base font-bold shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <h2
                id="employee-details-title"
                className="font-display text-lg font-semibold text-slate-900 truncate"
              >
                {fullName}
              </h2>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                <span>{employee.designation || 'No designation'}</span>
                <span aria-hidden="true">·</span>
                <span>{employee.department || 'Unassigned'}</span>
                <span aria-hidden="true">·</span>
                <span
                  className={`inline-flex items-center gap-1 font-medium ${
                    active ? 'text-emerald-700' : 'text-slate-500'
                  }`}
                >
                  {active ? (
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{active ? 'Active' : employee.status || 'Inactive'}</span>
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close employee details"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6">
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-pulse">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="h-14 rounded-lg bg-slate-100" />
              ))}
            </div>
          ) : (
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">
              {details.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="border-b border-slate-100 pb-3">
                    <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                      <Icon className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                      <span>{item.label}</span>
                    </dt>
                    <dd
                      className={`mt-1 text-sm font-medium text-slate-900 break-words ${
                        item.mono ? 'font-mono tabular-nums' : ''
                      }`}
                    >
                      {item.value}
                    </dd>
                  </div>
                );
              })}
            </dl>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 bg-slate-50 border-t border-slate-200">
          <button
            type="button"
            onClick={() => {
              onClose();
              onDelete(employee);
            }}
            className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-lg border border-red-200 bg-white text-sm font-medium text-red-700 hover:bg-red-50 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Delete</span>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(employee);
              }}
              className="inline-flex items-center gap-1.5 h-10 px-4 rounded-lg bg-blue-700 text-sm font-medium text-white hover:bg-blue-800 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
              <span>Edit Employee</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
