import { useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowUpDown,
  Eye,
  Pencil,
  RefreshCw,
  Search,
  SearchX,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import type { Employee } from '../types/employee';
import {
  formatCurrency,
  formatEmployeeId,
  getFullName,
} from '../utils/employeeUtils';

type SortField = 'id' | 'name' | 'salary';
type SortOrder = 'asc' | 'desc';

interface EmployeesViewProps {
  employees: Employee[];
  isLoading: boolean;
  error: string | null;
  searchResult: Employee | null;
  searchQueryId: string | null;
  isSearching: boolean;
  searchError: string | null;
  onSearchById: (id: string) => Promise<void>;
  onClearSearch: () => void;
  onRetry: () => void;
  onOpenAddModal: () => void;
  onViewEmployee: (employee: Employee) => void;
  onEditEmployee: (employee: Employee) => void;
  onDeleteEmployee: (employee: Employee) => void;
}

export function EmployeesView({
  employees,
  isLoading,
  error,
  searchResult,
  searchQueryId,
  isSearching,
  searchError,
  onSearchById,
  onClearSearch,
  onRetry,
  onOpenAddModal,
  onViewEmployee,
  onEditEmployee,
  onDeleteEmployee,
}: EmployeesViewProps) {
  const [searchInput, setSearchInput] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [sortField, setSortField] = useState<SortField>('id');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [inputValidationError, setInputValidationError] = useState<string | null>(null);

  const departments = useMemo(() => {
    const set = new Set(employees.map((e) => e.department.trim()).filter(Boolean));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [employees]);

  const displayedEmployees = useMemo(() => {
    if (searchQueryId !== null) {
      return searchResult ? [searchResult] : [];
    }

    const filtered =
      departmentFilter === 'ALL'
        ? employees
        : employees.filter((e) => e.department.trim() === departmentFilter);

    return [...filtered].sort((a, b) => {
      let comparison = 0;
      if (sortField === 'id') {
        const numA = Number(a.id);
        const numB = Number(b.id);
        if (Number.isFinite(numA) && Number.isFinite(numB)) {
          comparison = numA - numB;
        } else {
          comparison = String(a.id).localeCompare(String(b.id));
        }
      } else if (sortField === 'name') {
        comparison = getFullName(a).localeCompare(getFullName(b));
      } else if (sortField === 'salary') {
        comparison = a.salary - b.salary;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [employees, searchQueryId, searchResult, departmentFilter, sortField, sortOrder]);

  const handleSearchSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = searchInput.trim();
    if (!trimmed) {
      setInputValidationError('Enter an Employee ID to search.');
      return;
    }
    setInputValidationError(null);
    await onSearchById(trimmed);
  };

  const handleResetSearch = () => {
    setSearchInput('');
    setInputValidationError(null);
    onClearSearch();
  };

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  return (
    <div className="space-y-5">
      <section
        aria-label="Search and filter employees"
        className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <form
            onSubmit={handleSearchSubmit}
            noValidate
            className="flex-1 max-w-xl"
          >
            <label
              htmlFor="search-employee-id"
              className="block text-xs font-medium text-slate-600 mb-1.5"
            >
              Search by Employee ID
            </label>
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="search-employee-id"
                  type="text"
                  value={searchInput}
                  onChange={(e) => {
                    setSearchInput(e.target.value);
                    if (inputValidationError) setInputValidationError(null);
                  }}
                  placeholder="Enter Employee ID (e.g. 1)"
                  className="w-full h-10 pl-9 pr-9 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={handleResetSearch}
                    aria-label="Clear search input"
                    className="absolute right-2 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded text-slate-400 hover:text-slate-700"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={isSearching}
                className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-blue-700 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-60 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
              >
                <span>{isSearching ? 'Searching...' : 'Search'}</span>
              </button>

              {searchQueryId !== null && (
                <button
                  type="button"
                  onClick={handleResetSearch}
                  className="h-10 px-3.5 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  Show All
                </button>
              )}
            </div>
            {inputValidationError && (
              <p className="mt-1.5 text-xs text-red-600">{inputValidationError}</p>
            )}
          </form>

          {searchQueryId === null && (
            <div className="flex flex-wrap items-center gap-3">
              <div>
                <label
                  htmlFor="department-filter"
                  className="block text-xs font-medium text-slate-600 mb-1.5"
                >
                  Department
                </label>
                <select
                  id="department-filter"
                  value={departmentFilter}
                  onChange={(e) => setDepartmentFilter(e.target.value)}
                  className="h-10 px-3 pr-8 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="ALL">All Departments</option>
                  {departments.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>
      </section>

      <section
        aria-label="Employee records"
        className="rounded-xl border border-slate-200 bg-white overflow-hidden"
      >
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-slate-200">
          <div className="flex items-center gap-2 text-sm">
            <span className="font-semibold text-slate-900">
              {searchQueryId !== null
                ? `Search result for ID "${searchQueryId}"`
                : 'All Employees'}
            </span>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              {displayedEmployees.length}{' '}
              {displayedEmployees.length === 1 ? 'record' : 'records'}
            </span>
          </div>
        </div>

        {isLoading || isSearching ? (
          <div className="p-5 space-y-3" aria-busy="true" aria-label="Loading employees">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-11 rounded-lg bg-slate-100 animate-pulse"
              />
            ))}
          </div>
        ) : searchError ? (
          <div className="p-10 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
              <SearchX className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-3 font-display text-base font-semibold text-slate-900">
              No Employee Found
            </h3>
            <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
              {searchError}
            </p>
            <div className="mt-5">
              <button
                type="button"
                onClick={handleResetSearch}
                className="h-10 px-4 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                Back to All Employees
              </button>
            </div>
          </div>
        ) : error ? (
          <div className="p-10 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <AlertCircle className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-3 font-display text-base font-semibold text-slate-900">
              Failed to Load Employees
            </h3>
            <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">{error}</p>
            <div className="mt-5">
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-blue-700 text-sm font-medium text-white hover:bg-blue-800 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Retry</span>
              </button>
            </div>
          </div>
        ) : displayedEmployees.length === 0 ? (
          <div className="p-10 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <Users className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-3 font-display text-base font-semibold text-slate-900">
              {departmentFilter !== 'ALL'
                ? `No Employees in ${departmentFilter}`
                : 'No Employees Found'}
            </h3>
            <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
              {departmentFilter !== 'ALL'
                ? 'Try selecting a different department filter or add a new employee.'
                : 'Get started by adding your first employee to the Spring Boot directory.'}
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              {departmentFilter !== 'ALL' ? (
                <button
                  type="button"
                  onClick={() => setDepartmentFilter('ALL')}
                  className="h-10 px-4 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Clear Filter
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenAddModal}
                  className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-blue-700 text-sm font-medium text-white hover:bg-blue-800 whitespace-nowrap"
                >
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                  <span>Add Employee</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                    <th scope="col" className="py-3 px-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => toggleSort('id')}
                        className="inline-flex items-center gap-1 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
                      >
                        <span>Employee ID</span>
                        <ArrowUpDown className="h-3 w-3 text-slate-400" aria-hidden="true" />
                      </button>
                    </th>
                    <th scope="col" className="py-3 px-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => toggleSort('name')}
                        className="inline-flex items-center gap-1 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
                      >
                        <span>Full Name</span>
                        <ArrowUpDown className="h-3 w-3 text-slate-400" aria-hidden="true" />
                      </button>
                    </th>
                    <th scope="col" className="py-3 px-3 whitespace-nowrap">
                      Email
                    </th>
                    <th scope="col" className="py-3 px-3 whitespace-nowrap">
                      Phone Number
                    </th>
                    <th scope="col" className="py-3 px-3 whitespace-nowrap">
                      Department
                    </th>
                    <th scope="col" className="py-3 px-3 whitespace-nowrap">
                      Designation
                    </th>
                    <th scope="col" className="py-3 px-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => toggleSort('salary')}
                        className="inline-flex items-center gap-1 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded ml-auto"
                      >
                        <span>Salary</span>
                        <ArrowUpDown className="h-3 w-3 text-slate-400" aria-hidden="true" />
                      </button>
                    </th>
                    <th scope="col" className="py-3 px-3 text-right whitespace-nowrap">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[13px]">
                  {displayedEmployees.map((emp) => {
                    const fullName = getFullName(emp);
                    return (
                      <tr
                        key={String(emp.id)}
                        className="hover:bg-slate-50/90 transition-colors"
                      >
                        <td className="py-3 px-3 font-mono text-xs font-medium text-slate-600 tabular-nums whitespace-nowrap">
                          {formatEmployeeId(emp.id)}
                        </td>
                        <td className="py-3 px-3 font-medium text-slate-900 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => onViewEmployee(emp)}
                            className="text-left hover:text-blue-700 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
                          >
                            {fullName}
                          </button>
                        </td>
                        <td
                          className="py-3 px-3 text-slate-600 max-w-[190px] truncate"
                          title={emp.email}
                        >
                          {emp.email}
                        </td>
                        <td className="py-3 px-3 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                          {emp.phoneNumber}
                        </td>
                        <td className="py-3 px-3 text-slate-700 whitespace-nowrap">
                          {emp.department}
                        </td>
                        <td
                          className="py-3 px-3 text-slate-600 max-w-[175px] truncate"
                          title={emp.designation}
                        >
                          {emp.designation}
                        </td>
                        <td className="py-3 px-3 text-right font-mono text-[13px] font-medium text-slate-900 tabular-nums whitespace-nowrap">
                          {formatCurrency(emp.salary)}
                        </td>
                        <td className="py-3 px-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-0.5">
                            <button
                              type="button"
                              onClick={() => onViewEmployee(emp)}
                              aria-label={`View ${fullName}`}
                              title="View details"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                            >
                              <Eye className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onEditEmployee(emp)}
                              aria-label={`Edit ${fullName}`}
                              title="Edit employee"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                            >
                              <Pencil className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteEmployee(emp)}
                              aria-label={`Delete ${fullName}`}
                              title="Delete employee"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="md:hidden divide-y divide-slate-200">
              {displayedEmployees.map((emp) => {
                const fullName = getFullName(emp);
                return (
                  <div key={String(emp.id)} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-mono text-xs text-slate-500 tabular-nums">
                          {formatEmployeeId(emp.id)}
                        </p>
                        <h3 className="text-sm font-semibold text-slate-900 truncate">
                          {fullName}
                        </h3>
                        <p className="text-xs text-slate-600 truncate">
                          {emp.designation} · {emp.department}
                        </p>
                      </div>
                      <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums shrink-0">
                        {formatCurrency(emp.salary)}
                      </p>
                    </div>

                    <div className="text-xs text-slate-600 space-y-1">
                      <p className="truncate">{emp.email}</p>
                      <p className="font-mono tabular-nums">{emp.phoneNumber}</p>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onViewEmployee(emp)}
                        aria-label={`View ${fullName}`}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 h-10 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>View</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onEditEmployee(emp)}
                        aria-label={`Edit ${fullName}`}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 h-10 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteEmployee(emp)}
                        aria-label={`Delete ${fullName}`}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 h-10 rounded-lg border border-red-200 text-xs font-medium text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
