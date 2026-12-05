# PeopleCore EMS — Employee Management System Frontend

Enterprise Employee Management System built with React, TypeScript, Tailwind CSS, Axios, and Lucide React icons, designed to integrate directly with a Spring Boot REST backend.

## Features

- **Dashboard Overview**: Total employees, active employees count, annual payroll, average/median/min/max salary statistics, department headcount breakdown, and recently added employees.
- **Employee Directory**: Sortable, responsive data table with Employee ID, Full Name, Email, Phone Number, Department, Designation, Salary, and View / Edit / Delete actions.
- **Search by Employee ID**: Direct lookup via `GET /api/employees/{id}` with clear not-found and error states.
- **Add & Edit Employee**: Validated form modal supporting required fields, email format validation, and positive salary checks.
- **View Employee Details**: Full profile modal fetched from the backend API.
- **Delete Confirmation**: Safe confirmation dialog wired to `DELETE /api/employees/{id}`.
- **Toast Notifications & Error States**: Actionable feedback for API success, validation failures, 404 lookups, and unreachable server errors.

## Prerequisites

- Node.js 18+ and npm
- Running Spring Boot backend exposing `/api/employees` on `http://localhost:8080` (with CORS enabled for your frontend origin, e.g., `http://localhost:3000`)

## Setup & Installation

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Create a `.env` file in the project root (or copy from `.env.example`):
   ```env
   VITE_API_BASE_URL=http://localhost:8080/api/employees
   ```

3. **Run the development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

4. **Build for production**:
   ```bash
   npm run build
   ```

5. **Run unit tests**:
   ```bash
   npx --yes tsx --test src/utils/employeeUtils.test.ts
   ```

## Spring Boot API Contract

The frontend communicates via Axios with the following endpoints relative to `VITE_API_BASE_URL`:

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/employees` | List all employees |
| `GET` | `/api/employees/{id}` | Fetch a single employee by ID |
| `POST` | `/api/employees` | Create a new employee |
| `PUT` | `/api/employees/{id}` | Update an existing employee |
| `DELETE` | `/api/employees/{id}` | Delete an employee |

Expected JSON payload for `POST` and `PUT`:
```json
{
  "firstName": "Maya",
  "lastName": "Lin",
  "email": "maya.lin@company.com",
  "phoneNumber": "+1 (415) 555-0192",
  "department": "Engineering",
  "designation": "Staff Engineer",
  "salary": 145000,
  "joiningDate": "2026-03-15"
}
```
