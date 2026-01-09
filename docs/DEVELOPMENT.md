# AIcharya - Development Guide

**Copyright © 2026 Janmoh Technologies Private Limited. All Rights Reserved.**

## Table of Contents
1. [Getting Started](#getting-started)
2. [Project Structure](#project-structure)
3. [Development Workflow](#development-workflow)
4. [API Documentation](#api-documentation)
5. [Testing](#testing)
6. [Code Standards](#code-standards)

---

## Getting Started

### Prerequisites

- **Node.js**: v18.x or higher
- **MongoDB**: v6.x or higher
- **npm**: v9.x or higher
- **Git**: Latest version

### Environment Setup

1. **Clone the Repository**
```bash
git clone https://github.com/Charmz20/Training-platform.git
cd Training-platform
```

2. **Install Dependencies**
```bash
npm install
```

3. **Configure Environment Variables**
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/aicharya

# Authentication
JWT_SECRET=your-super-secret-jwt-key-change-this
JWT_EXPIRES_IN=7d

# OpenAI API (for translation and NLP)
OPENAI_API_KEY=your-openai-api-key

# Email Service (optional)
EMAIL_SERVICE=sendgrid
EMAIL_API_KEY=your-email-api-key
EMAIL_FROM=noreply@aicharya.com

# Application URLs
CLIENT_URL=http://localhost:5173
SERVER_URL=http://localhost:3000

# File Upload
MAX_FILE_SIZE=10485760
UPLOAD_DIR=./uploads

# Rate Limiting
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX_REQUESTS=100
```

4. **Start Development Servers**
```bash
# Start both frontend and backend
npm run dev

# Or start separately
npm run server  # Backend only
npm run client  # Frontend only
```

5. **Access the Application**
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000
- Health Check: http://localhost:3000/api/health

---

## Project Structure

```
aicharya/
├── server/                 # Backend application
│   ├── index.js           # Express server entry point
│   ├── models/            # Mongoose models
│   │   ├── User.js
│   │   ├── Course.js
│   │   ├── Module.js
│   │   ├── Assignment.js
│   │   ├── Submission.js
│   │   ├── Certification.js
│   │   ├── Payment.js
│   │   └── ComplianceLog.js
│   ├── routes/            # API routes
│   │   ├── auth.js
│   │   ├── courses.js
│   │   ├── modules.js
│   │   ├── assignments.js
│   │   ├── certifications.js
│   │   ├── payments.js
│   │   ├── compliance.js
│   │   ├── users.js
│   │   └── search.js
│   ├── middleware/        # Custom middleware
│   │   └── auth.js
│   └── services/          # Business logic
│       ├── nlpService.js
│       └── translationService.js
├── src/                   # Frontend application
│   ├── main.jsx          # React entry point
│   ├── App.jsx           # Main app component
│   ├── index.css         # Global styles
│   ├── components/       # Reusable components
│   │   └── Layout.jsx
│   └── pages/            # Page components
│       ├── Home.jsx
│       ├── Login.jsx
│       ├── Register.jsx
│       ├── RoleSelection.jsx
│       ├── StudentDashboard.jsx
│       ├── InstructorDashboard.jsx
│       ├── EnhancedAdminDashboard.jsx
│       ├── CourseCatalog.jsx
│       ├── CourseDetail.jsx
│       ├── LearningModule.jsx
│       ├── StudentAssignments.jsx
│       ├── InstructorAssignments.jsx
│       ├── Certifications.jsx
│       ├── CertificateVerify.jsx
│       └── Profile.jsx
├── docs/                  # Documentation
│   ├── DESIGN.md
│   ├── DEVELOPMENT.md
│   ├── DEPLOYMENT.md
│   └── USER_GUIDE.md
├── public/               # Static assets
├── package.json          # Dependencies and scripts
├── vite.config.js        # Vite configuration
├── tailwind.config.js    # Tailwind CSS config
├── .env.example          # Environment template
├── .gitignore           # Git ignore rules
├── LICENSE              # Proprietary license
├── COPYRIGHT.md         # Copyright notice
└── README.md            # Project overview
```

---

## Development Workflow

### Branch Strategy

```
main (production)
  ├── develop (integration)
  │   ├── feature/user-authentication
  │   ├── feature/course-management
  │   ├── feature/assignment-system
  │   └── bugfix/payment-validation
  └── hotfix/security-patch
```

### Commit Convention

Follow Conventional Commits:

```bash
feat: add assignment submission feature
fix: resolve payment gateway timeout
docs: update API documentation
style: format code with prettier
refactor: optimize database queries
test: add unit tests for auth middleware
chore: update dependencies
```

### Development Process

1. **Create Feature Branch**
```bash
git checkout -b feature/your-feature-name
```

2. **Make Changes**
```bash
# Edit files
git add .
git commit -m "feat: add your feature"
```

3. **Test Locally**
```bash
npm run dev
# Test your changes
```

4. **Push and Create PR**
```bash
git push origin feature/your-feature-name
# Create Pull Request on GitHub
```

---

## API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "student@example.com",
  "password": "SecurePass123",
  "firstName": "John",
  "lastName": "Doe",
  "userCategory": "student",
  "preferredLanguage": "en"
}

Response: 201 Created
{
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "student@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "userCategory": "student"
  }
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "student@example.com",
  "password": "SecurePass123"
}

Response: 200 OK
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": { ... }
}
```

### Course Endpoints

#### Get All Courses
```http
GET /api/courses?category=ML&level=beginner&search=machine
Authorization: Bearer <token>

Response: 200 OK
{
  "courses": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "title": "Introduction to Machine Learning",
      "description": "Learn ML fundamentals",
      "category": "Machine Learning",
      "level": "beginner",
      "rating": { "average": 4.5, "count": 120 },
      "enrollmentCount": 1250,
      "pricing": { "type": "free" }
    }
  ]
}
```

#### Enroll in Course
```http
POST /api/courses/:courseId/enroll
Authorization: Bearer <token>

Response: 200 OK
{
  "message": "Enrolled successfully",
  "enrollment": { ... }
}
```

### Assignment Endpoints

#### Create Assignment (Instructor)
```http
POST /api/assignments
Authorization: Bearer <token>
Content-Type: application/json

{
  "courseId": "507f1f77bcf86cd799439011",
  "moduleId": "507f1f77bcf86cd799439012",
  "title": "Build a Neural Network",
  "description": "Create a simple neural network from scratch",
  "instructions": "Use Python and NumPy...",
  "dueDate": "2026-02-01T23:59:59Z",
  "totalPoints": 100
}

Response: 201 Created
{
  "message": "Assignment created successfully",
  "assignment": { ... }
}
```

#### Submit Assignment (Student)
```http
POST /api/assignments/:assignmentId/submit
Authorization: Bearer <token>
Content-Type: application/json

{
  "submissionText": "My solution...",
  "submissionUrl": "https://github.com/student/project",
  "studentNotes": "I had trouble with..."
}

Response: 201 Created
{
  "message": "Assignment submitted successfully",
  "submission": { ... }
}
```

#### Grade Submission (Instructor)
```http
POST /api/assignments/submissions/:submissionId/grade
Authorization: Bearer <token>
Content-Type: application/json

{
  "score": 85,
  "overallFeedback": "Great work! Well structured code.",
  "strengths": ["Clean code", "Good documentation"],
  "areasForImprovement": ["Error handling", "Edge cases"],
  "suggestions": ["Add unit tests", "Consider performance"]
}

Response: 200 OK
{
  "message": "Assignment graded successfully",
  "submission": { ... }
}
```

### Payment Endpoints

#### Get Payment Overview (Admin)
```http
GET /api/payments/admin/overview?startDate=2026-01-01&endDate=2026-01-31
Authorization: Bearer <token>

Response: 200 OK
{
  "payments": [ ... ],
  "statistics": {
    "totalRevenue": 124500,
    "revenueByCountry": [ ... ],
    "revenueByMonth": [ ... ],
    "paymentMethodStats": [ ... ]
  }
}
```

### Error Responses

All endpoints may return these error responses:

```http
400 Bad Request
{
  "error": "Validation failed",
  "errors": [
    { "field": "email", "message": "Invalid email format" }
  ]
}

401 Unauthorized
{
  "error": "Invalid or expired token"
}

403 Forbidden
{
  "error": "Insufficient permissions"
}

404 Not Found
{
  "error": "Resource not found"
}

500 Internal Server Error
{
  "error": "Internal server error"
}
```

---

## Testing

### Unit Testing

```bash
# Install testing dependencies
npm install --save-dev jest supertest

# Run tests
npm test

# Run with coverage
npm run test:coverage
```

### Example Test
```javascript
// __tests__/auth.test.js
const request = require('supertest');
const app = require('../server/index');

describe('Authentication', () => {
  it('should register a new user', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'test@example.com',
        password: 'Test123456',
        firstName: 'Test',
        lastName: 'User',
        userCategory: 'student'
      });
    
    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('token');
  });
});
```

### Integration Testing

```bash
# Test API endpoints
npm run test:integration

# Test with real database
npm run test:e2e
```

---

## Code Standards

### JavaScript/React Style Guide

```javascript
// Use ES6+ features
const fetchCourses = async () => {
  try {
    const response = await fetch('/api/courses');
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching courses:', error);
    throw error;
  }
};

// Use functional components with hooks
const CourseCard = ({ course }) => {
  const [enrolled, setEnrolled] = useState(false);
  
  useEffect(() => {
    checkEnrollment();
  }, [course.id]);
  
  return (
    <div className="course-card">
      <h3>{course.title}</h3>
      <p>{course.description}</p>
    </div>
  );
};
```

### Naming Conventions

- **Components**: PascalCase (`StudentDashboard.jsx`)
- **Functions**: camelCase (`fetchUserData()`)
- **Constants**: UPPER_SNAKE_CASE (`API_BASE_URL`)
- **Files**: kebab-case (`user-profile.js`)

### Code Formatting

```bash
# Install Prettier
npm install --save-dev prettier

# Format code
npm run format

# Check formatting
npm run format:check
```

`.prettierrc`:
```json
{
  "semi": true,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "es5",
  "printWidth": 100
}
```

---

## Debugging

### Backend Debugging

```bash
# Enable debug logs
DEBUG=* npm run server

# Use Node.js debugger
node --inspect server/index.js
```

### Frontend Debugging

```javascript
// React DevTools
// Install browser extension

// Console logging
console.log('Debug:', { user, courses });

// React Error Boundaries
class ErrorBoundary extends React.Component {
  componentDidCatch(error, errorInfo) {
    console.error('Error:', error, errorInfo);
  }
}
```

---

**© 2026 Janmoh Technologies Private Limited. All Rights Reserved.**
