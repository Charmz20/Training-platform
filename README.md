# AIcharya

**Enterprise-Level AI Training Platform**

[![License](https://img.shields.io/badge/License-Proprietary-red.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-18.x-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18.x-blue.svg)](https://reactjs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-6.x-green.svg)](https://www.mongodb.com/)

**Copyright © 2026 Janmoh Technologies Private Limited. All Rights Reserved.**

A comprehensive, ISO-compliant AI training platform designed for students, instructors, working professionals, and senior citizens. Features multilingual support, hands-on projects, assignment submission system, certification, and compliance with ISO 9001, 27001, and 42001 standards.

## Features

### 🎓 Multi-Category Learning
- **Students**: Academic AI courses with foundational concepts
- **Working Professionals**: Industry-specific AI applications and upskilling
- **Senior Citizens**: Accessible, paced learning with enhanced UX

### 📚 Comprehensive Course Modules
- **Theory Modules**: Rich text content, PDFs, and reading materials
- **Practical Modules**: Code examples, exercises, and hands-on practice
- **Project Modules**: Real-world implementations with rubrics
- **Test Modules**: Assessments with automated grading
- **Assignment System**: Instructor-created assignments with submission and grading workflow

### 🌍 Multilingual NLP Support
- 30+ languages supported
- Automatic language detection
- AI-powered translation
- Multilingual search and content discovery

### 🏆 ISO Compliance
- **ISO 9001**: Quality management system
- **ISO 27001**: Information security management
- **ISO 42001**: AI management system

### 📜 Certification System
- Blockchain-verified certificates
- Digital and printable formats
- Industry-recognized credentials
- Skills and competencies tracking

### 🔍 AI-Powered Search
- Semantic search across all content
- Natural language queries
- Personalized recommendations
- Multi-language support

### 👥 Role-Based Access
- **Student Dashboard**: Course tracking, progress monitoring, certificate management
- **Instructor Dashboard**: Course creation, assignment grading, student analytics
- **Admin Dashboard**: Platform analytics, geographical insights, payment tracking, compliance monitoring

### 📊 Advanced Admin Features
- **Geographical Analytics**: Revenue and user distribution by country/city
- **Payment Management**: Transaction tracking, payment method analytics, revenue trends
- **Team Reports**: Instructor team and student cohort performance
- **Individual Metrics**: Top performer tracking and detailed analytics
- **Self-Improvement Guides**: Platform health metrics and recommendations

## Technology Stack

### Backend
- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication
- Natural.js for NLP
- OpenAI integration for translation

### Frontend
- React 18
- Tailwind CSS
- Radix UI Components
- React Router
- Zustand for state management

## Quick Start

### Prerequisites
- Node.js 18+ 
- MongoDB 6+
- npm or yarn

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd ai-training-platform
```

2. Install dependencies
```bash
npm install
```

3. Configure environment variables
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. Start MongoDB
```bash
# Make sure MongoDB is running on localhost:27017
# Or update MONGODB_URI in .env
```

5. Run the application
```bash
npm run dev
```

The application will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000

## Environment Variables

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/ai-training-platform

# Authentication
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRES_IN=7d

# OpenAI (for translation and AI features)
OPENAI_API_KEY=your-openai-api-key

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Base URL
BASE_URL=http://localhost:5173
```

## API Documentation

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login

### Courses
- `GET /api/courses` - List all courses
- `GET /api/courses/:id` - Get course details
- `POST /api/courses` - Create course (admin/instructor)
- `POST /api/courses/:id/enroll` - Enroll in course
- `GET /api/courses/search` - Search courses

### Learning
- `GET /api/courses/:id/modules` - Get course modules
- `POST /api/courses/:courseId/modules/:moduleId/complete` - Mark module complete

### Certifications
- `POST /api/certifications/generate` - Generate certificate
- `GET /api/certifications/my-certifications` - Get user certificates
- `GET /api/certifications/verify/:certificateNumber` - Verify certificate

### Compliance
- `GET /api/compliance` - Get compliance logs (admin)
- `GET /api/compliance/dashboard` - Compliance dashboard (admin)
- `POST /api/compliance` - Create compliance log (admin)

## Course Categories

- Machine Learning (ML)
- Deep Learning
- Natural Language Processing (NLP)
- Large Language Models (LLMs)
- Small Language Models (SLMs)
- Computer Vision
- Generative AI
- AI Ethics
- AI Coding (Vibe Coding)
- Reinforcement Learning
- AI for Business
- Robotics
- AI in Healthcare
- AI in Finance
- AI in Manufacturing
- AI in Retail
- AI in Agriculture
- AI in Education
- AI Security
- Explainable AI

## Documentation

Comprehensive documentation is available in the `/docs` directory:

- **[DESIGN.md](docs/DESIGN.md)** - System architecture, database design, UI/UX design, security design
- **[DEVELOPMENT.md](docs/DEVELOPMENT.md)** - Development guide, API documentation, testing, code standards
- **[DEPLOYMENT.md](DEPLOYMENT.md)** - Deployment guide for various environments
- **[USER_GUIDE.md](docs/USER_GUIDE.md)** - Complete user guide for students, instructors, and admins
- **[ROLE_BASED_ACCESS.md](ROLE_BASED_ACCESS.md)** - Role-based authentication and access control
- **[ASSIGNMENT_SYSTEM.md](ASSIGNMENT_SYSTEM.md)** - Assignment submission and grading workflow

## Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed deployment instructions including:
- Traditional server deployment
- Docker deployment
- Cloud deployment (AWS, Azure, Google Cloud)
- Database setup and configuration
- Security checklist
- Monitoring and maintenance

## User Roles

### Student
- Enroll in courses
- Complete modules and projects
- Take tests and assessments
- Earn certifications

### Working Professional
- Access industry-specific courses
- Complete professional development tracks
- Earn professional certifications
- Access advanced topics

### Senior Citizen
- Accessible learning interface
- Paced learning modules
- Enhanced UI/UX features
- Supportive learning environment

### Instructor
- Create and manage courses
- Upload content and materials
- Grade assignments
- Monitor student progress

### Admin
- Full platform management
- User management
- Compliance monitoring
- Analytics and reporting

## ISO Compliance Features

### ISO 9001 (Quality Management)
- Quality management system documentation
- Customer satisfaction measurement
- Process monitoring and improvement
- Regular audits and reviews

### ISO 27001 (Information Security)
- Information security management system
- Risk assessment and treatment
- Security controls implementation
- Incident management
- Data encryption and protection

### ISO 42001 (AI Management)
- AI governance framework
- Ethical AI principles
- Bias detection and mitigation
- Transparency and explainability
- Human oversight mechanisms
- AI risk management

## Content Delivery Formats

### E-Modules
- Interactive web-based learning
- Rich media integration
- Progress tracking
- Mobile-responsive

### Print Modules
- PDF generation
- Printable materials
- Offline learning support

### YouTube Integration
- Embedded video lectures
- Playlist management
- Transcript generation
- Multilingual subtitles

## Development

### Project Structure
```
ai-training-platform/
├── server/
│   ├── models/           # MongoDB models
│   ├── routes/           # API routes
│   ├── services/         # Business logic
│   ├── middleware/       # Express middleware
│   └── index.js          # Server entry point
├── src/
│   ├── components/       # React components
│   ├── pages/           # Page components
│   ├── lib/             # Utilities
│   ├── store/           # State management
│   └── App.jsx          # Main app component
├── public/              # Static assets
└── package.json
```

### Running Tests
```bash
npm test
```

### Building for Production
```bash
npm run build
```

## Security

- JWT-based authentication
- Password hashing with bcrypt
- Rate limiting on API endpoints
- Helmet.js for security headers
- CORS configuration
- Input validation and sanitization
- SQL injection prevention
- XSS protection

## Support

For support and questions:
- Email: support@janmoh.com
- Documentation: https://docs.janmoh.com
- Issues: GitHub Issues

## License

Proprietary - Copyright (c) 2026 JANMOH TECHNOLOGIES PRIVATE LIMITED

All rights reserved. This software and associated documentation files are proprietary and confidential.
