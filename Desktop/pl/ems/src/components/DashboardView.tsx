import {
  AlertCircle,
  ArrowRight,
  RefreshCw,
  UserPlus,
  Users,
} from 'lucide-react';
import type { Employee } from '../types/employee';
import {
  computeDashboardMetrics,
  computeDepartmentStats,
  formatCurrency,
  formatDate,
  formatEmployeeId,
  formatEmployeeStatus,
  getFullName,
  getRecentEmployees,
  isEmployeeActive,
} from '../utils/employeeUtils';

interface DashboardViewProps {
  employees: Employee[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onNavigateEmployees: () => void;
  onOpenAddModal: () => void;
  onViewEmployee: (employee: Employee) => void;
}

export function DashboardView({
  employees,
  isLoading,
  error,
  onRetry,
  onNavigateEmployees,
  onOpenAddModal,
  onViewEmployee,
}: DashboardViewProps) {
  const metrics = computeDashboardMetrics(employees);
  const departmentStats = computeDepartmentStats(employees);
  const recentEmployees = getRecentEmployees(employees, 5);
  const activeRatio =
    metrics.totalEmployees > 0
      ? Math.round((metrics.activeEmployees / metrics.totalEmployees) * 100)
      : 0;

  if (isLoading) {
    return (
      <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-28 rounded-xl border border-slate-200 bg-white p-5 animate-pulse"
            >
              <div className="h-3.5 w-24 rounded bg-slate-200" />
              <div className="mt-4 h-7 w-20 rounded bg-slate-200" />
              <div className="mt-3 h-3 w-32 rounded bg-slate-100" />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 h-80 rounded-xl border border-slate-200 bg-white p-6 animate-pulse" />
          <div className="lg:col-span-7 h-80 rounded-xl border border-slate-200 bg-white p-6 animate-pulse" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-8 text-center max-w-2xl mx-auto mt-6">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
          <AlertCircle className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 font-display text-lg font-semibold text-slate-900">
          Unable to Load Workforce Overview
        </h2>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">{error}</p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-blue-700 text-sm font-medium text-white hover:bg-blue-800 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Retry Connection</span>
          </button>
        </div>
      </div>
    );
  }

  if (employees.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center max-w-xl mx-auto mt-6">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
          <Users className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 font-display text-lg font-semibold text-slate-900">
          No Employees Found
        </h2>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">
          Your Spring Boot directory currently has no employee records. Add your first
          team member to view workforce statistics and department breakdowns.
        </p>
        <div className="mt-6">
          <button
            type="button"
            onClick={onOpenAddModal}
            className="inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-blue-700 text-sm font-medium text-white hover:bg-blue-800 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            <span>Add First Employee</span>
          </button>
        </div>
      </div>
    );
  }

  const kpis = [
    {
      label: 'Total Employees',
      value: String(metrics.totalEmployees),
      detail: `Across ${metrics.departmentCount} ${metrics.departmentCount === 1 ? 'department' : 'departments'}`,
    },
    {
      label: 'Active Employees',
      value: String(metrics.activeEmployees),
      detail: `${activeRatio}% of total workforce`,
    },
    {
      label: 'Average Salary',
      value: formatCurrency(metrics.averageSalary),
      detail: `Median ${formatCurrency(metrics.medianSalary)}`,
    },
    {
      label: 'Annual Payroll',
      value: formatCurrency(metrics.totalSalary),
      detail: `Range ${formatCurrency(metrics.minSalary)} – ${formatCurrency(metrics.maxSalary)}`,
    },
  ];

  return (
    <div className="space-y-6">
      <section aria-label="Key Workforce Metrics">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {kpis.map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-xl border border-slate-200 bg-white p-5"
            >
              <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
              <p className="mt-2 font-display text-2xl sm:text-[28px] font-bold tracking-tight text-slate-900 tabular-nums">
                {kpi.value}
              </p>
              <p className="mt-1.5 text-xs text-slate-500 tabular-nums">{kpi.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section
          aria-labelledby="department-overview-heading"
          className="lg:col-span-5 rounded-xl border border-slate-200 bg-white overflow-hidden"
        >
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
            <div>
              <h2
                id="department-overview-heading"
                className="font-display text-base font-semibold text-slate-900"
              >
                Department Overview
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Headcount distribution and average compensation
              </p>
            </div>
            <span className="font-mono text-xs font-medium text-slate-500 tabular-nums">
              {departmentStats.length} depts
            </span>
          </div>

          <div className="divide-y divide-slate-100 px-6">
            {departmentStats.map((dept) => (
              <div key={dept.department} className="py-4">
                <div className="flex items-baseline justify-between gap-2 text-sm">
                  <span className="font-medium text-slate-900 truncate">
                    {dept.department}
                  </span>
                  <span className="font-mono text-xs text-slate-600 tabular-nums shrink-0">
                    {dept.count} ({dept.percentage}%) · Avg {formatCurrency(dept.averageSalary)}
                  </span>
                </div>
                <div
                  className="mt-2 h-2 w-full rounded-full bg-slate-100 overflow-hidden"
                  role="progressbar"
                  aria-valuenow={dept.percentage}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${dept.department} workforce share`}
                >
                  <div
                    className="h-full rounded-full bg-blue-600 transition-all duration-300"
                    style={{ width: `${Math.max(dept.percentage, 3)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="recent-employees-heading"
          className="lg:col-span-7 rounded-xl border border-slate-200 bg-white overflow-hidden"
        >
          <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-200">
            <div>
              <h2
                id="recent-employees-heading"
                className="font-display text-base font-semibold text-slate-900"
              >
                Recently Added Employees
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Latest hires ordered by joining date
              </p>
            </div>
            <button
              type="button"
              onClick={onNavigateEmployees}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded px-2 py-1"
            >
              <span>View all directory</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {recentEmployees.map((emp) => {
              const fullName = getFullName(emp);
              const active = isEmployeeActive(emp);
              return (
                <button
                  key={String(emp.id)}
                  type="button"
                  onClick={() => onViewEmployee(emp)}
                  className="w-full px-6 py-3.5 flex items-center justify-between gap-4 text-left hover:bg-slate-50 transition-colors focus:outline-none focus-visible:bg-blue-50/60"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900 truncate">
                        {fullName}
                      </span>
                      <span className="font-mono text-xs text-slate-400 tabular-nums shrink-0">
                        {formatEmployeeId(emp.id)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500 truncate">
                      {emp.designation} · {emp.department} ·{' '}
                      <span className={active ? 'text-emerald-700 font-medium' : 'text-slate-500'}>
                        {formatEmployeeStatus(emp)}
                      </span>
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="font-mono text-sm font-medium text-slate-900 tabular-nums">
                      {formatCurrency(emp.salary)}
                    </p>
                    <p className="mt-0.5 font-mono text-xs text-slate-500 tabular-nums">
                      Joined {formatDate(emp.joiningDate)}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      <section
        aria-labelledby="employee-statistics-heading"
        className="rounded-xl border border-slate-200 bg-white px-6 py-5"
      >
        <h2
          id="employee-statistics-heading"
          className="font-display text-base font-semibold text-slate-900"
        >
          Employee Statistics
        </h2>
        <dl className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-6 pt-4 border-t border-slate-100">
          <div>
            <dt className="text-xs text-slate-500">Highest Salary</dt>
            <dd className="mt-1 font-mono text-base font-semibold text-slate-900 tabular-nums">
              {formatCurrency(metrics.maxSalary)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Lowest Salary</dt>
            <dd className="mt-1 font-mono text-base font-semibold text-slate-900 tabular-nums">
              {formatCurrency(metrics.minSalary)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Largest Department</dt>
            <dd className="mt-1 text-base font-semibold text-slate-900 truncate">
              {departmentStats[0]?.department ?? '—'}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Most Recent Joining</dt>
            <dd className="mt-1 font-mono text-base font-semibold text-slate-900 tabular-nums">
              {metrics.newestJoiningDate ? formatDate(metrics.newestJoiningDate) : '—'}
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
