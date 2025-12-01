import { ProjectConfig, FeatureSet, FileMap } from '../types';
import { TemplateGenerators } from './templates/ConfigTemplates';
import { CodeTemplates } from './templates/CodeTemplates';

export class FileGenerator {
  private config: ProjectConfig;
  private features: FeatureSet;

  constructor(config: ProjectConfig, features: FeatureSet) {
    this.config = config;
    this.features = features;
  }

  public generateAllFiles(): FileMap {
    const ext = this.config.language === 'typescript' ? 'ts' : 'js';
    const files: FileMap = {};

    // Core files
    files['package.json'] = this.generatePackageJson();
    files['.env.example'] = this.generateEnvExample();
    files['.gitignore'] = this.generateGitignore();
    files['README.md'] = this.generateReadme();
    files[`server.${ext}`] = this.generateServerFile();
    files[`src/app.${ext}`] = this.generateAppFile();

    // Configuration
    files[`src/config/database.${ext}`] = this.generateDatabaseConfig();
    if (this.features.feature_logging && this.features.feature_logging_provider !== 'none') {
      files[`src/config/logger.${ext}`] = this.generateLoggerConfig();
    }

    // Models
    files[`src/models/User.model.${ext}`] = this.generateUserModel();

    // Controllers
    files[`src/controllers/auth.controller.${ext}`] = this.generateAuthController();
    if (this.features.user_get_all || this.features.user_get_by_id) {
      files[`src/controllers/user.controller.${ext}`] = this.generateUserController();
    }

    // Middleware
    files[`src/middleware/auth.middleware.${ext}`] = this.generateAuthMiddleware();
    files[`src/middleware/error.middleware.${ext}`] = this.generateErrorMiddleware();
    files[`src/middleware/validation.middleware.${ext}`] = this.generateValidationMiddleware();
    files[`src/middleware/rateLimiter.middleware.${ext}`] = this.generateRateLimiterMiddleware();

    if (this.features.feature_file_upload) {
      files[`src/middleware/upload.middleware.${ext}`] = this.generateUploadMiddleware();
    }

    // Routes
    files[`src/routes/index.${ext}`] = this.generateIndexRoutes();
    files[`src/routes/auth.routes.${ext}`] = this.generateAuthRoutes();
    if (this.features.user_get_all || this.features.user_get_by_id) {
      files[`src/routes/user.routes.${ext}`] = this.generateUserRoutes();
    }

    // Utils
    files[`src/utils/ApiResponse.${ext}`] = this.generateApiResponse();
    files[`src/utils/ApiError.${ext}`] = this.generateApiError();
    files[`src/utils/asyncHandler.${ext}`] = this.generateAsyncHandler();

    if (this.features.feature_email && this.features.feature_email_provider !== 'none') {
      files[`src/utils/emailService.${ext}`] = this.generateEmailService();
    }

    // Validators
    files[`src/validators/auth.validator.${ext}`] = this.generateAuthValidator();

    // Swagger
    if (this.features.feature_swagger) {
      files[`src/swagger/swagger.${ext}`] = this.generateSwaggerConfig();
    }

    // Config files
    files[`.eslintrc.${ext === 'ts' ? 'json' : 'js'}`] = this.generateEslintConfig();
    files['.prettierrc'] = this.generatePrettierConfig();
    files['nodemon.json'] = this.generateNodemonConfig();

    // TypeScript specific
    if (this.config.language === 'typescript') {
      files['tsconfig.json'] = this.generateTsConfig();
      files[`src/types/index.${ext}`] = this.generateTypes();
    }

    // Testing
    if (this.features.feature_testing) {
      files['jest.config.js'] = this.generateJestConfig();
      files[`tests/auth.test.${ext}`] = this.generateAuthTest();
    }

    // Docker
    if (this.features.feature_docker) {
      files['Dockerfile'] = this.generateDockerfile();
      files['docker-compose.yml'] = this.generateDockerCompose();
      files['.dockerignore'] = this.generateDockerignore();
    }

    return files;
  }

  public calculateStats(): { files: number; endpoints: number; features: number } {
    let fileCount = 20;
    let endpointCount = 0;
    let featureCount = 0;

    // Count features
    Object.keys(this.features).forEach((key) => {
      if (this.features[key as keyof FeatureSet] === true) {
        featureCount++;
      }
    });

    // Count endpoints
    if (this.features.auth_register) endpointCount++;
    if (this.features.auth_login) endpointCount++;
    if (this.features.auth_logout) endpointCount++;
    if (this.features.auth_forgot_password) {
      endpointCount += 2;
      fileCount++;
    }
    if (this.features.auth_update_password) endpointCount++;
    if (this.features.auth_email_verification) {
      endpointCount += 2;
      fileCount++;
    }
    if (this.features.user_get_current) endpointCount++;
    if (this.features.user_update_profile) endpointCount++;
    if (this.features.user_delete_account) endpointCount++;
    if (this.features.user_get_all) endpointCount++;
    if (this.features.user_get_by_id) endpointCount++;
    if (this.features.user_stats) endpointCount++;

    // Additional file counts
    if (this.features.feature_file_upload) fileCount += 2;
    if (this.features.feature_email) fileCount++;
    if (this.features.feature_testing) fileCount += 2;
    if (this.features.feature_docker) fileCount += 3;
    if (this.config.language === 'typescript') fileCount += 3;

    return {
      files: fileCount,
      endpoints: endpointCount,
      features: featureCount,
    };
  }

  private generatePackageJson(): string {
    const isTypeScript = this.config.language === 'typescript';

    const dependencies: Record<string, string> = {
      bcryptjs: '^2.4.3',
      dotenv: '^16.3.1',
      express: '^4.18.2',
      'express-mongo-sanitize': '^2.2.0',
      'express-validator': '^7.0.1',
      'http-status-codes': '^2.3.0',
      jsonwebtoken: '^9.0.2',
      mongoose: '^8.0.3',
      morgan: '^1.10.0',
    };

    if (this.features.feature_cors) {
      dependencies.cors = '^2.8.5';
    }

    if (this.features.feature_helmet) {
      dependencies.helmet = '^7.1.0';
    }

    if (this.features.feature_rate_limiting) {
      dependencies['express-rate-limit'] = '^7.1.5';
    }

    if (this.features.feature_compression) {
      dependencies.compression = '^1.7.4';
    }

    if (this.features.feature_email) {
      if (this.features.feature_email_provider === 'nodemailer') {
        dependencies.nodemailer = '^6.9.7';
      } else if (this.features.feature_email_provider === 'sendgrid') {
        dependencies['@sendgrid/mail'] = '^8.1.0';
      }
    }

    if (this.features.feature_logging) {
      if (this.features.feature_logging_provider === 'winston') {
        dependencies.winston = '^3.11.0';
      } else if (this.features.feature_logging_provider === 'pino') {
        dependencies.pino = '^8.17.2';
        dependencies['pino-pretty'] = '^10.3.1';
      }
    }

    if (this.features.feature_swagger) {
      dependencies['swagger-jsdoc'] = '^6.2.8';
      dependencies['swagger-ui-express'] = '^5.0.0';
    }

    if (this.features.feature_file_upload) {
      dependencies.multer = '^1.4.5-lts.1';
    }

    const devDependencies: Record<string, string> = {
      eslint: '^8.56.0',
      'eslint-config-prettier': '^9.1.0',
      nodemon: '^3.0.2',
      prettier: '^3.1.1',
    };

    if (this.features.feature_testing) {
      devDependencies.jest = '^29.7.0';
      devDependencies.supertest = '^6.3.3';
      devDependencies['@types/supertest'] = '^6.0.2';
    }

    if (isTypeScript) {
      devDependencies['@types/node'] = '^20.10.6';
      devDependencies['@types/express'] = '^4.17.21';
      devDependencies['@types/bcryptjs'] = '^2.4.6';
      devDependencies['@types/jsonwebtoken'] = '^9.0.5';
      devDependencies['@types/morgan'] = '^1.9.9';
      devDependencies['@typescript-eslint/eslint-plugin'] = '^6.17.0';
      devDependencies['@typescript-eslint/parser'] = '^6.17.0';
      devDependencies['ts-node'] = '^10.9.2';
      devDependencies['typescript'] = '^5.3.3';

      if (this.features.feature_cors) {
        devDependencies['@types/cors'] = '^2.8.17';
      }

      if (this.features.feature_email_provider === 'nodemailer') {
        devDependencies['@types/nodemailer'] = '^6.4.14';
      }

      if (this.features.feature_file_upload) {
        devDependencies['@types/multer'] = '^1.4.11';
      }

      if (this.features.feature_compression) {
        devDependencies['@types/compression'] = '^1.7.5';
      }

      if (this.features.feature_swagger) {
        devDependencies['@types/swagger-jsdoc'] = '^6.0.4';
        devDependencies['@types/swagger-ui-express'] = '^4.1.6';
      }
    }

    const scripts: Record<string, string> = {
      start: isTypeScript ? 'node dist/server.js' : 'node server.js',
      dev: isTypeScript ? 'nodemon' : 'nodemon server.js',
      build: isTypeScript ? 'tsc' : 'echo "No build needed for JavaScript"',
      lint: `eslint . --ext .${isTypeScript ? 'ts' : 'js'}`,
      'lint:fix': `eslint . --ext .${isTypeScript ? 'ts' : 'js'} --fix`,
      format: 'prettier --write "**/*.{js,json,md,ts}"',
    };

    if (this.features.feature_testing) {
      scripts.test = 'jest';
      scripts['test:watch'] = 'jest --watch';
      scripts['test:coverage'] = 'jest --coverage';
    }

    return JSON.stringify(
      {
        name: this.config.projectName,
        version: '1.0.0',
        description: this.config.projectDescription,
        main: isTypeScript ? 'dist/server.js' : 'server.js',
        scripts,
        keywords: [
          'nodejs',
          'express',
          'mongodb',
          'api',
          isTypeScript ? 'typescript' : 'javascript',
        ],
        author: this.config.author || 'Your Name',
        license: 'MIT',
        dependencies,
        devDependencies,
      },
      null,
      2
    );
  }

  private generateEnvExample(): string {
    return new TemplateGenerators(this.config, this.features).generateEnvExample();
  }

  private generateGitignore(): string {
    return new TemplateGenerators(this.config, this.features).generateGitignore();
  }

  private generateReadme(): string {
    return new TemplateGenerators(this.config, this.features).generateReadme();
  }

  private generateServerFile(): string {
    return new TemplateGenerators(this.config, this.features).generateServerFile();
  }

  private generateAppFile(): string {
    return new TemplateGenerators(this.config, this.features).generateAppFile();
  }

  private generateDatabaseConfig(): string {
    return new TemplateGenerators(this.config, this.features).generateDatabaseConfig();
  }

  private generateLoggerConfig(): string {
    const isTS = this.config.language === 'typescript';
    const provider = this.features.feature_logging_provider;

    if (provider === 'winston') {
      return `${
        isTS ? "import winston from 'winston';\n\n" : "const winston = require('winston');\n\n"
      }const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      ),
    }),
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
  ],
});

${isTS ? 'export default logger;' : 'module.exports = logger;'}
`;
    } else {
      return `${
        isTS ? "import pino from 'pino';\n\n" : "const pino = require('pino');\n\n"
      }const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  transport: {
    target: 'pino-pretty',
    options: {
      colorize: true,
      translateTime: 'SYS:standard',
      ignore: 'pid,hostname'
    }
  }
});

${isTS ? 'export default logger;' : 'module.exports = logger;'}
`;
    }
  }

  private generateUserModel(): string {
    return new CodeTemplates(this.config, this.features).generateUserModel();
  }

  private generateAuthController(): string {
    return new CodeTemplates(this.config, this.features).generateAuthController();
  }

  private generateUserController(): string {
    return new CodeTemplates(this.config, this.features).generateUserController();
  }

  private generateAuthMiddleware(): string {
    return new CodeTemplates(this.config, this.features).generateAuthMiddleware();
  }

  private generateErrorMiddleware(): string {
    return new CodeTemplates(this.config, this.features).generateErrorMiddleware();
  }

  private generateValidationMiddleware(): string {
    return new CodeTemplates(this.config, this.features).generateValidationMiddleware();
  }

  private generateRateLimiterMiddleware(): string {
    return new CodeTemplates(this.config, this.features).generateRateLimiterMiddleware();
  }

  private generateUploadMiddleware(): string {
    const isTS = this.config.language === 'typescript';
    return `${
      isTS
        ? `import multer from 'multer';
import path from 'path';
import ApiError from '../utils/ApiError';

`
        : `const multer = require('multer');
const path = require('path');
const ApiError = require('../utils/ApiError');

`
    }const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  },
});

const fileFilter = (req${isTS ? ': any' : ''}, file${isTS ? ': any' : ''}, cb${
      isTS ? ': any' : ''
    }) => {
  const allowedTypes = /jpeg|jpg|png|gif|pdf/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(ApiError.badRequest('Invalid file type. Only JPEG, PNG, GIF, and PDF are allowed.'));
  }
};

${isTS ? 'export ' : 'exports.'}${isTS ? 'const ' : ''}upload = multer({
  storage,
  limits: { 
    fileSize: 5 * 1024 * 1024, // 5MB
  },
  fileFilter,
});
`;
  }

  private generateIndexRoutes(): string {
    const isTS = this.config.language === 'typescript';
    return `${
      isTS
        ? `import express, { Router } from 'express';
import authRoutes from './auth.routes';${
            this.features.user_get_all || this.features.user_get_by_id
              ? `
import userRoutes from './user.routes';`
              : ''
          }

const router: Router = express.Router();
`
        : `const express = require('express');
const router = express.Router();
const authRoutes = require('./auth.routes');${
            this.features.user_get_all || this.features.user_get_by_id
              ? `
const userRoutes = require('./user.routes');`
              : ''
          }

`
    }
router.use('/auth', authRoutes);${
      this.features.user_get_all || this.features.user_get_by_id
        ? `
router.use('/users', userRoutes);`
        : ''
    }

${isTS ? 'export default router;' : 'module.exports = router;'}
`;
  }

  private generateAuthRoutes(): string {
    const isTS = this.config.language === 'typescript';
    const funcs = [];

    if (this.features.auth_register) funcs.push('register');
    if (this.features.auth_login) funcs.push('login');
    if (this.features.auth_logout) funcs.push('logout');
    if (this.features.user_get_current) funcs.push('getMe');
    if (this.features.auth_update_password) funcs.push('updatePassword');
    if (this.features.user_update_profile) funcs.push('updateProfile');

    const validators = [];
    if (this.features.auth_register) validators.push('registerValidation');
    if (this.features.auth_login) validators.push('loginValidation');
    if (this.features.auth_update_password) validators.push('updatePasswordValidation');
    if (this.features.user_update_profile) validators.push('updateProfileValidation');

    let routes = `${
      isTS
        ? `import express, { Router } from 'express';
import { protect } from '../middleware/auth.middleware';
import { ${funcs.join(', ')} } from '../controllers/auth.controller';
import { ${validators.join(', ')} } from '../validators/auth.validator';
import { validate } from '../middleware/validation.middleware';
import { authLimiter } from '../middleware/rateLimiter.middleware';

const router: Router = express.Router();
`
        : `const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const { ${funcs.join(', ')} } = require('../controllers/auth.controller');
const { ${validators.join(', ')} } = require('../validators/auth.validator');
const { validate } = require('../middleware/validation.middleware');
const { authLimiter } = require('../middleware/rateLimiter.middleware');

`
    }`;

    if (this.features.auth_register) {
      routes += `router.post('/register', authLimiter, registerValidation, validate, register);\n`;
    }
    if (this.features.auth_login) {
      routes += `router.post('/login', authLimiter, loginValidation, validate, login);\n`;
    }
    if (this.features.auth_logout) {
      routes += `router.post('/logout', protect, logout);\n`;
    }
    if (this.features.user_get_current) {
      routes += `router.get('/me', protect, getMe);\n`;
    }
    if (this.features.auth_update_password) {
      routes += `router.put('/update-password', protect, updatePasswordValidation, validate, updatePassword);\n`;
    }
    if (this.features.user_update_profile) {
      routes += `router.put('/update-profile', protect, updateProfileValidation, validate, updateProfile);\n`;
    }

    routes += `\n${isTS ? 'export default router;' : 'module.exports = router;'}\n`;
    return routes;
  }

  private generateUserRoutes(): string {
    const isTS = this.config.language === 'typescript';

    return `${
      isTS
        ? `import express, { Router } from 'express';
import { protect, authorize } from '../middleware/auth.middleware';
import { getAllUsers, getUserById, deleteUser } from '../controllers/user.controller';

const router: Router = express.Router();
`
        : `const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const { getAllUsers, getUserById, deleteUser } = require('../controllers/user.controller');

`
    }
// All user routes require authentication and admin role
router.use(protect);
router.use(authorize('admin'));

${this.features.user_get_all ? "router.get('/', getAllUsers);\n" : ''}${
      this.features.user_get_by_id
        ? `router.get('/:id', getUserById);
router.delete('/:id', deleteUser);\n`
        : ''
    }
${isTS ? 'export default router;' : 'module.exports = router;'}
`;
  }

  private generateApiResponse(): string {
    return new CodeTemplates(this.config, this.features).generateApiResponse();
  }

  private generateApiError(): string {
    return new CodeTemplates(this.config, this.features).generateApiError();
  }

  private generateAsyncHandler(): string {
    return new CodeTemplates(this.config, this.features).generateAsyncHandler();
  }

  private generateEmailService(): string {
    const isTS = this.config.language === 'typescript';
    const provider = this.features.feature_email_provider;
    const useLogger =
      this.features.feature_logging && this.features.feature_logging_provider !== 'none';

    if (provider === 'sendgrid') {
      return `${
        isTS
          ? `import sgMail from '@sendgrid/mail';${
              useLogger
                ? `
import logger from '../config/logger';`
                : ''
            }

sgMail.setApiKey(process.env.SENDGRID_API_KEY as string);

interface EmailOptions {
  to: string;
  subject: string;
  text?: string;
  html?: string;
}

export const sendEmail = async (options: EmailOptions): Promise<void> => {`
          : `const sgMail = require('@sendgrid/mail');${
              useLogger
                ? `
const logger = require('../config/logger');`
                : ''
            }

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

exports.sendEmail = async (options) => {`
      }
  try {
    const msg = {
      to: options.to,
      from: process.env.SENDGRID_FROM_EMAIL${isTS ? ' as string' : ''},
      subject: options.subject,
      text: options.text,
      html: options.html,
    };

    await sgMail.send(msg);${
      useLogger
        ? `
    logger.info(\`Email sent to \${options.to}\`);`
        : `
    console.log(\`Email sent to \${options.to}\`);`
    }
  } catch (error) {${
    useLogger
      ? `
    logger.error(\`Email sending failed: \${${isTS ? '(error as Error)' : 'error'}.message}\`);`
      : `
    console.error(\`Email sending failed: \${${isTS ? '(error as Error)' : 'error'}.message}\`);`
  }
    throw error;
  }
};
`;
    }

    // Nodemailer
    return `${
      isTS
        ? `import nodemailer from 'nodemailer';${
            useLogger
              ? `
import logger from '../config/logger';`
              : ''
          }

interface EmailOptions {
  to: string;
  subject: string;
  text?: string;
  html?: string;
}

`
        : `const nodemailer = require('nodemailer');${
            useLogger
              ? `
const logger = require('../config/logger');`
              : ''
          }

`
    }const transporter = nodemailer.createTransporter({
  host: process.env.EMAIL_HOST,
  port: ${isTS ? 'Number(' : ''}process.env.EMAIL_PORT${isTS ? ')' : ''},
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

${isTS ? 'export ' : 'exports.'}${
      isTS ? 'const ' : ''
    }sendEmail = async (options${isTS ? ': EmailOptions' : ''})${isTS ? ': Promise<void>' : ''} => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM${isTS ? ' as string' : ''},
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html,
    };

    await transporter.sendMail(mailOptions);${
      useLogger
        ? `
    logger.info(\`Email sent to \${options.to}\`);`
        : `
    console.log(\`Email sent to \${options.to}\`);`
    }
  } catch (error) {${
    useLogger
      ? `
    logger.error(\`Email sending failed: \${${isTS ? '(error as Error)' : 'error'}.message}\`);`
      : `
    console.error(\`Email sending failed: \${${isTS ? '(error as Error)' : 'error'}.message}\`);`
  }
    throw error;
  }
};
`;
  }

  private generateAuthValidator(): string {
    return new CodeTemplates(this.config, this.features).generateAuthValidator();
  }

  private generateSwaggerConfig(): string {
    const isTS = this.config.language === 'typescript';

    return `${
      isTS
        ? `import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import { Application } from 'express';

`
        : `const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

`
    }const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: '${this.config.projectName}',
      version: '1.0.0',
      description: '${this.config.projectDescription}',
      contact: {
        name: '${this.config.author || 'API Support'}',
      },
    },
    servers: [
      {
        url: \`http://localhost:\${process.env.PORT || ${this.config.port}}\`,
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  },
  apis: ['./src/routes/*.${this.config.language === 'typescript' ? 'ts' : 'js'}'],
};

const swaggerSpec = swaggerJsdoc(options);

${isTS ? 'export ' : 'exports.'}${isTS ? 'const ' : ''}setupSwagger = (app${
      isTS ? ': Application' : ''
    }) => {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    explorer: true,
    customSiteTitle: '${this.config.projectName} API Docs',
  }));
};
`;
  }

  private generateEslintConfig(): string {
    const isTS = this.config.language === 'typescript';

    if (isTS) {
      return JSON.stringify(
        {
          parser: '@typescript-eslint/parser',
          extends: ['eslint:recommended', 'plugin:@typescript-eslint/recommended', 'prettier'],
          parserOptions: {
            ecmaVersion: 'latest',
            sourceType: 'module',
          },
          env: {
            node: true,
            es2021: true,
          },
          rules: {
            'no-console': 'off',
            '@typescript-eslint/no-unused-vars': 'warn',
            '@typescript-eslint/no-explicit-any': 'warn',
          },
        },
        null,
        2
      );
    }

    return `module.exports = {
  env: {
    node: true,
    es2021: true,
  },
  extends: ['eslint:recommended', 'prettier'],
  parserOptions: {
    ecmaVersion: 'latest',
  },
  rules: {
    'no-console': 'off',
    'no-unused-vars': 'warn',
  },
};
`;
  }

  private generatePrettierConfig(): string {
    return JSON.stringify(
      {
        semi: true,
        trailingComma: 'es5',
        singleQuote: true,
        printWidth: 100,
        tabWidth: 2,
        useTabs: false,
        arrowParens: 'always',
      },
      null,
      2
    );
  }

  private generateNodemonConfig(): string {
    const isTS = this.config.language === 'typescript';
    return JSON.stringify(
      {
        watch: ['src', `server.${isTS ? 'ts' : 'js'}`],
        ext: isTS ? 'ts,json' : 'js,json',
        ignore: ['node_modules', 'logs', 'dist'],
        exec: isTS ? 'ts-node server.ts' : 'node server.js',
      },
      null,
      2
    );
  }

  private generateTsConfig(): string {
    return JSON.stringify(
      {
        compilerOptions: {
          target: 'ES2020',
          module: 'commonjs',
          lib: ['ES2020'],
          outDir: './dist',
          rootDir: '.',
          strict: true,
          esModuleInterop: true,
          skipLibCheck: true,
          forceConsistentCasingInFileNames: true,
          resolveJsonModule: true,
          moduleResolution: 'node',
          declaration: true,
          declarationMap: true,
          sourceMap: true,
          typeRoots: ['./node_modules/@types', './src/types'],
          types: ['node'],
        },
        include: ['src/**/*', 'server.ts', 'src/types/**/*'],
        exclude: ['node_modules', 'dist'],
        'ts-node': {
          files: true,
          transpileOnly: false,
        },
      },
      null,
      2
    );
  }

  private generateTypes(): string {
    return `import { Request } from 'express';
import { Types } from 'mongoose';

export interface IUserDocument {
  _id: Types.ObjectId;
  name: string;
  email: string;
  role: 'user' | 'admin';
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(enteredPassword: string): Promise<boolean>;
  generateAuthToken(): string;
}

declare global {
  namespace Express {
    interface Request {
      user?: IUserDocument;
    }
  }
}

export {};
`;
  }

  private generateJestConfig(): string {
    const isTS = this.config.language === 'typescript';

    return `module.exports = {
  preset: ${isTS ? "'ts-jest'" : 'undefined'},
  testEnvironment: 'node',
  ${isTS ? "roots: ['<rootDir>/tests']," : ''}
  testMatch: ['**/__tests__/**/*.[jt]s?(x)', '**/?(*.)+(spec|test).[jt]s?(x)'],
  collectCoverageFrom: [
    'src/**/*.${isTS ? 'ts' : 'js'}',
    '!src/**/*.d.ts',
    '!src/**/*.test.${isTS ? 'ts' : 'js'}',
  ],
  coverageDirectory: 'coverage',
  verbose: true,
};
`;
  }

  private generateAuthTest(): string {
    const isTS = this.config.language === 'typescript';

    return `${
      isTS
        ? `import request from 'supertest';
import app from '../src/app';

`
        : `const request = require('supertest');
const app = require('../src/app');

`
    }describe('Auth Endpoints', () => {
  describe('POST /api/v1/auth/register', () => {
    it('should register a new user', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({
          name: 'Test User',
          email: 'test@example.com',
          password: 'password123',
        });

      expect(res.statusCode).toBe(201);
      expect(res.body).toHaveProperty('data');
      expect(res.body.data).toHaveProperty('token');
    });
  });

  describe('POST /api/v1/auth/login', () => {
    it('should login an existing user', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'test@example.com',
          password: 'password123',
        });

      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('data');
      expect(res.body.data).toHaveProperty('token');
    });
  });
});
`;
  }

  private generateDockerfile(): string {
    const isTS = this.config.language === 'typescript';

    return `FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production${isTS ? ' && npm install -g typescript' : ''}

# Copy source code
COPY . .

${isTS ? '# Build TypeScript\nRUN npm run build\n\n' : ''}# Expose port
EXPOSE ${this.config.port}

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s \\
  CMD node -e "require('http').get('http://localhost:${this.config.port}/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Start application
CMD ["npm", "start"]
`;
  }

  private generateDockerCompose(): string {
    return `version: '3.8'

services:
  app:
    build: .
    ports:
      - "\${PORT:-${this.config.port}}:${this.config.port}"
    environment:
      - NODE_ENV=production
      - PORT=${this.config.port}
      - MONGODB_URI=mongodb://mongo:27017/${this.config.databaseName}
      - JWT_SECRET=\${JWT_SECRET}
      - JWT_EXPIRE=\${JWT_EXPIRE:-7d}
    depends_on:
      - mongo
    restart: unless-stopped
    networks:
      - app-network

  mongo:
    image: mongo:7
    ports:
      - "27017:27017"
    environment:
      - MONGO_INITDB_DATABASE=${this.config.databaseName}
    volumes:
      - mongo-data:/data/db
    restart: unless-stopped
    networks:
      - app-network

volumes:
  mongo-data:

networks:
  app-network:
    driver: bridge
`;
  }

  private generateDockerignore(): string {
    return `node_modules
npm-debug.log
.env
.env.*
.git
.gitignore
README.md
.vscode
.idea
dist
coverage
logs
*.log
.DS_Store
`;
  }
}
