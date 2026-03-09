# Believe Academy - Online Training & Education Platform

A complete full-stack online education platform built with React, Node.js, Express, and MySQL.

## Features

### Three User Roles
- **Student**: Browse courses, enroll, track progress, mark lectures complete
- **Instructor**: Create/manage courses, add sections and lectures
- **Admin**: Manage users, approve/reject courses, view platform statistics

### Core Functionality
- JWT-based authentication with role-based access control
- Secure password hashing with bcrypt
- Input validation with express-validator
- RESTful API design
- Responsive frontend design

## Tech Stack

- **Frontend**: React.js (Vite), React Router, Axios
- **Backend**: Node.js, Express.js
- **Database**: MySQL with Sequelize ORM
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: express-validator

## Project Structure

```
believe-academy/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── adminController.js
│   │   ├── authController.js
│   │   ├── courseController.js
│   │   ├── enrollmentController.js
│   │   ├── lectureController.js
│   │   └── sectionController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── errorMiddleware.js
│   │   └── roleMiddleware.js
│   ├── models/
│   │   ├── Course.js
│   │   ├── Enrollment.js
│   │   ├── index.js
│   │   ├── Lecture.js
│   │   ├── LectureProgress.js
│   │   ├── Section.js
│   │   └── User.js
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── authRoutes.js
│   │   ├── courseRoutes.js
│   │   ├── enrollmentRoutes.js
│   │   ├── lectureRoutes.js
│   │   └── sectionRoutes.js
│   ├── utils/
│   │   └── validators.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── CourseCard.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── PrivateRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── CourseDetails.jsx
│   │   │   ├── Home.jsx
│   │   │   ├── InstructorDashboard.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   └── StudentDashboard.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── database.sql
└── README.md
```

## Installation & Setup

### Prerequisites
- Node.js (v18 or higher)
- MySQL (v8 or higher)
- npm or yarn

### Step 1: Clone/Download the Project

Navigate to the project directory:
```bash
cd believe-academy
```

### Step 2: Setup MySQL Database

1. Start MySQL server
2. Login to MySQL:
```bash
mysql -u root -p
```

3. Run the database setup SQL:
```bash
source database.sql
```

Or execute the SQL commands in `database.sql` manually:
```sql
CREATE DATABASE IF NOT EXISTS believe_academy;
USE believe_academy;
-- Rest of the SQL...
```

### Step 3: Setup Backend

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Update `.env` with your MySQL credentials:
```env
PORT=5000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=3306
DB_NAME=believe_academy
DB_USER=root
DB_PASSWORD=your_mysql_password
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:5173
```

5. Start the backend server:
```bash
# Development mode with auto-reload
npm run dev

# OR Production mode
npm start
```

The backend will run on `http://localhost:5000`

### Step 4: Setup Frontend

1. Navigate to frontend directory:
```bash
cd ../frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

## Default Admin Account

After running the database SQL, a default admin account is created:

- **Email**: admin@believeacademy.com
- **Password**: admin123

**Important**: Change this password immediately in production!

## API Endpoints

### Authentication
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | /api/auth/register | Register new user | Public |
| POST | /api/auth/login | Login user | Public |
| GET | /api/auth/me | Get current user | Private |
| PUT | /api/auth/me | Update profile | Private |
| PUT | /api/auth/change-password | Change password | Private |

### Courses
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | /api/courses | Get all approved courses | Public |
| GET | /api/courses/:id | Get course details | Public |
| POST | /api/courses | Create new course | Instructor |
| PUT | /api/courses/:id | Update course | Instructor |
| DELETE | /api/courses/:id | Delete course | Instructor |
| GET | /api/courses/instructor/my-courses | Get instructor's courses | Instructor |

### Sections
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | /api/sections/course/:courseId | Get sections by course | Public |
| POST | /api/sections | Create section | Instructor |
| PUT | /api/sections/:id | Update section | Instructor |
| DELETE | /api/sections/:id | Delete section | Instructor |

### Lectures
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | /api/lectures/section/:sectionId | Get lectures by section | Public |
| POST | /api/lectures | Create lecture | Instructor |
| PUT | /api/lectures/:id | Update lecture | Instructor |
| DELETE | /api/lectures/:id | Delete lecture | Instructor |
| POST | /api/lectures/:id/complete | Mark lecture complete | Student |

### Enrollments
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | /api/enrollments/enroll/:courseId | Enroll in course | Student |
| GET | /api/enrollments/my-courses | Get enrolled courses | Student |
| GET | /api/enrollments/:courseId/progress | Get enrollment progress | Student |
| DELETE | /api/enrollments/unenroll/:courseId | Unenroll from course | Student |
| GET | /api/enrollments/check/:courseId | Check enrollment status | Private |

### Admin
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | /api/admin/stats | Get dashboard statistics | Admin |
| GET | /api/admin/users | Get all users | Admin |
| GET | /api/admin/users/:id | Get user by ID | Admin |
| DELETE | /api/admin/users/:id | Delete user | Admin |
| PUT | /api/admin/users/:id/role | Update user role | Admin |
| GET | /api/admin/courses | Get all courses | Admin |
| PUT | /api/admin/courses/:id/status | Update course status | Admin |
| DELETE | /api/admin/courses/:id | Delete course | Admin |

## API Request Examples

### Register a new user
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "role": "student"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Get all courses (with authentication)
```bash
curl -X GET http://localhost:5000/api/courses \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Create a course (Instructor only)
```bash
curl -X POST http://localhost:5000/api/courses \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_INSTRUCTOR_TOKEN" \
  -d '{
    "title": "Introduction to Web Development",
    "description": "Learn the basics of web development",
    "price": 49.99
  }'
```

### Enroll in a course (Student only)
```bash
curl -X POST http://localhost:5000/api/enrollments/enroll/1 \
  -H "Authorization: Bearer YOUR_STUDENT_TOKEN"
```

### Approve a course (Admin only)
```bash
curl -X PUT http://localhost:5000/api/admin/courses/1/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -d '{
    "status": "approved"
  }'
```

## User Workflows

### Student Flow
1. Register as a student
2. Browse available courses on home page
3. View course details
4. Enroll in course
5. Access lectures and mark as complete
6. Track progress on dashboard

### Instructor Flow
1. Register as an instructor
2. Create a new course (awaits admin approval)
3. Add sections to the course
4. Add lectures to sections
5. Manage course content

### Admin Flow
1. Login with admin credentials
2. View platform statistics
3. Review pending courses
4. Approve or reject courses
5. Manage users

## Production Deployment

### Backend
1. Set `NODE_ENV=production` in environment
2. Use a process manager like PM2
3. Set up HTTPS with SSL certificates
4. Use environment variables for secrets
5. Enable rate limiting and security headers

### Frontend
1. Build for production:
```bash
npm run build
```
2. Serve the `dist` folder with a web server (Nginx, etc.)
3. Configure proper CORS settings

### Database
1. Use strong passwords
2. Enable SSL for database connections
3. Set up regular backups
4. Consider using a managed MySQL service

## License

ISC License

## Support

For support, please open an issue in the project repository.
