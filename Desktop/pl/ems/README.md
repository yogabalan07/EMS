
# Employee Management System (EMS)

A full-stack Employee Management System built with React, TypeScript, Java Spring Boot, and MySQL. The application provides REST APIs and a user-friendly interface to manage employee information efficiently.

## Features

- Add new employees
- View all employees
- View employee details by ID
- Update employee information
- Delete employee records
- Search employees by ID
- Form validation and error handling
- MySQL database integration
- RESTful API architecture
- Responsive frontend interface

## Technology Stack

### Frontend
- React
- TypeScript
- Vite
- HTML5
- CSS3

### Backend
- Java 17
- Spring Boot 3.3.5
- Spring Web
- Spring Data JPA
- Hibernate
- Maven

### Database
- MySQL 8.0

### Development Tools
- Visual Studio Code
- IntelliJ IDEA
- Postman
- Git and GitHub
- MySQL Workbench

## Project Structure

```text
ems/
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.ts
│
├── backend/
│   ├── src/
│   │   └── main/
│   │       ├── java/
│   │       │   └── com/ems/
│   │       └── resources/
│   │           └── application.properties
│   └── pom.xml
│
├── .gitignore
└── README.md
```

*Note: Adjust the folder structure above if your actual project uses different directory names.*

## Prerequisites

Install the following before running the project:

- Node.js and npm
- Java JDK 17
- Apache Maven
- MySQL Server 8.0
- Git

## Database Configuration

1. Start MySQL Server.
2. Open MySQL Workbench or MySQL Command Line.
3. Create the database:

```sql
CREATE DATABASE employee_management;
```

4. Configure the backend database connection.

Open:

`backend/src/main/resources/application.properties`

Configure the following environment variables:

```properties
DB_URL=jdbc:mysql://localhost:3306/employee_management?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
DB_USERNAME=root
DB_PASSWORD=your_mysql_password
```

Do not commit actual database credentials to GitHub.

## Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Build the application:

```bash
mvn clean install
```

Run the Spring Boot application:

```bash
mvn spring-boot:run
```

Backend runs at:

```text
http://localhost:8080
```

## Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file in the frontend directory:

```env
VITE_API_BASE_URL=http://localhost:8080/api
```

Start the development server:

```bash
npm run dev
```

Frontend runs at:

```text
http://localhost:3000
```

## REST API Endpoints

Base URL:

`http://localhost:8080/api/employees`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/employees` | Create employee |
| GET | `/api/employees` | Retrieve all employees |
| GET | `/api/employees/{id}` | Retrieve employee by ID |
| PUT | `/api/employees/{id}` | Update employee |
| DELETE | `/api/employees/{id}` | Delete employee |
| GET | `/api/employees/search/{id}` | Search employee by ID |

## Sample Employee JSON

Use the following sample request to create an employee through Postman:

```json
{
  "firstName": "Arun",
  "lastName": "Kumar",
  "phoneNumber": "9876543210",
  "joiningDate": "2026-12-05",
  "email": "arun.kumar@example.com",
  "designation": "Software Developer",
  "salary": 35000,
  "department": "IT"
}
```

## API Testing

The backend REST APIs can be tested using Postman.

Test the following operations:

1. Create an employee using POST.
2. Retrieve all employees using GET.
3. Retrieve an employee by ID.
4. Update employee details using PUT.
5. Search for an employee by ID.
6. Delete an employee using DELETE.
7. Verify validation errors for missing fields.
8. Verify responses for invalid employee IDs.

## Running the Application

Start the applications in two separate terminals:

**Terminal 1 – Backend**
```bash
cd backend
mvn spring-boot:run
```

**Terminal 2 – Frontend**
```bash
cd frontend
npm install
npm run dev
```

Open the frontend URL in your browser.

## Future Enhancements

- Employee authentication and authorization
- Role-based access control
- Employee profile management
- Department management
- Pagination and filtering
- Export employee records to Excel or PDF
- Dashboard with employee statistics

## Author

**Yogabalan B R**

GitHub: [@yogabalan07](https://github.com/yogabalan07)

## License

This project is developed for educational and learning purposes.
