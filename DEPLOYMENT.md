# AI Training Platform - Deployment Guide

## Overview

This guide provides instructions for deploying the AI Training Platform to production environments.

## Prerequisites

- Node.js 18+ installed
- MongoDB 6+ instance (local or cloud)
- Domain name (optional but recommended)
- SSL certificate (for HTTPS)
- OpenAI API key (for translation features)

## Environment Setup

### 1. Clone and Install

```bash
cd C:\Users\91953\CascadeProjects\ai-training-platform
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the root directory:

```env
# Server
PORT=3000
NODE_ENV=production

# Database
MONGODB_URI=mongodb://localhost:27017/ai-training-platform

# Authentication
JWT_SECRET=your-super-secret-jwt-key-min-32-characters
JWT_EXPIRES_IN=7d

# OpenAI (for translations)
OPENAI_API_KEY=sk-your-openai-api-key

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# URLs
BASE_URL=https://yourdomain.com
API_URL=https://yourdomain.com/api

# File Upload
MAX_FILE_SIZE=52428800
UPLOAD_DIR=./uploads

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### 3. Build Frontend

```bash
npm run build
```

This creates optimized production files in the `dist/` directory.

## Deployment Options

### Option 1: Traditional Server (VPS/Dedicated)

#### Install PM2 (Process Manager)

```bash
npm install -g pm2
```

#### Start Application

```bash
pm2 start server/index.js --name ai-training-platform
pm2 save
pm2 startup
```

#### Configure Nginx Reverse Proxy

Create `/etc/nginx/sites-available/ai-training-platform`:

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    # Redirect to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com;

    ssl_certificate /path/to/ssl/certificate.crt;
    ssl_certificate_key /path/to/ssl/private.key;

    # Frontend
    location / {
        root /path/to/ai-training-platform/dist;
        try_files $uri $uri/ /index.html;
    }

    # API
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Uploads
    location /uploads {
        alias /path/to/ai-training-platform/uploads;
    }
}
```

Enable site:

```bash
sudo ln -s /etc/nginx/sites-available/ai-training-platform /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### Option 2: Docker Deployment

#### Create Dockerfile

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["node", "server/index.js"]
```

#### Create docker-compose.yml

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - MONGODB_URI=mongodb://mongo:27017/ai-training-platform
    depends_on:
      - mongo
    volumes:
      - ./uploads:/app/uploads

  mongo:
    image: mongo:6
    volumes:
      - mongo-data:/data/db
    ports:
      - "27017:27017"

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./dist:/usr/share/nginx/html
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - app

volumes:
  mongo-data:
```

#### Deploy

```bash
docker-compose up -d
```

### Option 3: Cloud Platform (Heroku, AWS, Azure)

#### Heroku

```bash
# Install Heroku CLI
heroku login
heroku create ai-training-platform

# Add MongoDB addon
heroku addons:create mongolab

# Set environment variables
heroku config:set JWT_SECRET=your-secret
heroku config:set OPENAI_API_KEY=your-key

# Deploy
git push heroku main
```

#### AWS Elastic Beanstalk

```bash
# Install EB CLI
eb init -p node.js ai-training-platform
eb create production
eb deploy
```

## Database Setup

### Initialize MongoDB

```bash
# Connect to MongoDB
mongosh

# Create database
use ai-training-platform

# Create indexes
db.users.createIndex({ email: 1 }, { unique: true })
db.courses.createIndex({ title: "text", description: "text", tags: "text" })
db.certifications.createIndex({ certificateNumber: 1 }, { unique: true })
```

### Seed Initial Data (Optional)

Create `server/seed.js`:

```javascript
import mongoose from 'mongoose';
import User from './models/User.js';
import Course from './models/Course.js';

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  
  // Create admin user
  const admin = new User({
    email: 'admin@example.com',
    password: 'Admin@123',
    firstName: 'Admin',
    lastName: 'User',
    userCategory: 'admin'
  });
  await admin.save();
  
  console.log('Seed completed');
  process.exit(0);
}

seed();
```

Run: `node server/seed.js`

## Security Checklist

- [ ] Change default JWT_SECRET
- [ ] Enable HTTPS/SSL
- [ ] Configure CORS properly
- [ ] Set up rate limiting
- [ ] Enable MongoDB authentication
- [ ] Configure firewall rules
- [ ] Set up backup strategy
- [ ] Enable logging and monitoring
- [ ] Configure CSP headers
- [ ] Implement input validation
- [ ] Set up DDoS protection

## Monitoring

### PM2 Monitoring

```bash
pm2 monit
pm2 logs ai-training-platform
```

### Health Check Endpoint

```bash
curl https://yourdomain.com/api/health
```

## Backup Strategy

### MongoDB Backup

```bash
# Daily backup script
mongodump --uri="mongodb://localhost:27017/ai-training-platform" --out=/backups/$(date +%Y%m%d)

# Restore
mongorestore --uri="mongodb://localhost:27017/ai-training-platform" /backups/20260109
```

### File Uploads Backup

```bash
# Sync uploads directory
rsync -avz ./uploads/ /backups/uploads/
```

## Scaling

### Horizontal Scaling

- Use load balancer (Nginx, HAProxy)
- Deploy multiple app instances
- Use MongoDB replica set
- Implement Redis for session storage

### Vertical Scaling

- Increase server resources (CPU, RAM)
- Optimize database queries
- Enable caching (Redis, CDN)
- Compress static assets

## Troubleshooting

### Application Won't Start

```bash
# Check logs
pm2 logs ai-training-platform

# Check MongoDB connection
mongosh --eval "db.adminCommand('ping')"

# Verify environment variables
pm2 env 0
```

### High Memory Usage

```bash
# Monitor memory
pm2 monit

# Restart application
pm2 restart ai-training-platform
```

### Database Connection Issues

```bash
# Check MongoDB status
sudo systemctl status mongod

# Check connection string
echo $MONGODB_URI
```

## Maintenance

### Update Application

```bash
git pull origin main
npm install
npm run build
pm2 restart ai-training-platform
```

### Database Maintenance

```bash
# Compact database
mongosh
use ai-training-platform
db.runCommand({ compact: 'users' })
db.runCommand({ compact: 'courses' })
```

## Support

For deployment issues:
- Check logs: `pm2 logs`
- Review documentation
- Contact: support@janmoh.com

## License

Proprietary - Copyright (c) 2026 JANMOH TECHNOLOGIES PRIVATE LIMITED
