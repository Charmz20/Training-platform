# GitHub Push Instructions for AIcharya

**Copyright © 2026 Janmoh Technologies Private Limited. All Rights Reserved.**

## Prerequisites

1. **Git Installed**: Ensure Git is installed on your system
   ```bash
   git --version
   ```

2. **GitHub Account**: Access to https://github.com/Charmz20/Training-platform

3. **Repository Access**: Ensure you have write permissions to the repository

## Step-by-Step Instructions

### 1. Initialize Git Repository (if not already initialized)

```bash
cd C:\Users\91953\CascadeProjects\ai-training-platform
git init
```

### 2. Add Remote Repository

```bash
git remote add origin https://github.com/Charmz20/Training-platform.git
```

If remote already exists, update it:
```bash
git remote set-url origin https://github.com/Charmz20/Training-platform.git
```

### 3. Verify Remote

```bash
git remote -v
```

Expected output:
```
origin  https://github.com/Charmz20/Training-platform.git (fetch)
origin  https://github.com/Charmz20/Training-platform.git (push)
```

### 4. Check Current Status

```bash
git status
```

### 5. Add All Files

```bash
git add .
```

### 6. Commit Changes

```bash
git commit -m "Initial commit: AIcharya Enterprise AI Training Platform

- Complete platform with student, instructor, and admin dashboards
- Assignment submission and grading system
- Multilingual NLP support (30+ languages)
- ISO 9001, 27001, 42001 compliance
- Payment and geographical analytics
- Comprehensive documentation
- Copyright: Janmoh Technologies Private Limited"
```

### 7. Push to GitHub

For first push (creates main branch):
```bash
git branch -M main
git push -u origin main
```

For subsequent pushes:
```bash
git push origin main
```

### 8. Verify on GitHub

Visit: https://github.com/Charmz20/Training-platform

Verify that all files are present:
- ✅ README.md
- ✅ LICENSE
- ✅ COPYRIGHT.md
- ✅ .gitignore
- ✅ package.json
- ✅ server/ directory
- ✅ src/ directory
- ✅ docs/ directory

## Troubleshooting

### Authentication Issues

If you encounter authentication errors:

**Option 1: HTTPS with Personal Access Token**
```bash
# Generate token at: https://github.com/settings/tokens
# Use token as password when prompted
git push origin main
```

**Option 2: SSH**
```bash
# Generate SSH key
ssh-keygen -t ed25519 -C "your_email@example.com"

# Add SSH key to GitHub
# Copy public key
cat ~/.ssh/id_ed25519.pub

# Add at: https://github.com/settings/keys

# Change remote to SSH
git remote set-url origin git@github.com:Charmz20/Training-platform.git

# Push
git push origin main
```

### Large File Issues

If you have files larger than 100MB:

```bash
# Install Git LFS
git lfs install

# Track large files
git lfs track "*.psd"
git lfs track "*.mp4"

# Add .gitattributes
git add .gitattributes

# Commit and push
git commit -m "Add Git LFS tracking"
git push origin main
```

### Merge Conflicts

If remote has changes:

```bash
# Pull remote changes
git pull origin main

# Resolve conflicts in files
# Edit conflicting files manually

# Add resolved files
git add .

# Commit merge
git commit -m "Resolve merge conflicts"

# Push
git push origin main
```

## Branch Strategy

### Main Branch (Production)
```bash
# Current branch
git branch

# Switch to main
git checkout main

# Push to main
git push origin main
```

### Development Branch
```bash
# Create and switch to develop branch
git checkout -b develop

# Push develop branch
git push -u origin develop
```

### Feature Branches
```bash
# Create feature branch
git checkout -b feature/assignment-system

# Work on feature
git add .
git commit -m "Add assignment submission feature"

# Push feature branch
git push -u origin feature/assignment-system

# Create Pull Request on GitHub
# Merge to develop, then to main
```

## Post-Push Checklist

After successful push, verify:

- [ ] All files are visible on GitHub
- [ ] README.md displays correctly
- [ ] LICENSE file is present
- [ ] .gitignore is working (no node_modules, .env files)
- [ ] Documentation links work
- [ ] Repository description is set
- [ ] Topics/tags are added (ai, education, training, iso-compliance)
- [ ] Repository is set to private (if required)

## Setting Repository Details on GitHub

1. **Go to Repository Settings**
   - Visit: https://github.com/Charmz20/Training-platform/settings

2. **Update Description**
   ```
   AIcharya - Enterprise-Level AI Training Platform with ISO Compliance | © 2026 Janmoh Technologies Private Limited
   ```

3. **Add Topics**
   - ai-training
   - education-platform
   - iso-compliance
   - multilingual
   - certification
   - nodejs
   - react
   - mongodb

4. **Set Visibility**
   - Private (recommended for proprietary software)
   - Or Public (if open-sourcing)

5. **Add Website URL**
   ```
   https://aicharya.com (when deployed)
   ```

## Continuous Updates

For future updates:

```bash
# Check status
git status

# Add changes
git add .

# Commit with descriptive message
git commit -m "feat: add new feature description"

# Push
git push origin main
```

## Commit Message Convention

Follow Conventional Commits:

```bash
# Features
git commit -m "feat: add payment gateway integration"

# Bug fixes
git commit -m "fix: resolve authentication timeout issue"

# Documentation
git commit -m "docs: update API documentation"

# Refactoring
git commit -m "refactor: optimize database queries"

# Tests
git commit -m "test: add unit tests for auth module"

# Chores
git commit -m "chore: update dependencies"
```

## Important Notes

1. **Never commit sensitive data**:
   - .env files (already in .gitignore)
   - API keys
   - Database credentials
   - Private keys

2. **Always review before pushing**:
   ```bash
   git diff
   git status
   ```

3. **Keep commits atomic**:
   - One logical change per commit
   - Clear, descriptive messages

4. **Pull before push**:
   ```bash
   git pull origin main
   git push origin main
   ```

## Support

For issues with GitHub push:
- GitHub Docs: https://docs.github.com
- Git Documentation: https://git-scm.com/doc

For AIcharya platform issues:
- Email: support@janmoh.com
- Repository Issues: https://github.com/Charmz20/Training-platform/issues

---

**© 2026 Janmoh Technologies Private Limited. All Rights Reserved.**
