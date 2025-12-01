# Quick Reference Guide

## Installation

```bash
# No installation needed - use npx
npx @cwt-build/backfire my-api

# Or install globally
npm install -g @cwt-build/backfire
```

## Basic Usage

```bash
# Create new project (interactive)
npx @cwt-build/backfire my-api

# Create with defaults (no prompts)
npx @cwt-build/backfire my-api --yes

# Initialize in current directory
npx @cwt-build/backfire init
```

## Command Options

| Option | Short | Description | Default |
|--------|-------|-------------|---------|
| `--language` | `-l` | javascript or typescript | javascript |
| `--port` | `-p` | Server port number | 5000 |
| `--database` | `-d` | Database name | project-name |
| `--yes` | `-y` | Skip all prompts | false |
| `--skip-install` | - | Skip npm install | false |
| `--skip-git` | - | Skip git init | false |
| `--help` | `-h` | Show help | - |
| `--version` | `-V` | Show version | - |

## Examples

### JavaScript Project
```bash
npx @cwt-build/backfire my-api --language javascript
```

### TypeScript Project
```bash
npx @cwt-build/backfire my-api --language typescript
```

### Custom Port
```bash
npx @cwt-build/backfire my-api --port 3000
```

### Skip Installation
```bash
npx @cwt-build/backfire my-api --skip-install
cd my-api
npm install
```

### Complete Example
```bash
npx @cwt-build/backfire my-api \
  --language typescript \
  --port 8000 \
  --database my_db \
  --yes
```

## After Generation

### 1. Navigate to Project
```bash
cd my-api
```

### 2. Configure Environment
```bash
cp .env.example .env
# Edit .env with your MongoDB URI and other settings
```

### 3. Install Dependencies (if skipped)
```bash
npm install
```

### 4. Start Development Server
```bash
npm run dev
```

### 5. Build (TypeScript projects)
```bash
npm run build
npm start
```

## Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server with hot reload |
| `npm start` | Start production server |
| `npm run build` | Build TypeScript to JavaScript (TS only) |
| `npm test` | Run tests (if enabled) |
| `npm run lint` | Check code for errors |
| `npm run lint:fix` | Auto-fix linting errors |
| `npm run format` | Format code with Prettier |

## Environment Variables

Required in `.env`:

```env
# Server
NODE_ENV=development
PORT=5000

# Database
MONGODB_URI=mongodb://localhost:27017/your_db

# JWT
JWT_SECRET=your_secret_key_here
JWT_EXPIRE=7d

# CORS
CORS_ORIGIN=http://localhost:3000
```

Optional (based on features):

```env
# Email (Nodemailer)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-password

# Email (SendGrid)
SENDGRID_API_KEY=your_api_key

# Logging
LOG_LEVEL=info
```

## API Endpoints

### Authentication
```
POST   /api/v1/auth/register
POST   /api/v1/auth/login
POST   /api/v1/auth/logout
GET    /api/v1/auth/me
PUT    /api/v1/auth/update-password
```

### Users (Admin)
```
GET    /api/v1/users
GET    /api/v1/users/:id
```

### Health
```
GET    /health
```

### Documentation (if Swagger enabled)
```
GET    /api-docs
```

## Testing the API

### Register User
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Get Current User
```bash
curl -X GET http://localhost:5000/api/v1/auth/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Docker Commands (if Docker enabled)

```bash
# Build and start
docker-compose up -d

# View logs
docker-compose logs -f

# Stop
docker-compose down

# Rebuild
docker-compose up -d --build
```

## Common Issues

### Port Already in Use
```bash
# Change PORT in .env file
PORT=3001
```

### MongoDB Connection Error
```bash
# Make sure MongoDB is running
# Update MONGODB_URI in .env
MONGODB_URI=mongodb://localhost:27017/your_db
```

### TypeScript Build Errors
```bash
# Clean and rebuild
rm -rf dist
npm run build
```

## Project Structure

```
my-api/
├── src/
│   ├── config/         # Database, logger configs
│   ├── controllers/    # Route controllers
│   ├── middleware/     # Custom middleware
│   ├── models/        # Mongoose models
│   ├── routes/        # API routes
│   ├── utils/         # Helper functions
│   └── validators/    # Input validation
├── .env               # Environment variables
├── server.js/ts       # Entry point
└── package.json       # Dependencies & scripts
```

## Need Help?

- 📚 Full documentation: See README.md
- 🐛 Report issues: GitHub Issues
- 💬 Get support: hello@cwt.build
- 🌐 Visit: https://cwt.build

## Tips

1. **Always** configure `.env` before starting
2. Use **TypeScript** for better type safety
3. Enable **Swagger** for API documentation
4. Include **testing** for production apps
5. Use **Docker** for consistent environments
6. Enable **logging** for debugging

---

Generated with @cwt-build/backfire
