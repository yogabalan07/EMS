import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, Loader2, X } from 'lucide-react';
import type {
  Employee,
  EmployeeFormData,
  EmployeeFormField,
  EmployeePayload,
  EmployeeValidationErrors,
} from '../types/employee';
import {
  INITIAL_FORM_DATA,
  SUGGESTED_DEPARTMENTS,
  employeeToFormData,
  formDataToPayload,
  hasValidationErrors,
  validateEmployeeForm,
} from '../utils/employeeUtils';

interface EmployeeFormModalProps {
  isOpen: boolean;
  mode: 'create' | 'edit';
  initialEmployee: Employee | null;
  onClose: () => void;
  onSubmit: (payload: EmployeePayload, employeeId?: number | string) => Promise<void>;
}

export function EmployeeFormModal({
  isOpen,
  mode,
  initialEmployee,
  onClose,
  onSubmit,
}: EmployeeFormModalProps) {
  const [formData, setFormData] = useState<EmployeeFormData>(INITIAL_FORM_DATA);
  const [errors, setErrors] = useState<EmployeeValidationErrors>({});
  const [touched, setTouched] = useState<Partial<Record<EmployeeFormField, boolean>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (mode === 'edit' && initialEmployee) {
      setFormData(employeeToFormData(initialEmployee));
    } else {
      setFormData(INITIAL_FORM_DATA);
    }
    setErrors({});
    setTouched({});
    setSubmitError(null);
    setIsSubmitting(false);
  }, [isOpen, mode, initialEmployee]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const handleChange = (field: EmployeeFormField, value: string) => {
    const nextData = { ...formData, [field]: value };
    setFormData(nextData);
    setSubmitError(null);

    if (touched[field]) {
      const nextErrors = validateEmployeeForm(nextData);
      setErrors((prev) => ({ ...prev, [field]: nextErrors[field] }));
    }
  };

  const handleBlur = (field: EmployeeFormField) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const nextErrors = validateEmployeeForm(formData);
    setErrors((prev) => ({ ...prev, [field]: nextErrors[field] }));
  };

  const handleFormSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const validationErrors = validateEmployeeForm(formData);
    setErrors(validationErrors);
    setTouched({
      firstName: true,
      lastName: true,
      email: true,
      phoneNumber: true,
      department: true,
      designation: true,
      salary: true,
      joiningDate: true,
    });

    if (hasValidationErrors(validationErrors)) {
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const payload = formDataToPayload(formData);
      await onSubmit(payload, mode === 'edit' ? initialEmployee?.id : undefined);
      onClose();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to save employee record.';
      setSubmitError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const modalTitle = mode === 'edit' ? 'Edit Employee' : 'Add Employee';
  const submitLabel = mode === 'edit' ? 'Save Changes' : 'Create Employee';

  const inputClass = (hasError: boolean) =>
    `w-full h-10 px-3 rounded-lg border text-sm text-slate-900 placeholder:text-slate-400 bg-white transition-colors focus:outline-none focus:ring-2 ${
      hasError
        ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
        : 'border-slate-300 focus:border-blue-600 focus:ring-blue-100'
    }`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="employee-form-modal-title"
    >
      <div
        className="fixed inset-0 bg-slate-900/45 backdrop-blur-[1px]"
        onClick={() => {
          if (!isSubmitting) onClose();
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-2xl rounded-xl border border-slate-200 bg-white shadow-xl max-h-[92vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 shrink-0">
          <div>
            <h2
              id="employee-form-modal-title"
              className="font-display text-lg font-semibold text-slate-900"
            >
              {modalTitle}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {mode === 'edit'
                ? 'Update employee directory details and compensation.'
                : 'Enter complete personnel details to create a new record.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close employee form"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} noValidate className="flex flex-col flex-1 overflow-y-auto">
          <div className="p-6 space-y-5">
            {submitError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
              >
                <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{submitError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="emp-first-name" className="block text-sm font-medium text-slate-700 mb-1.5">
                  First Name <span className="text-red-600">*</span>
                </label>
                <input
                  id="emp-first-name"
                  name="firstName"
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => handleChange('firstName', e.target.value)}
                  onBlur={() => handleBlur('firstName')}
                  placeholder="e.g. Maya"
                  aria-invalid={Boolean(errors.firstName)}
                  aria-describedby={errors.firstName ? 'err-firstName' : undefined}
                  className={inputClass(Boolean(errors.firstName))}
                />
                {errors.firstName && (
                  <p id="err-firstName" className="mt-1 text-xs text-red-600">
                    {errors.firstName}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="emp-last-name" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Last Name <span className="text-red-600">*</span>
                </label>
                <input
                  id="emp-last-name"
                  name="lastName"
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => handleChange('lastName', e.target.value)}
                  onBlur={() => handleBlur('lastName')}
                  placeholder="e.g. Lin"
                  aria-invalid={Boolean(errors.lastName)}
                  aria-describedby={errors.lastName ? 'err-lastName' : undefined}
                  className={inputClass(Boolean(errors.lastName))}
                />
                {errors.lastName && (
                  <p id="err-lastName" className="mt-1 text-xs text-red-600">
                    {errors.lastName}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="emp-email" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Email <span className="text-red-600">*</span>
                </label>
                <input
                  id="emp-email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  onBlur={() => handleBlur('email')}
                  placeholder="name@company.com"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'err-email' : undefined}
                  className={inputClass(Boolean(errors.email))}
                />
                {errors.email && (
                  <p id="err-email" className="mt-1 text-xs text-red-600">
                    {errors.email}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="emp-phone" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Phone Number <span className="text-red-600">*</span>
                </label>
                <input
                  id="emp-phone"
                  name="phoneNumber"
                  type="tel"
                  value={formData.phoneNumber}
                  onChange={(e) => handleChange('phoneNumber', e.target.value)}
                  onBlur={() => handleBlur('phoneNumber')}
                  placeholder="+1 (555) 234-5678"
                  aria-invalid={Boolean(errors.phoneNumber)}
                  aria-describedby={errors.phoneNumber ? 'err-phoneNumber' : undefined}
                  className={inputClass(Boolean(errors.phoneNumber))}
                />
                {errors.phoneNumber && (
                  <p id="err-phoneNumber" className="mt-1 text-xs text-red-600">
                    {errors.phoneNumber}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="emp-department" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Department <span className="text-red-600">*</span>
                </label>
                <input
                  id="emp-department"
                  name="department"
                  type="text"
                  list="department-suggestions"
                  value={formData.department}
                  onChange={(e) => handleChange('department', e.target.value)}
                  onBlur={() => handleBlur('department')}
                  placeholder="e.g. Engineering"
                  aria-invalid={Boolean(errors.department)}
                  aria-describedby={errors.department ? 'err-department' : undefined}
                  className={inputClass(Boolean(errors.department))}
                />
                <datalist id="department-suggestions">
                  {SUGGESTED_DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept} />
                  ))}
                </datalist>
                {errors.department && (
                  <p id="err-department" className="mt-1 text-xs text-red-600">
                    {errors.department}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="emp-designation" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Designation <span className="text-red-600">*</span>
                </label>
                <input
                  id="emp-designation"
                  name="designation"
                  type="text"
                  value={formData.designation}
                  onChange={(e) => handleChange('designation', e.target.value)}
                  onBlur={() => handleBlur('designation')}
                  placeholder="e.g. Senior Software Engineer"
                  aria-invalid={Boolean(errors.designation)}
                  aria-describedby={errors.designation ? 'err-designation' : undefined}
                  className={inputClass(Boolean(errors.designation))}
                />
                {errors.designation && (
                  <p id="err-designation" className="mt-1 text-xs text-red-600">
                    {errors.designation}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="emp-salary" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Annual Salary (USD) <span className="text-red-600">*</span>
                </label>
                <input
                  id="emp-salary"
                  name="salary"
                  type="number"
                  min="1"
                  step="any"
                  value={formData.salary}
                  onChange={(e) => handleChange('salary', e.target.value)}
                  onBlur={() => handleBlur('salary')}
                  placeholder="e.g. 125000"
                  aria-invalid={Boolean(errors.salary)}
                  aria-describedby={errors.salary ? 'err-salary' : undefined}
                  className={`${inputClass(Boolean(errors.salary))} font-mono tabular-nums`}
                />
                {errors.salary && (
                  <p id="err-salary" className="mt-1 text-xs text-red-600">
                    {errors.salary}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="emp-joining-date" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Joining Date <span className="text-red-600">*</span>
                </label>
                <input
                  id="emp-joining-date"
                  name="joiningDate"
                  type="date"
                  value={formData.joiningDate}
                  onChange={(e) => handleChange('joiningDate', e.target.value)}
                  onBlur={() => handleBlur('joiningDate')}
                  aria-invalid={Boolean(errors.joiningDate)}
                  aria-describedby={errors.joiningDate ? 'err-joiningDate' : undefined}
                  className={`${inputClass(Boolean(errors.joiningDate))} font-mono tabular-nums`}
                />
                {errors.joiningDate && (
                  <p id="err-joiningDate" className="mt-1 text-xs text-red-600">
                    {errors.joiningDate}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 px-6 py-4 bg-slate-50 border-t border-slate-200 shrink-0">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="h-10 px-4 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 h-10 px-5 rounded-lg bg-blue-700 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-60 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              <span>{isSubmitting ? 'Saving...' : submitLabel}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
