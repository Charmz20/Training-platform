# Role-Based Access Control - AI Training Platform

## Overview

The AI Training Platform now includes comprehensive role-based authentication with dedicated views and dashboards for different user types.

## User Roles

### 1. **Student** 👨‍🎓
Students are learners who enroll in courses to gain AI knowledge and skills.

#### Features:
- Browse and search courses
- Enroll in courses
- Access learning modules (theory, practical, projects, tests)
- Track learning progress
- Earn certifications
- View personal achievements
- Manage learning preferences

#### Dashboard: `/dashboard/student`
- Course enrollment overview
- Progress tracking
- Learning statistics
- Quick actions (browse courses, view certificates)
- Recent activity feed
- Achievement badges

#### Registration:
```
Role: student
Access: Public registration
Default redirect: /dashboard/student
```

---

### 2. **Instructor / Tutor** 👨‍🏫
Instructors create and manage courses, track student progress, and earn revenue.

#### Features:
- Create and publish courses
- Design course curriculum and modules
- Add theory, practical, and project content
- Create assessments and quizzes
- Track student enrollments
- View course analytics
- Manage course pricing
- Respond to student reviews
- Monitor revenue

#### Dashboard: `/dashboard/instructor`
- Course management interface
- Student enrollment statistics
- Revenue tracking
- Average rating display
- Course creation tools
- Analytics and insights

#### Registration:
```
Role: instructor
Access: Public registration
Default redirect: /dashboard/instructor
```

---

### 3. **Working Professional** 💼
Professionals seeking to upskill with industry-specific AI training.

#### Features:
- Same as Student role
- Access to advanced courses
- Industry-specific certifications
- Professional development tracking

#### Dashboard: `/dashboard/student`
- Enhanced with professional features
- Career advancement tracking
- Industry-specific recommendations

---

### 4. **Senior Citizen** 👴
Senior learners with accessible, paced learning experiences.

#### Features:
- Same as Student role
- Enhanced accessibility options
- Paced learning modules
- Simplified interface options

#### Dashboard: `/dashboard/student`
- Enhanced accessibility features
- Larger fonts and high contrast options
- Simplified navigation

---

### 5. **Admin** 🛡️
Platform administrators with full system access.

#### Features:
- All instructor and student features
- User management
- ISO compliance monitoring
- Platform analytics
- Content moderation
- Certificate management
- System configuration

#### Dashboard: `/admin`
- Platform-wide statistics
- ISO compliance dashboard
- User management tools
- System health monitoring

#### Access:
```
Role: admin
Access: Manual database assignment
Default redirect: /admin
```

---

## Authentication Flow

### Registration Process

1. **Role Selection Page** (`/get-started`)
   - User chooses their role (Student, Instructor, Professional)
   - Visual cards showing features for each role
   - Redirects to registration with role pre-selected

2. **Registration** (`/register?role=<role>`)
   - Email and password
   - First name and last name
   - Role selection (pre-filled from role selection page)
   - Preferred language
   - Creates account and generates JWT token

3. **Automatic Redirect**
   - Student → `/dashboard/student`
   - Instructor → `/dashboard/instructor`
   - Admin → `/admin`

### Login Process

1. **Login Page** (`/login`)
   - Email and password authentication
   - JWT token generation
   - User data stored in localStorage

2. **Role-Based Redirect**
   ```javascript
   if (userCategory === 'instructor') {
     navigate('/dashboard/instructor');
   } else if (userCategory === 'admin') {
     navigate('/admin');
   } else {
     navigate('/dashboard/student');
   }
   ```

---

## API Endpoints

### Authentication
```
POST /api/auth/register
Body: { email, password, firstName, lastName, userCategory, preferredLanguage }
Response: { token, user }

POST /api/auth/login
Body: { email, password }
Response: { token, user }
```

### User Management
```
GET /api/users/me
Headers: Authorization: Bearer <token>
Response: { user }

PUT /api/users/me
Headers: Authorization: Bearer <token>
Body: { firstName, lastName, bio, preferredLanguage, learningPreferences }
```

---

## Protected Routes

### Student Routes
- `/dashboard/student` - Student dashboard
- `/courses` - Browse courses
- `/courses/:id` - Course details
- `/learning/:courseId` - Learning interface
- `/certifications` - My certificates
- `/profile` - User profile

### Instructor Routes
- `/dashboard/instructor` - Instructor dashboard
- `/instructor/create-course` - Create new course
- `/instructor/courses/:id/edit` - Edit course
- `/instructor/courses/:id/analytics` - Course analytics

### Admin Routes
- `/admin` - Admin dashboard
- `/admin/users` - User management
- `/admin/compliance` - ISO compliance
- `/admin/courses` - Course moderation

---

## Middleware Protection

### Backend Middleware
```javascript
// Authenticate any user
authenticate

// Authorize specific roles
authorize('admin', 'instructor')

// Optional authentication
optionalAuth
```

### Frontend Route Protection
```javascript
// Check if user is logged in
const token = localStorage.getItem('token');
const user = JSON.parse(localStorage.getItem('user'));

// Redirect if not authenticated
if (!token) navigate('/login');

// Check role
if (user.userCategory !== 'instructor') {
  navigate('/dashboard/student');
}
```

---

## User Interface Differences

### Student View
- **Focus**: Learning and progress
- **Primary Actions**: Enroll, Continue Learning, View Certificates
- **Dashboard**: Course progress, achievements, learning stats
- **Navigation**: Courses, My Learning, Certificates, Profile

### Instructor View
- **Focus**: Teaching and course management
- **Primary Actions**: Create Course, Edit Course, View Analytics
- **Dashboard**: Course list, student count, revenue, ratings
- **Navigation**: My Courses, Create Course, Analytics, Profile

### Admin View
- **Focus**: Platform management and compliance
- **Primary Actions**: Manage Users, Monitor Compliance, View Analytics
- **Dashboard**: Platform stats, ISO compliance, system health
- **Navigation**: Users, Courses, Compliance, Analytics, Settings

---

## Role Switching

Users cannot switch roles after registration. Each account is tied to a specific role. To access different role features:

1. **Create separate accounts** for different roles
2. **Contact admin** to change role (requires manual database update)

---

## Security Features

### JWT Token
- Expires in 7 days (configurable)
- Stored in localStorage
- Sent with every API request
- Contains user ID only (no sensitive data)

### Password Security
- Minimum 8 characters
- Hashed with bcrypt (12 salt rounds)
- Never sent in API responses

### Role Verification
- Backend validates role on every protected endpoint
- Frontend checks role for UI rendering
- Unauthorized access returns 403 Forbidden

---

## Testing Accounts

### Create Test Accounts

**Student:**
```bash
POST /api/auth/register
{
  "email": "student@test.com",
  "password": "Student123",
  "firstName": "John",
  "lastName": "Student",
  "userCategory": "student"
}
```

**Instructor:**
```bash
POST /api/auth/register
{
  "email": "instructor@test.com",
  "password": "Instructor123",
  "firstName": "Jane",
  "lastName": "Instructor",
  "userCategory": "instructor"
}
```

**Admin (Manual Database):**
```javascript
// Connect to MongoDB
use ai-training-platform

// Update user to admin
db.users.updateOne(
  { email: "admin@test.com" },
  { $set: { userCategory: "admin" } }
)
```

---

## Summary

✅ **Student Login & View** - Complete dashboard with course tracking
✅ **Instructor Login & View** - Complete dashboard with course management
✅ **Role Selection** - Visual role picker before registration
✅ **Automatic Redirects** - Role-based navigation after login
✅ **Protected Routes** - Backend and frontend authorization
✅ **Separate Dashboards** - Unique interfaces for each role

The platform now has full role-based access control with dedicated views for students and instructors!
