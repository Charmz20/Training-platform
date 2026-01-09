# AIcharya - Design Documentation

**Copyright © 2026 Janmoh Technologies Private Limited. All Rights Reserved.**

## Table of Contents
1. [System Architecture](#system-architecture)
2. [Database Design](#database-design)
3. [UI/UX Design](#uiux-design)
4. [Security Design](#security-design)
5. [Scalability Design](#scalability-design)

---

## System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     AIcharya Platform                        │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐  │
│  │   Frontend   │    │   Backend    │    │   Database   │  │
│  │   (React)    │◄──►│  (Node.js)   │◄──►│  (MongoDB)   │  │
│  │              │    │   Express    │    │              │  │
│  └──────────────┘    └──────────────┘    └──────────────┘  │
│         │                    │                    │          │
│         │                    │                    │          │
│  ┌──────▼────────────────────▼────────────────────▼──────┐  │
│  │              External Services                         │  │
│  │  • OpenAI (Translation & NLP)                         │  │
│  │  • Payment Gateway (Stripe/Razorpay)                  │  │
│  │  • Email Service (SendGrid/AWS SES)                   │  │
│  │  • Cloud Storage (AWS S3/Azure Blob)                  │  │
│  └────────────────────────────────────────────────────────┘  │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

### Technology Stack

#### Frontend
- **Framework**: React 18
- **Routing**: React Router v6
- **State Management**: Zustand (lightweight)
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI
- **Icons**: Lucide React
- **Build Tool**: Vite
- **Code Highlighting**: Prism.js
- **Markdown**: React Markdown
- **Charts**: Recharts

#### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcrypt
- **Validation**: express-validator
- **Security**: Helmet, CORS, Rate Limiting
- **File Upload**: Multer
- **Image Processing**: Sharp

#### NLP & AI Services
- **Language Detection**: Franc
- **NLP Processing**: Natural.js, Compromise
- **Translation**: OpenAI API
- **Semantic Search**: Custom implementation

---

## Database Design

### Entity Relationship Diagram

```
┌─────────────┐         ┌─────────────┐         ┌─────────────┐
│    User     │         │   Course    │         │   Module    │
├─────────────┤         ├─────────────┤         ├─────────────┤
│ _id         │         │ _id         │         │ _id         │
│ email       │         │ title       │         │ courseId    │
│ password    │◄───┐    │ description │         │ title       │
│ firstName   │    │    │ category    │◄────────│ content     │
│ lastName    │    │    │ instructor  │         │ type        │
│ userCategory│    │    │ modules[]   │         │ duration    │
│ enrollments │    │    │ pricing     │         └─────────────┘
│ certs[]     │    │    │ languages[] │
└─────────────┘    │    └─────────────┘
                   │
                   │    ┌─────────────┐         ┌─────────────┐
                   │    │ Assignment  │         │ Submission  │
                   │    ├─────────────┤         ├─────────────┤
                   │    │ _id         │         │ _id         │
                   │    │ courseId    │         │ assignmentId│
                   └────│ instructorId│         │ studentId   │
                        │ title       │◄────────│ content     │
                        │ dueDate     │         │ grade       │
                        │ rubric      │         │ feedback    │
                        └─────────────┘         └─────────────┘

┌─────────────┐         ┌─────────────┐         ┌─────────────┐
│Certification│         │   Payment   │         │ComplianceLog│
├─────────────┤         ├─────────────┤         ├─────────────┤
│ _id         │         │ _id         │         │ _id         │
│ userId      │         │ userId      │         │ standard    │
│ courseId    │         │ courseId    │         │ auditDate   │
│ certNumber  │         │ amount      │         │ result      │
│ issuedDate  │         │ status      │         │ findings    │
│ isoDetails  │         │ gateway     │         │ iso9001     │
│ blockchain  │         │ location    │         │ iso27001    │
└─────────────┘         └─────────────┘         │ iso42001    │
                                                 └─────────────┘
```

### Collections Schema

#### Users Collection
```javascript
{
  _id: ObjectId,
  email: String (unique, indexed),
  password: String (hashed),
  firstName: String,
  lastName: String,
  userCategory: Enum ['student', 'instructor', 'working_professional', 'senior_citizen', 'admin'],
  enrolledCourses: [{
    courseId: ObjectId,
    enrolledAt: Date,
    progress: Number,
    status: String,
    completedModules: [ObjectId]
  }],
  certifications: [ObjectId],
  preferredLanguage: String,
  isActive: Boolean,
  lastLogin: Date,
  createdAt: Date
}
```

#### Courses Collection
```javascript
{
  _id: ObjectId,
  title: String (indexed),
  description: String,
  category: Enum ['ML', 'NLP', 'Computer Vision', 'LLMs', ...],
  targetAudience: [String],
  level: Enum ['beginner', 'intermediate', 'advanced'],
  instructor: ObjectId (ref: User),
  modules: [ObjectId] (ref: Module),
  pricing: {
    type: Enum ['free', 'paid'],
    amount: Number,
    currency: String
  },
  languages: [String],
  rating: {
    average: Number,
    count: Number
  },
  enrollmentCount: Number,
  isPublished: Boolean,
  createdAt: Date
}
```

#### Assignments Collection
```javascript
{
  _id: ObjectId,
  courseId: ObjectId (ref: Course),
  instructorId: ObjectId (ref: User),
  title: String,
  description: String,
  instructions: String,
  dueDate: Date,
  totalPoints: Number,
  rubric: [{
    criterion: String,
    maxPoints: Number,
    levels: [{
      name: String,
      points: Number,
      description: String
    }]
  }],
  isPublished: Boolean
}
```

### Indexing Strategy

**Performance Indexes:**
- `users.email` - Unique index for authentication
- `courses.category` - Compound index for filtering
- `courses.instructor` - Index for instructor queries
- `assignments.courseId` - Index for course assignments
- `submissions.studentId` - Index for student submissions
- `payments.userId` - Index for user payment history
- `payments.metadata.location.country` - Index for geographical analytics

---

## UI/UX Design

### Design Principles

1. **Accessibility First**
   - WCAG 2.1 AA compliance
   - Keyboard navigation support
   - Screen reader compatibility
   - High contrast mode support

2. **Responsive Design**
   - Mobile-first approach
   - Breakpoints: 640px, 768px, 1024px, 1280px
   - Fluid typography and spacing

3. **User-Centric**
   - Role-based interfaces
   - Intuitive navigation
   - Clear visual hierarchy
   - Consistent design language

### Color Palette

```css
/* Primary Colors */
--blue-600: #2563eb;
--purple-600: #9333ea;
--indigo-700: #4338ca;

/* Secondary Colors */
--green-600: #16a34a;
--yellow-600: #ca8a04;
--red-600: #dc2626;

/* Neutral Colors */
--gray-50: #f9fafb;
--gray-900: #111827;
```

### Typography

```css
/* Font Family */
font-family: 'Inter', system-ui, sans-serif;

/* Font Sizes */
--text-xs: 0.75rem;    /* 12px */
--text-sm: 0.875rem;   /* 14px */
--text-base: 1rem;     /* 16px */
--text-lg: 1.125rem;   /* 18px */
--text-xl: 1.25rem;    /* 20px */
--text-2xl: 1.5rem;    /* 24px */
--text-4xl: 2.25rem;   /* 36px */
```

### Component Library

#### Buttons
- **Primary**: Blue gradient, white text
- **Secondary**: White background, gray border
- **Danger**: Red background, white text
- **Ghost**: Transparent, hover effect

#### Cards
- White background
- Rounded corners (12px)
- Shadow on hover
- Padding: 24px

#### Forms
- Input fields with focus states
- Validation feedback
- Error messages
- Helper text

### User Flows

#### Student Registration Flow
```
Landing Page → Role Selection → Registration Form → 
Email Verification → Student Dashboard → Course Catalog
```

#### Course Enrollment Flow
```
Course Catalog → Course Detail → Enroll Button → 
Payment (if paid) → Learning Module → Progress Tracking
```

#### Assignment Submission Flow
```
Course Dashboard → Assignments Tab → Select Assignment → 
Submit Work → Instructor Review → Receive Grade & Feedback
```

---

## Security Design

### Authentication & Authorization

#### JWT Token Structure
```javascript
{
  header: {
    alg: "HS256",
    typ: "JWT"
  },
  payload: {
    userId: "ObjectId",
    iat: timestamp,
    exp: timestamp + 7days
  },
  signature: HMAC-SHA256(header + payload, secret)
}
```

#### Role-Based Access Control (RBAC)

| Role | Permissions |
|------|-------------|
| **Student** | View courses, enroll, submit assignments, view certificates |
| **Instructor** | Create courses, grade assignments, view analytics |
| **Admin** | Full platform access, user management, compliance monitoring |

### Data Protection

#### Password Security
- **Algorithm**: bcrypt
- **Salt Rounds**: 12
- **Min Length**: 8 characters
- **Complexity**: Enforced on frontend

#### Data Encryption
- **In Transit**: TLS 1.3
- **At Rest**: MongoDB encryption
- **Sensitive Fields**: Additional AES-256 encryption

### Security Headers (Helmet.js)
```javascript
{
  contentSecurityPolicy: true,
  crossOriginEmbedderPolicy: true,
  crossOriginOpenerPolicy: true,
  crossOriginResourcePolicy: true,
  dnsPrefetchControl: true,
  frameguard: { action: 'deny' },
  hidePoweredBy: true,
  hsts: true,
  ieNoOpen: true,
  noSniff: true,
  referrerPolicy: { policy: 'no-referrer' },
  xssFilter: true
}
```

### Rate Limiting
- **API Endpoints**: 100 requests per 15 minutes per IP
- **Authentication**: 5 failed attempts = 15 minute lockout
- **File Upload**: 10 MB max size, 5 files per hour

---

## Scalability Design

### Horizontal Scaling

#### Load Balancing
```
                    ┌──────────────┐
                    │ Load Balancer│
                    │   (Nginx)    │
                    └──────┬───────┘
                           │
            ┌──────────────┼──────────────┐
            │              │              │
      ┌─────▼─────┐  ┌─────▼─────┐  ┌─────▼─────┐
      │  Node.js  │  │  Node.js  │  │  Node.js  │
      │ Instance 1│  │ Instance 2│  │ Instance 3│
      └─────┬─────┘  └─────┬─────┘  └─────┬─────┘
            │              │              │
            └──────────────┼──────────────┘
                           │
                    ┌──────▼───────┐
                    │   MongoDB    │
                    │   Cluster    │
                    └──────────────┘
```

### Caching Strategy

#### Redis Cache Layers
1. **Session Cache**: User sessions and JWT tokens
2. **Data Cache**: Frequently accessed courses and modules
3. **Query Cache**: Complex aggregation results
4. **CDN Cache**: Static assets and media files

### Database Optimization

#### MongoDB Sharding
- **Shard Key**: `userId` for user-centric collections
- **Shard Key**: `courseId` for course-centric collections
- **Replica Sets**: 3-node replica sets per shard

#### Query Optimization
- Compound indexes for common queries
- Aggregation pipeline optimization
- Connection pooling (min: 10, max: 100)

### Microservices Architecture (Future)

```
┌─────────────────────────────────────────────────────┐
│                 API Gateway                          │
└──────┬──────────┬──────────┬──────────┬────────────┘
       │          │          │          │
   ┌───▼───┐  ┌───▼───┐  ┌───▼───┐  ┌───▼───┐
   │ Auth  │  │Course │  │Payment│  │ NLP   │
   │Service│  │Service│  │Service│  │Service│
   └───────┘  └───────┘  └───────┘  └───────┘
```

### Performance Targets

| Metric | Target |
|--------|--------|
| **Page Load Time** | < 2 seconds |
| **API Response Time** | < 200ms (p95) |
| **Database Query Time** | < 50ms (p95) |
| **Concurrent Users** | 10,000+ |
| **Uptime** | 99.9% |

---

## ISO Compliance Design

### ISO 9001 (Quality Management)
- Quality metrics tracking
- Customer satisfaction surveys
- Continuous improvement processes
- Document control system

### ISO 27001 (Information Security)
- Risk assessment framework
- Security incident management
- Access control policies
- Data protection measures

### ISO 42001 (AI Management)
- AI governance framework
- Bias detection and mitigation
- Transparency and explainability
- Human oversight mechanisms

---

**© 2026 Janmoh Technologies Private Limited. All Rights Reserved.**
