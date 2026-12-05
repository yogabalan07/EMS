import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeDashboardMetrics,
  computeDepartmentStats,
  extractApiErrorMessage,
  formatCurrency,
  formatDate,
  formatEmployeeId,
  getFullName,
  getRecentEmployees,
  hasValidationErrors,
  normalizeEmployee,
  validateEmployeeForm,
} from './employeeUtils';
import type { Employee, EmployeeFormData } from '../types/employee';

const validForm: EmployeeFormData = {
  firstName: 'Maya',
  lastName: 'Lin',
  email: 'maya.lin@acme.com',
  phoneNumber: '+1 (415) 555-0192',
  department: 'Engineering',
  designation: 'Staff Engineer',
  salary: '145000',
  joiningDate: '2026-03-15',
};

test('validateEmployeeForm passes with valid data', () => {
  const errors = validateEmployeeForm(validForm);
  assert.equal(hasValidationErrors(errors), false);
});

test('validateEmployeeForm catches missing required fields', () => {
  const errors = validateEmployeeForm({
    firstName: '',
    lastName: '  ',
    email: '',
    phoneNumber: '',
    department: '',
    designation: '',
    salary: '',
    joiningDate: '',
  });
  assert.equal(hasValidationErrors(errors), true);
  assert.ok(errors.firstName);
  assert.ok(errors.lastName);
  assert.ok(errors.email);
  assert.ok(errors.phoneNumber);
  assert.ok(errors.department);
  assert.ok(errors.designation);
  assert.ok(errors.salary);
  assert.ok(errors.joiningDate);
});

test('validateEmployeeForm enforces email format and positive salary', () => {
  const badEmail = validateEmployeeForm({ ...validForm, email: 'invalid-email' });
  assert.ok(badEmail.email);

  const zeroSalary = validateEmployeeForm({ ...validForm, salary: '0' });
  assert.ok(zeroSalary.salary);

  const negativeSalary = validateEmployeeForm({ ...validForm, salary: '-5000' });
  assert.ok(negativeSalary.salary);

  const shortPhone = validateEmployeeForm({ ...validForm, phoneNumber: '123' });
  assert.ok(shortPhone.phoneNumber);
});

test('computeDashboardMetrics calculates counts, salary stats, and newest date', () => {
  const employees: Employee[] = [
    {
      id: 1,
      firstName: 'A',
      lastName: 'One',
      email: 'a@x.com',
      phoneNumber: '1111111',
      department: 'Engineering',
      designation: 'Developer',
      salary: 100000,
      joiningDate: '2025-01-10',
      status: 'ACTIVE',
    },
    {
      id: 2,
      firstName: 'B',
      lastName: 'Two',
      email: 'b@x.com',
      phoneNumber: '2222222',
      department: 'Design',
      designation: 'Designer',
      salary: 80000,
      joiningDate: '2026-02-20',
      status: 'INACTIVE',
    },
    {
      id: 3,
      firstName: 'C',
      lastName: 'Three',
      email: 'c@x.com',
      phoneNumber: '3333333',
      department: 'Engineering',
      designation: 'Manager',
      salary: 120000,
      joiningDate: '2025-08-05',
    },
  ];

  const metrics = computeDashboardMetrics(employees);
  assert.equal(metrics.totalEmployees, 3);
  assert.equal(metrics.activeEmployees, 2);
  assert.equal(metrics.departmentCount, 2);
  assert.equal(metrics.totalSalary, 300000);
  assert.equal(metrics.averageSalary, 100000);
  assert.equal(metrics.minSalary, 80000);
  assert.equal(metrics.maxSalary, 120000);
  assert.equal(metrics.medianSalary, 100000);
  assert.equal(metrics.newestJoiningDate, '2026-02-20');
});

test('computeDepartmentStats groups and sorts departments correctly', () => {
  const employees: Employee[] = [
    {
      id: 1,
      firstName: 'A',
      lastName: 'One',
      email: 'a@x.com',
      phoneNumber: '1111111',
      department: 'Engineering',
      designation: 'Dev',
      salary: 100000,
      joiningDate: '2025-01-10',
    },
    {
      id: 2,
      firstName: 'B',
      lastName: 'Two',
      email: 'b@x.com',
      phoneNumber: '2222222',
      department: 'Product',
      designation: 'PM',
      salary: 110000,
      joiningDate: '2025-02-10',
    },
    {
      id: 3,
      firstName: 'C',
      lastName: 'Three',
      email: 'c@x.com',
      phoneNumber: '3333333',
      department: 'Engineering',
      designation: 'Senior Dev',
      salary: 140000,
      joiningDate: '2025-03-10',
    },
  ];

  const stats = computeDepartmentStats(employees);
  assert.equal(stats.length, 2);
  assert.equal(stats[0].department, 'Engineering');
  assert.equal(stats[0].count, 2);
  assert.equal(stats[0].averageSalary, 120000);
  assert.equal(stats[0].percentage, 67);
  assert.equal(stats[1].department, 'Product');
  assert.equal(stats[1].count, 1);
});

test('getRecentEmployees sorts by joiningDate descending then id descending', () => {
  const employees: Employee[] = [
    {
      id: 1,
      firstName: 'Old',
      lastName: 'Emp',
      email: 'o@x.com',
      phoneNumber: '1111111',
      department: 'Sales',
      designation: 'Rep',
      salary: 60000,
      joiningDate: '2024-01-01',
    },
    {
      id: 2,
      firstName: 'New',
      lastName: 'EmpA',
      email: 'na@x.com',
      phoneNumber: '2222222',
      department: 'Sales',
      designation: 'Rep',
      salary: 65000,
      joiningDate: '2026-06-01',
    },
    {
      id: 5,
      firstName: 'New',
      lastName: 'EmpB',
      email: 'nb@x.com',
      phoneNumber: '3333333',
      department: 'Sales',
      designation: 'Lead',
      salary: 75000,
      joiningDate: '2026-06-01',
    },
  ];

  const recent = getRecentEmployees(employees, 2);
  assert.equal(recent.length, 2);
  assert.equal(recent[0].id, 5);
  assert.equal(recent[1].id, 2);
});

test('formatting and normalization helpers produce expected output', () => {
  assert.equal(formatEmployeeId(7), 'EMP-0007');
  assert.equal(formatEmployeeId('EMP-42'), 'EMP-42');
  assert.equal(formatCurrency(125000), '$125,000');
  assert.equal(formatDate('2026-03-15'), 'Mar 15, 2026');
  assert.equal(getFullName({ firstName: 'Jane', lastName: 'Doe' }), 'Jane Doe');

  const normalized = normalizeEmployee({
    id: 12,
    firstName: 'Elena',
    lastName: 'Vance',
    email: 'elena@corp.com',
    phone: '555-123-4567',
    department: 'Operations',
    designation: 'Director',
    salary: '130000',
    joiningDate: '2025-11-01',
  });
  assert.equal(normalized.phoneNumber, '555-123-4567');
  assert.equal(normalized.salary, 130000);
});

test('extractApiErrorMessage handles network, 404, and server messages', () => {
  assert.match(
    extractApiErrorMessage({ code: 'ERR_NETWORK', message: 'Network Error' }),
    /Unable to reach the Spring Boot backend/
  );
  assert.equal(
    extractApiErrorMessage({ response: { status: 404, data: {} } }),
    'The requested employee record was not found.'
  );
  assert.match(
    extractApiErrorMessage({ response: { status: 404, data: {} } }, 'collection'),
    /employee API endpoint was not found/
  );
  assert.equal(
    extractApiErrorMessage({
      response: { status: 400, data: { message: 'Email already exists' } },
    }),
    'Email already exists'
  );
});
