import { useCallback, useEffect, useState } from 'react';
import { DashboardView } from './components/DashboardView';
import { DeleteConfirmDialog } from './components/DeleteConfirmDialog';
import { EmployeeDetailsModal } from './components/EmployeeDetailsModal';
import { EmployeeFormModal } from './components/EmployeeFormModal';
import { EmployeesView } from './components/EmployeesView';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { ToastContainer } from './components/ToastContainer';
import {
  createEmployee,
  deleteEmployee,
  getAllEmployees,
  getEmployeeById,
  updateEmployee,
} from './services/employeeApi';
import type {
  AppView,
  Employee,
  EmployeePayload,
  ToastMessage,
  ToastType,
} from './types/employee';
import { extractApiErrorMessage, getFullName } from './utils/employeeUtils';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);

  const [searchQueryId, setSearchQueryId] = useState<string | null>(null);
  const [searchResult, setSearchResult] = useState<Employee | null>(null);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);

  const [viewingEmployee, setViewingEmployee] = useState<Employee | null>(null);
  const [isViewLoading, setIsViewLoading] = useState<boolean>(false);

  const [deletingEmployee, setDeletingEmployee] = useState<Employee | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (type: ToastType, title: string, message?: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setToasts((prev) => [...prev.slice(-1), { id, type, title, message }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 4500);
    },
    [dismissToast]
  );

  const loadEmployees = useCallback(async () => {
    setIsLoading(true);
    setFetchError(null);
    try {
      const data = await getAllEmployees();
      setEmployees(data);
    } catch (err) {
      const message = extractApiErrorMessage(err, 'collection');
      setFetchError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadEmployees();
  }, [loadEmployees]);

  const handleSearchById = async (id: string) => {
    setSearchQueryId(id);
    setIsSearching(true);
    setSearchError(null);
    setSearchResult(null);

    try {
      const employee = await getEmployeeById(id);
      if (!employee || (employee.id === '' && !employee.firstName && !employee.email)) {
        setSearchError(`No employee was found with ID "${id}".`);
        return;
      }
      setSearchResult(employee);
    } catch (err) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 404) {
        setSearchError(`No employee was found with ID "${id}".`);
      } else {
        const message = extractApiErrorMessage(err);
        setSearchError(message);
        addToast('error', 'Search Failed', message);
      }
    } finally {
      setIsSearching(false);
    }
  };

  const handleClearSearch = () => {
    setSearchQueryId(null);
    setSearchResult(null);
    setSearchError(null);
  };

  const handleOpenAddModal = () => {
    setFormMode('create');
    setEditingEmployee(null);
    setIsFormOpen(true);
  };

  const handleOpenEditModal = (employee: Employee) => {
    setFormMode('edit');
    setEditingEmployee(employee);
    setIsFormOpen(true);
  };

  const handleViewEmployee = async (employee: Employee) => {
    setViewingEmployee(employee);
    setIsViewLoading(true);
    try {
      const freshEmployee = await getEmployeeById(employee.id);
      setViewingEmployee(freshEmployee);
    } catch {
      // Keep the selected record visible if individual refresh fails
    } finally {
      setIsViewLoading(false);
    }
  };

  const handleFormSubmit = async (
    payload: EmployeePayload,
    employeeId?: number | string
  ) => {
    try {
      if (formMode === 'edit' && employeeId !== undefined) {
        const updated = await updateEmployee(employeeId, payload);
        setEmployees((prev) =>
          prev.map((emp) => (String(emp.id) === String(employeeId) ? updated : emp))
        );
        if (searchResult && String(searchResult.id) === String(employeeId)) {
          setSearchResult(updated);
        }
        addToast(
          'success',
          'Employee Updated',
          `${getFullName(updated)} has been updated successfully.`
        );
      } else {
        const created = await createEmployee(payload);
        setEmployees((prev) => [created, ...prev]);
        addToast(
          'success',
          'Employee Added',
          `${getFullName(created)} has been added to the directory.`
        );
      }
    } catch (err) {
      const message = extractApiErrorMessage(err);
      addToast(
        'error',
        formMode === 'edit' ? 'Update Failed' : 'Creation Failed',
        message
      );
      throw new Error(message);
    }
  };

  const handleConfirmDelete = async (employee: Employee) => {
    try {
      await deleteEmployee(employee.id);
      setEmployees((prev) =>
        prev.filter((emp) => String(emp.id) !== String(employee.id))
      );
      if (searchResult && String(searchResult.id) === String(employee.id)) {
        handleClearSearch();
      }
      addToast(
        'success',
        'Employee Deleted',
        `${getFullName(employee)} has been removed.`
      );
    } catch (err) {
      const message = extractApiErrorMessage(err);
      addToast('error', 'Deletion Failed', message);
      throw new Error(message);
    }
  };

  const handleRefresh = async () => {
    await loadEmployees();
    if (searchQueryId !== null) {
      await handleSearchById(searchQueryId);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        onOpenAddModal={handleOpenAddModal}
        totalEmployees={employees.length}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <Header
          activeView={activeView}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          onRefresh={() => void handleRefresh()}
          onOpenAddModal={handleOpenAddModal}
          isLoading={isLoading}
        />

        <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {activeView === 'dashboard' ? (
            <DashboardView
              employees={employees}
              isLoading={isLoading}
              error={fetchError}
              onRetry={() => void loadEmployees()}
              onNavigateEmployees={() => setActiveView('employees')}
              onOpenAddModal={handleOpenAddModal}
              onViewEmployee={(emp) => void handleViewEmployee(emp)}
            />
          ) : (
            <EmployeesView
              employees={employees}
              isLoading={isLoading}
              error={fetchError}
              searchResult={searchResult}
              searchQueryId={searchQueryId}
              isSearching={isSearching}
              searchError={searchError}
              onSearchById={handleSearchById}
              onClearSearch={handleClearSearch}
              onRetry={() => void loadEmployees()}
              onOpenAddModal={handleOpenAddModal}
              onViewEmployee={(emp) => void handleViewEmployee(emp)}
              onEditEmployee={handleOpenEditModal}
              onDeleteEmployee={(emp) => setDeletingEmployee(emp)}
            />
          )}
        </main>
      </div>

      <EmployeeFormModal
        isOpen={isFormOpen}
        mode={formMode}
        initialEmployee={editingEmployee}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleFormSubmit}
      />

      <EmployeeDetailsModal
        employee={viewingEmployee}
        isLoading={isViewLoading}
        onClose={() => setViewingEmployee(null)}
        onEdit={handleOpenEditModal}
        onDelete={(emp) => setDeletingEmployee(emp)}
      />

      <DeleteConfirmDialog
        employee={deletingEmployee}
        onClose={() => setDeletingEmployee(null)}
        onConfirm={handleConfirmDelete}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
