import { ProjectConfig, FeatureSet } from '../../types';

export class TemplateGenerators {
  constructor(
    private config: ProjectConfig,
    private features: FeatureSet
  ) {}

  generateEnvExample(): string {
    let env = `# Environment Configuration
NODE_ENV=development
PORT=${this.config.port}

# Database
MONGODB_URI=mongodb://localhost:27017/${this.config.databaseName}

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d

# CORS
CORS_ORIGIN=http://localhost:3000
`;

    if (this.features.feature_rate_limiting) {
      env += `
# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
`;
    }

    if (this.features.feature_email && this.features.feature_email_provider === 'nodemailer') {
      env += `
# Email Configuration (Nodemailer)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=noreply@yourdomain.com
`;
    }

    if (this.features.feature_email && this.features.feature_email_provider === 'sendgrid') {
      env += `
# Email Configuration (SendGrid)
SENDGRID_API_KEY=your_sendgrid_api_key
SENDGRID_FROM_EMAIL=noreply@yourdomain.com
`;
    }

    return env;
  }

  generateGitignore(): string {
    return `node_modules/
.env
.env.local
logs/
*.log
.DS_Store
dist/
build/
coverage/
${this.config.language === 'typescript' ? '*.tsbuildinfo\n' : ''}${
      this.features.feature_file_upload ? 'uploads/\n' : ''
    }${this.features.feature_docker ? '.docker/\n' : ''}`;
  }

  generateReadme(): string {
    let readme = `# ${this.config.projectName}

${this.config.projectDescription}

## 🚀 Quick Start

\`\`\`bash
# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env with your configuration

${
  this.config.language === 'typescript' ? '# Build TypeScript\nnpm run build\n\n' : ''
}# Start development server
npm run dev
\`\`\`

The API will be available at http://localhost:${this.config.port}

${
  this.features.feature_swagger
    ? `## 📚 API Documentation

Visit http://localhost:${this.config.port}/api-docs for interactive API documentation.

`
    : ''
}## 🎯 Features

`;

    // List features
    const featuresList: string[] = [];
    if (this.features.auth_register) featuresList.push('User Registration');
    if (this.features.auth_login) featuresList.push('User Login & Authentication');
    if (this.features.auth_logout) featuresList.push('User Logout');
    if (this.features.auth_forgot_password) featuresList.push('Password Recovery');
    if (this.features.auth_update_password) featuresList.push('Password Update');
    if (this.features.auth_email_verification) featuresList.push('Email Verification');
    if (this.features.user_get_current) featuresList.push('Get Current User Profile');
    if (this.features.user_update_profile) featuresList.push('Update User Profile');
    if (this.features.user_get_all) featuresList.push('Admin: Get All Users');
    if (this.features.user_get_by_id) featuresList.push('Admin: Get User by ID');
    if (this.features.feature_file_upload) featuresList.push('File Upload Support');
    if (this.features.feature_pagination) featuresList.push('Pagination');
    if (this.features.feature_search) featuresList.push('Search & Filtering');
    if (this.features.feature_email) featuresList.push('Email Service Integration');
    if (this.features.feature_logging) featuresList.push('Advanced Logging');
    if (this.features.feature_swagger) featuresList.push('API Documentation (Swagger)');
    if (this.features.feature_rate_limiting) featuresList.push('Rate Limiting');
    if (this.features.feature_cors) featuresList.push('CORS Support');
    if (this.features.feature_helmet) featuresList.push('Security Headers (Helmet)');

    readme += featuresList.map((f) => `- ${f}`).join('\n');

    readme += `

## 🛠️ Built With

- Node.js
- Express.js
- MongoDB with Mongoose
- JWT Authentication
- bcrypt for password hashing
${this.config.language === 'typescript' ? '- TypeScript\n' : ''}${
      this.features.feature_email
        ? `- ${
            this.features.feature_email_provider === 'nodemailer' ? 'Nodemailer' : 'SendGrid'
          } for emails\n`
        : ''
    }${
      this.features.feature_logging
        ? `- ${
            this.features.feature_logging_provider === 'winston' ? 'Winston' : 'Pino'
          } for logging\n`
        : ''
    }${this.features.feature_swagger ? '- Swagger/OpenAPI Documentation\n' : ''}${
      this.features.feature_testing ? '- Jest for testing\n' : ''
    }${this.features.feature_docker ? '- Docker & Docker Compose\n' : ''}
## 📝 API Endpoints

### Authentication
${
  this.features.auth_register ? '- `POST /api/v1/auth/register` - Register new user\n' : ''
}${this.features.auth_login ? '- `POST /api/v1/auth/login` - Login user\n' : ''}${
      this.features.auth_logout ? '- `POST /api/v1/auth/logout` - Logout user\n' : ''
    }${
      this.features.user_get_current ? '- `GET /api/v1/auth/me` - Get current user profile\n' : ''
    }${
      this.features.auth_update_password
        ? '- `PUT /api/v1/auth/update-password` - Update password\n'
        : ''
    }
### Users
${this.features.user_get_all ? '- `GET /api/v1/users` - Get all users (Admin)\n' : ''}${
      this.features.user_get_by_id ? '- `GET /api/v1/users/:id` - Get user by ID (Admin)\n' : ''
    }${
      this.features.user_update_profile
        ? '- `PUT /api/v1/users/profile` - Update user profile\n'
        : ''
    }
## 🧪 Testing

${
  this.features.feature_testing
    ? `\`\`\`bash
npm test              # Run tests
npm run test:watch    # Watch mode
npm run test:coverage # Coverage report
\`\`\`
`
    : 'Testing setup not included. You can add it manually with Jest or Mocha.'
}

## 🐳 Docker

${
  this.features.feature_docker
    ? `\`\`\`bash
# Build and run with Docker Compose
docker-compose up -d

# Stop containers
docker-compose down

# View logs
docker-compose logs -f
\`\`\`
`
    : 'Docker support not included. You can add it manually.'
}

## 📄 Environment Variables

Copy \`.env.example\` to \`.env\` and configure the following:

- \`NODE_ENV\` - Environment (development/production)
- \`PORT\` - Server port
- \`MONGODB_URI\` - MongoDB connection string
- \`JWT_SECRET\` - Secret key for JWT tokens
- \`JWT_EXPIRE\` - JWT expiration time
${this.features.feature_email ? '- Email service credentials\n' : ''}
## 🔒 Security Features

- Password hashing with bcrypt
- JWT-based authentication
- Rate limiting on authentication routes
${this.features.feature_helmet ? '- Security headers with Helmet\n' : ''}- MongoDB injection prevention
- XSS protection
- Input validation with express-validator

## 📄 License

MIT

---

Generated with ❤️ by [CWT](https://cwt.build) using [@cwt-build/backfire](https://www.npmjs.com/package/@cwt-build/backfire)
`;

    return readme;
  }

  generateServerFile(): string {
    const isTS = this.config.language === 'typescript';
    const useLogger =
      this.features.feature_logging && this.features.feature_logging_provider !== 'none';

    return `${isTS ? "import dotenv from 'dotenv';\n" : "require('dotenv').config();\n"}${
      isTS
        ? `import app from './src/app';
import connectDB from './src/config/database';${
            useLogger
              ? `
import logger from './src/config/logger';`
              : ''
          }

`
        : `
const app = require('./src/app');
const connectDB = require('./src/config/database');${
            useLogger
              ? `
const logger = require('./src/config/logger');`
              : ''
          }

`
    }${isTS ? 'dotenv.config();\n\n' : ''}const PORT${isTS ? ': number' : ''} = ${
      isTS ? 'Number(' : ''
    }process.env.PORT${isTS ? ')' : ''} || ${this.config.port};

const startServer = async ()${isTS ? ': Promise<void>' : ''} => {
  try {
    await connectDB();${
      useLogger
        ? `
    logger.info('Database connected successfully');`
        : `
    console.log('✓ Database connected successfully');`
    }

    app.listen(PORT, () => {${
      useLogger
        ? `
      logger.info(\`Server running on port \${PORT}\`);
      logger.info(\`Environment: \${process.env.NODE_ENV}\`);`
        : `
      console.log(\`✓ Server running on port \${PORT}\`);
      console.log(\`✓ Environment: \${process.env.NODE_ENV}\`);`
    }
    });
  } catch (error) {${
    useLogger
      ? `
    logger.error(\`Failed to start server: \${${isTS ? '(error as Error)' : 'error'}.message}\`);`
      : `
    console.error(\`✗ Failed to start server: \${${
      isTS ? '(error as Error)' : 'error'
    }.message}\`);`
  }
    process.exit(1);
  }
};

startServer();
`;
  }

  generateAppFile(): string {
    const isTS = this.config.language === 'typescript';
    const useLogger =
      this.features.feature_logging && this.features.feature_logging_provider !== 'none';

    let imports = isTS
      ? `import express, { Application, Request, Response } from 'express';
import morgan from 'morgan';
`
      : `const express = require('express');
const morgan = require('morgan');
`;

    if (this.features.feature_cors) {
      imports += isTS ? "import cors from 'cors';\n" : "const cors = require('cors');\n";
    }

    if (this.features.feature_helmet) {
      imports += isTS ? "import helmet from 'helmet';\n" : "const helmet = require('helmet');\n";
    }

    if (this.features.feature_compression) {
      imports += isTS
        ? "import compression from 'compression';\n"
        : "const compression = require('compression');\n";
    }

    imports += isTS
      ? "import mongoSanitize from 'express-mongo-sanitize';\n"
      : "const mongoSanitize = require('express-mongo-sanitize');\n";

    if (useLogger) {
      imports += isTS
        ? "import logger from './config/logger';\n"
        : "const logger = require('./config/logger');\n";
    }

    imports += isTS
      ? `import apiRoutes from './routes';
import errorMiddleware from './middleware/error.middleware';`
      : `const apiRoutes = require('./routes');
const errorMiddleware = require('./middleware/error.middleware');`;

    if (this.features.feature_swagger) {
      imports += isTS
        ? `
import { setupSwagger } from './swagger/swagger';`
        : `
const { setupSwagger } = require('./swagger/swagger');`;
    }

    return `${imports}

const app${isTS ? ': Application' : ''} = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
${this.features.feature_helmet ? 'app.use(helmet());\n' : ''}${
      this.features.feature_cors ? 'app.use(cors());\n' : ''
    }${
      this.features.feature_compression ? 'app.use(compression());\n' : ''
    }app.use(mongoSanitize());

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}
${
  this.features.feature_swagger
    ? `
// Swagger documentation
setupSwagger(app);
`
    : ''
}
// Health check
app.get('/health', (_req${isTS ? ': Request' : ''}, res${isTS ? ': Response' : ''}) => {
  res.status(200).json({ 
    status: 'OK', 
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

// API routes
app.use('/api/v1', apiRoutes);

// Error handling
app.use(errorMiddleware);

${isTS ? 'export default app;' : 'module.exports = app;'}
`;
  }

  generateDatabaseConfig(): string {
    const isTS = this.config.language === 'typescript';
    const useLogger =
      this.features.feature_logging && this.features.feature_logging_provider !== 'none';

    return `${
      isTS
        ? `import mongoose from 'mongoose';${
            useLogger
              ? `
import logger from './logger';`
              : ''
          }

const connectDB = async (): Promise<void> => {`
        : `const mongoose = require('mongoose');${
            useLogger
              ? `
const logger = require('./logger');`
              : ''
          }

const connectDB = async () => {`
    }
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI${isTS ? ' as string' : ''});
${
  useLogger
    ? `
    logger.info(\`MongoDB Connected: \${conn.connection.host}\`);`
    : `
    console.log(\`✓ MongoDB Connected: \${conn.connection.host}\`);`
}
  } catch (error) {${
    useLogger
      ? `
    logger.error(\`MongoDB Connection Error: \${${isTS ? '(error as Error)' : 'error'}.message}\`);`
      : `
    console.error(\`✗ MongoDB Connection Error: \${${
      isTS ? '(error as Error)' : 'error'
    }.message}\`);`
  }
    process.exit(1);
  }
};

${isTS ? 'export default connectDB;' : 'module.exports = connectDB;'}
`;
  }
}
