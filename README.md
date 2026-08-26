# Employee Management System (Full-Stack CRUD Application)

A modern, enterprise-ready Full-Stack Employee Management System built with **ASP.NET Core 8 Web API** and **Angular 19 (Standalone Components)**. Features secure **HttpOnly Cookie-based JWT Authentication**, Role-Based Access Control (**Admin / User**), full CRUD operations, pagination, search, filter, and avatar photo uploads.

---

## 🌟 Key Features

### 🔐 Authentication & Security
- **JWT Authentication via HttpOnly Cookies**: Token is securely stored in HttpOnly cookies, mitigating XSS risks.
- **Role-Based Access Control (RBAC)**: Distinct permissions for `Admin` (full CRUD + Photo Upload + Soft/Hard Delete) and `User` (read & self-profile management).
- **Password Security**: Passwords hashed securely using **BCrypt.Net**.
- **Route Guards**: Angular `authGuard` and `adminGuard` protecting sensitive routes.

### 👥 Employee Management (CRUD)
- **Employee Directory**: Paginated list of employees with search and department filtering.
- **Create & Edit**: Responsive forms with validation for name, email, department, salary, joining date, and status.
- **Photo Upload**: Multi-format profile picture upload with real-time preview and server-side storage.
- **Soft / Hard Delete**: Safe soft delete workflow with instant UI feedback.
- **Statistics Dashboard**: Real-time summary cards displaying Total, Active, Inactive employees, and Department stats.

### 🎨 Modern UI / UX
- Clean, responsive glassmorphism UI built with Vanilla CSS & modern design tokens.
- Dynamic navbar with active session state, role indicator, and quick actions.
- Interactive alerts, modal confirmations, and loading indicators.

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| **Backend API** | ASP.NET Core 8.0, C# 12 |
| **ORM / Database** | Entity Framework Core 8.0, Microsoft SQL Server |
| **Authentication** | JWT (JSON Web Tokens) in HttpOnly Cookie, BCrypt |
| **API Documentation** | Swagger / OpenAPI 3.0 |
| **Frontend Framework** | Angular 19 (Standalone Components, Signals) |
| **Frontend Styling** | Modern Vanilla CSS (Glassmorphism, Flexbox/Grid) |
| **HTTP Client** | Angular `HttpClient` with `withCredentials: true` |

---

## 📁 Project Structure

```
AiAntiGravityProjectCURD/
├── Controllers/                  # API Controllers (Auth, Employees)
├── Data/                         # EF Core AppDbContext & Configurations
├── DTOs/                         # Data Transfer Objects (Requests & Responses)
├── Migrations/                   # EF Core Database Migrations
├── Models/                       # Entity Models (Employee, User)
├── Services/                     # Business Logic & Token Generation
├── Properties/                   # launchSettings.json (Ports: 5258 / 7040)
├── wwwroot/uploads/employees/    # Uploaded employee profile photos
├── employee-management-ui/       # Angular 19 Frontend Application
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/       # Login, Register, Navbar, Employee List/Add/Edit
│   │   │   ├── guards/           # AuthGuard & AdminGuard
│   │   │   ├── models/           # TypeScript interfaces (Employee, User)
│   │   │   └── services/         # AuthService & EmployeeService
│   │   └── environments/         # API Endpoint configurations
├── appsettings.json              # Connection strings & JWT configurations
├── Dockerfile                    # Docker container build definition
└── README.md                     # Project documentation
```

---

## 🚀 Getting Started

### Prerequisites
- [.NET 8.0 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- [Node.js (v18.x or v20.x+)](https://nodejs.org/) & `npm`
- [SQL Server](https://www.microsoft.com/sql-server/) or SQL Server Express / LocalDB

---

### 1️⃣ Backend Setup (.NET 8 Web API)

1. Open a terminal in the root directory:
   ```bash
   cd AiAntiGravityProjectCURD
   ```

2. Configure your database connection string in `appsettings.json`:
   ```json
   "ConnectionStrings": {
     "DefaultConnection": "Server=.\\SQLEXPRESS;Database=EmployeeManagementDb;Trusted_Connection=True;TrustServerCertificate=True;"
   }
   ```

3. Restore dependencies and apply database migrations (Migrations apply automatically on startup as well):
   ```bash
   dotnet restore
   dotnet ef database update
   ```

4. Run the API:
   ```bash
   dotnet run --launch-profile "http"
   ```
   - API will be live at: `http://localhost:5258`
   - Swagger UI: `http://localhost:5258/swagger`

> **Note**: On first startup, the database is automatically seeded with a default Admin account:
> - **Username**: `admin`
> - **Password**: `Admin@123`
> - **Role**: `Admin`

---

### 2️⃣ Frontend Setup (Angular 19 UI)

1. Navigate to the `employee-management-ui` folder:
   ```bash
   cd employee-management-ui
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the Angular development server:
   ```bash
   npm start
   ```
   - Web application will be live at: `http://localhost:4200`

---

## 📡 REST API Endpoints

### 🔑 Authentication (`/api/auth`)
| Method | Endpoint | Description | Access |
|---|---|---|---|
| `POST` | `/api/auth/register` | Register a new user | Public |
| `POST` | `/api/auth/login` | Login and receive HttpOnly cookie | Public |
| `POST` | `/api/auth/logout` | Logout and clear cookie | Authenticated |
| `GET` | `/api/auth/me` | Get current logged-in user profile | Authenticated |

### 👥 Employees (`/api/employees`)
| Method | Endpoint | Description | Access |
|---|---|---|---|
| `GET` | `/api/employees` | Get paginated, filtered employee list | Authenticated |
| `GET` | `/api/employees/{id}` | Get employee by ID | Authenticated |
| `POST` | `/api/employees` | Create a new employee | Admin |
| `PUT` | `/api/employees/{id}` | Update existing employee | Admin |
| `DELETE` | `/api/employees/{id}` | Delete employee (soft/hard) | Admin |
| `POST` | `/api/employees/upload-photo` | Upload employee profile avatar | Admin |

---

## 🐳 Docker Support

To build and run the backend using Docker:

```bash
docker build -t employee-management-api .
docker run -d -p 5258:8080 --name employee-api employee-management-api
```

---

## 📝 License
This project is open-source and available under the [MIT License](LICENSE).
