import { ProjectConfig, FeatureSet } from '../../types';

export class CodeTemplates {
  constructor(
    private config: ProjectConfig,
    private features: FeatureSet
  ) {}

  generateUserModel(): string {
    const isTS = this.config.language === 'typescript';

    return `${
      isTS
        ? `import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  role: 'user' | 'admin';
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(enteredPassword: string): Promise<boolean>;
  generateAuthToken(): string;
}

`
        : `const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

`
    }const userSchema${isTS ? ': Schema' : ''} = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [50, 'Name cannot exceed 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\\S+@\\S+\\.\\S+$/, 'Please provide a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { 
    timestamps: true,
    toJSON: {
      transform: function(doc, ret) {
        delete ${isTS ? '(ret as any)' : 'ret'}.password;
        return ret;
      }
    }
  }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password${isTS ? ' as string' : ''}, salt);
    next();
  } catch (error${isTS ? ': any' : ''}) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function (enteredPassword${
      isTS ? ': string' : ''
    })${isTS ? ': Promise<boolean>' : ''} {
  return await bcrypt.compare(enteredPassword, this.password${isTS ? ' as string' : ''});
};

// Generate JWT token
userSchema.methods.generateAuthToken = function ()${isTS ? ': string' : ''} {
  ${
    isTS
      ? `const payload = {
    id: this._id.toString(),
    email: this.email,
    role: this.role
  };
  const secret = process.env.JWT_SECRET as string;
  const expiresIn = (process.env.JWT_EXPIRE || '7d') as jwt.SignOptions['expiresIn'];
  const options: SignOptions = { expiresIn };
  return jwt.sign(payload, secret, options);`
      : `return jwt.sign(
    { 
      id: this._id, 
      email: this.email, 
      role: this.role 
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );`
  }
};

${
  isTS
    ? `const User = mongoose.model<IUser>('User', userSchema);
export default User;`
    : `module.exports = mongoose.model('User', userSchema);`
}
`;
  }

  generateAuthController(): string {
    const isTS = this.config.language === 'typescript';
    const useLogger =
      this.features.feature_logging && this.features.feature_logging_provider !== 'none';

    let controller = `${
      isTS
        ? `import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import User from '../models/User.model';
import ApiError from '../utils/ApiError';
import ApiResponse from '../utils/ApiResponse';
import asyncHandler from '../utils/asyncHandler';${
            useLogger
              ? `
import logger from '../config/logger';`
              : ''
          }

`
        : `const { StatusCodes } = require('http-status-codes');
const User = require('../models/User.model');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');${
            useLogger
              ? `
const logger = require('../config/logger');`
              : ''
          }

`
    }`;

    // Register
    if (this.features.auth_register) {
      controller += `${isTS ? 'export ' : 'exports.'}${
        isTS ? 'const ' : ''
      }register = asyncHandler(async (req${isTS ? ': Request' : ''}, res${
        isTS ? ': Response' : ''
      }) => {
  const { name, email, password } = req.body;

  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw ApiError.conflict('User with this email already exists');
  }

  // Create user
  const user = await User.create({
    name,
    email,
    password,
  });

  // Generate token
  const token = user.generateAuthToken();${
    useLogger
      ? `

  logger.info(\`New user registered: \${user.email}\`);`
      : ''
  }

  res.status(StatusCodes.CREATED).json(
    new ApiResponse(
      StatusCodes.CREATED,
      {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        token,
      },
      'User registered successfully'
    )
  );
});

`;
    }

    // Login
    if (this.features.auth_login) {
      controller += `${isTS ? 'export ' : 'exports.'}${
        isTS ? 'const ' : ''
      }login = asyncHandler(async (req${isTS ? ': Request' : ''}, res${
        isTS ? ': Response' : ''
      }) => {
  const { email, password } = req.body;

  // Find user with password field
  const user = await User.findOne({ email }).select('+password');
  
  if (!user) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  // Check if account is active
  if (!user.isActive) {
    throw ApiError.forbidden('Your account has been deactivated');
  }

  // Verify password
  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  // Generate token
  const token = user.generateAuthToken();${
    useLogger
      ? `

  logger.info(\`User logged in: \${user.email}\`);`
      : ''
  }

  res.status(StatusCodes.OK).json(
    new ApiResponse(
      StatusCodes.OK,
      {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        token,
      },
      'Login successful'
    )
  );
});

`;
    }

    // Logout
    if (this.features.auth_logout) {
      controller += `${isTS ? 'export ' : 'exports.'}${
        isTS ? 'const ' : ''
      }logout = asyncHandler(async (req${isTS ? ': Request' : ''}, res${
        isTS ? ': Response' : ''
      }) => {
  // In a real application, you might want to:
  // 1. Blacklist the token
  // 2. Clear token from client-side storage
  // 3. Remove from Redis cache if using sessions${
    useLogger
      ? `

  logger.info(\`User logged out: \${req.user?.email || 'Unknown'}\`);`
      : ''
  }

  res.status(StatusCodes.OK).json(
    new ApiResponse(StatusCodes.OK, null, 'Logout successful')
  );
});

`;
    }

    // Get current user
    if (this.features.user_get_current) {
      controller += `${isTS ? 'export ' : 'exports.'}${
        isTS ? 'const ' : ''
      }getMe = asyncHandler(async (req${isTS ? ': Request' : ''}, res${
        isTS ? ': Response' : ''
      }) => {
  const user = await User.findById(req.user${isTS ? '!' : ''}.${isTS ? '_id' : '_id'});

  if (!user) {
    throw ApiError.notFound('User not found');
  }

  res.status(StatusCodes.OK).json(
    new ApiResponse(
      StatusCodes.OK,
      { user },
      'User profile fetched successfully'
    )
  );
});

`;
    }

    // Update password
    if (this.features.auth_update_password) {
      controller += `${isTS ? 'export ' : 'exports.'}${
        isTS ? 'const ' : ''
      }updatePassword = asyncHandler(async (req${isTS ? ': Request' : ''}, res${
        isTS ? ': Response' : ''
      }) => {
  const { currentPassword, newPassword } = req.body;

  // Get user with password
  const user = await User.findById(req.user${isTS ? '!' : ''}.${isTS ? '_id' : '_id'}).select('+password');

  if (!user) {
    throw ApiError.notFound('User not found');
  }

  // Verify current password
  const isPasswordValid = await user.comparePassword(currentPassword);
  if (!isPasswordValid) {
    throw ApiError.unauthorized('Current password is incorrect');
  }

  // Update password
  user.password = newPassword;
  await user.save();${
    useLogger
      ? `

  logger.info(\`Password updated for user: \${user.email}\`);`
      : ''
  }

  res.status(StatusCodes.OK).json(
    new ApiResponse(StatusCodes.OK, null, 'Password updated successfully')
  );
});

`;
    }

    // Update profile
    if (this.features.user_update_profile) {
      controller += `${isTS ? 'export ' : 'exports.'}${
        isTS ? 'const ' : ''
      }updateProfile = asyncHandler(async (req${isTS ? ': Request' : ''}, res${
        isTS ? ': Response' : ''
      }) => {
  const { name, email } = req.body;

  const user = await User.findById(req.user${isTS ? '!' : ''}.${isTS ? '_id' : '_id'});

  if (!user) {
    throw ApiError.notFound('User not found');
  }

  // Update fields
  if (name) user.name = name;
  if (email && email !== user.email) {
    // Check if email is already taken
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw ApiError.conflict('Email is already in use');
    }
    user.email = email;
  }

  await user.save();${
    useLogger
      ? `

  logger.info(\`Profile updated for user: \${user.email}\`);`
      : ''
  }

  res.status(StatusCodes.OK).json(
    new ApiResponse(
      StatusCodes.OK,
      { user },
      'Profile updated successfully'
    )
  );
});

`;
    }

    return controller;
  }

  generateUserController(): string {
    const isTS = this.config.language === 'typescript';
    const useLogger =
      this.features.feature_logging && this.features.feature_logging_provider !== 'none';

    return `${
      isTS
        ? `import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import User from '../models/User.model';
import ApiError from '../utils/ApiError';
import ApiResponse from '../utils/ApiResponse';
import asyncHandler from '../utils/asyncHandler';${
            useLogger
              ? `
import logger from '../config/logger';`
              : ''
          }

`
        : `const { StatusCodes } = require('http-status-codes');
const User = require('../models/User.model');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');${
            useLogger
              ? `
const logger = require('../config/logger');`
              : ''
          }

`
    }${isTS ? 'export ' : 'exports.'}${
      isTS ? 'const ' : ''
    }getAllUsers = asyncHandler(async (req${isTS ? ': Request' : ''}, res${
      isTS ? ': Response' : ''
    }) => {
  const page = parseInt(req.query.page${isTS ? ' as string' : ''}) || 1;
  const limit = parseInt(req.query.limit${isTS ? ' as string' : ''}) || 10;
  const skip = (page - 1) * limit;

  const users = await User.find()
    .select('-password')
    .limit(limit)
    .skip(skip)
    .sort({ createdAt: -1 });

  const total = await User.countDocuments();

  res.status(StatusCodes.OK).json(
    new ApiResponse(
      StatusCodes.OK,
      {
        users,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
      'Users fetched successfully'
    )
  );
});

${isTS ? 'export ' : 'exports.'}${
      isTS ? 'const ' : ''
    }getUserById = asyncHandler(async (req${isTS ? ': Request' : ''}, res${
      isTS ? ': Response' : ''
    }) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    throw ApiError.notFound('User not found');
  }

  res.status(StatusCodes.OK).json(
    new ApiResponse(StatusCodes.OK, { user }, 'User fetched successfully')
  );
});

${isTS ? 'export ' : 'exports.'}${
      isTS ? 'const ' : ''
    }deleteUser = asyncHandler(async (req${isTS ? ': Request' : ''}, res${
      isTS ? ': Response' : ''
    }) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    throw ApiError.notFound('User not found');
  }

  await user.deleteOne();${
    useLogger
      ? `

  logger.info(\`User deleted: \${user.email}\`);`
      : ''
  }

  res.status(StatusCodes.OK).json(
    new ApiResponse(StatusCodes.OK, null, 'User deleted successfully')
  );
});
`;
  }

  generateAuthMiddleware(): string {
    const isTS = this.config.language === 'typescript';

    return `${
      isTS
        ? `import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.model';
import ApiError from '../utils/ApiError';
import asyncHandler from '../utils/asyncHandler';

interface JwtPayload {
  id: string;
  email: string;
  role: string;
}

`
        : `const jwt = require('jsonwebtoken');
const User = require('../models/User.model');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

`
    }${isTS ? 'export ' : 'exports.'}${
      isTS ? 'const ' : ''
    }protect = asyncHandler(async (req${isTS ? ': Request' : ''}, res${
      isTS ? ': Response' : ''
    }, next${isTS ? ': NextFunction' : ''}) => {
  let token;

  // Check for token in headers
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    throw ApiError.unauthorized('Not authorized to access this route');
  }

  try {
    // Verify token
    const decoded${isTS ? ': JwtPayload' : ''} = jwt.verify(
      token,
      process.env.JWT_SECRET${isTS ? ' as string' : ''}
    )${isTS ? ' as JwtPayload' : ''};

    // Get user from token
    const user = await User.findById(decoded.id);

    if (!user) {
      throw ApiError.unauthorized('User not found');
    }

    if (!user.isActive) {
      throw ApiError.forbidden('Your account has been deactivated');
    }

    // Attach user to request
    req.user = user;
    next();
  } catch (error) {
    throw ApiError.unauthorized('Not authorized to access this route');
  }
});

${isTS ? 'export ' : 'exports.'}${isTS ? 'const ' : ''}authorize = (...roles${
      isTS ? ': string[]' : ''
    }) => {
  return (req${isTS ? ': Request' : ''}, res${isTS ? ': Response' : ''}, next${
    isTS ? ': NextFunction' : ''
  }) => {
    if (!req.user) {
      throw ApiError.unauthorized('Not authenticated');
    }

    if (!roles.includes(req.user.role)) {
      throw ApiError.forbidden(
        \`User role '\${req.user.role}' is not authorized to access this route\`
      );
    }

    next();
  };
};
`;
  }

  generateErrorMiddleware(): string {
    const isTS = this.config.language === 'typescript';
    const useLogger =
      this.features.feature_logging && this.features.feature_logging_provider !== 'none';

    return `${
      isTS
        ? `import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import ApiError from '../utils/ApiError';${
            useLogger
              ? `
import logger from '../config/logger';`
              : ''
          }

const errorMiddleware = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {`
        : `const { StatusCodes } = require('http-status-codes');
const ApiError = require('../utils/ApiError');${
            useLogger
              ? `
const logger = require('../config/logger');`
              : ''
          }

const errorMiddleware = (err, req, res, next) => {`
    }
  let error = { ...err };
  error.message = err.message;
  error.statusCode = err.statusCode || StatusCodes.INTERNAL_SERVER_ERROR;
${
  useLogger
    ? `
  // Log error
  logger.error(\`Error: \${error.message}\`, {
    statusCode: error.statusCode,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });`
    : `
  // Log error to console in development
  if (process.env.NODE_ENV === 'development') {
    console.error('Error:', err);
  }`
}

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    const message = 'Resource not found';
    error = ApiError.notFound(message);
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    const message = \`\${field.charAt(0).toUpperCase() + field.slice(1)} already exists\`;
    error = ApiError.conflict(message);
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors)
      .map((val${isTS ? ': any' : ''}) => val.message)
      .join(', ');
    error = ApiError.badRequest(message);
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    error = ApiError.unauthorized('Invalid token');
  }

  if (err.name === 'TokenExpiredError') {
    error = ApiError.unauthorized('Token expired');
  }

  res.status(error.statusCode).json({
    success: false,
    error: error.message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

${isTS ? 'export default errorMiddleware;' : 'module.exports = errorMiddleware;'}
`;
  }

  generateValidationMiddleware(): string {
    const isTS = this.config.language === 'typescript';

    return `${
      isTS
        ? `import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import ApiError from '../utils/ApiError';

export const validate = (req: Request, res: Response, next: NextFunction) => {`
        : `const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

exports.validate = (req, res, next) => {`
    }
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map((err${isTS ? ': any' : ''}) => ({
      field: err.path || err.param,
      message: err.msg,
    }));
    
    throw ApiError.badRequest('Validation failed', formattedErrors);
  }
  
  next();
};
`;
  }

  generateRateLimiterMiddleware(): string {
    const isTS = this.config.language === 'typescript';

    return `${
      isTS
        ? "import rateLimit from 'express-rate-limit';\n\n"
        : "const rateLimit = require('express-rate-limit');\n\n"
    }// General API rate limiter
${isTS ? 'export ' : 'exports.'}${isTS ? 'const ' : ''}apiLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS${
    isTS ? ' || "900000"' : ''
  }) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS${isTS ? ' || "100"' : ''}) || 100,
  message: 'Too many requests from this IP, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});

// Stricter rate limiter for authentication routes
${isTS ? 'export ' : 'exports.'}${isTS ? 'const ' : ''}authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 requests per window
  message: 'Too many authentication attempts, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // Don't count successful requests
});
`;
  }

  generateAsyncHandler(): string {
    const isTS = this.config.language === 'typescript';

    return `${
      isTS
        ? `import { Request, Response, NextFunction } from 'express';

type AsyncFunction = (
  req: Request,
  res: Response,
  next: NextFunction
) => Promise<any>;

const asyncHandler = (fn: AsyncFunction) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

export default asyncHandler;`
        : `const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

module.exports = asyncHandler;`
    }
`;
  }

  generateApiResponse(): string {
    const isTS = this.config.language === 'typescript';

    return `${
      isTS
        ? `class ApiResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: any;
  timestamp: string;

  constructor(statusCode: number, data: any = null, message: string = 'Success') {`
        : `class ApiResponse {
  constructor(statusCode, data = null, message = 'Success') {`
    }
    this.success = true;
    this.statusCode = statusCode;
    this.message = message;
    this.data = data;
    this.timestamp = new Date().toISOString();
  }
}

${isTS ? 'export default ApiResponse;' : 'module.exports = ApiResponse;'}
`;
  }

  generateApiError(): string {
    const isTS = this.config.language === 'typescript';

    return `${
      isTS
        ? `import { StatusCodes } from 'http-status-codes';

class ApiError extends Error {
  statusCode: number;
  success: boolean;
  errors: any;
  timestamp: string;

  constructor(statusCode: number, message: string, errors: any = null) {`
        : `const { StatusCodes } = require('http-status-codes');

class ApiError extends Error {
  constructor(statusCode, message, errors = null) {`
    }
    super(message);
    this.statusCode = statusCode;
    this.success = false;
    this.errors = errors;
    this.timestamp = new Date().toISOString();
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(message${isTS ? ': string' : ''}, errors${isTS ? ': any' : ''} = null) {
    return new ApiError(StatusCodes.BAD_REQUEST, message, errors);
  }

  static unauthorized(message${isTS ? ': string' : ''} = 'Unauthorized') {
    return new ApiError(StatusCodes.UNAUTHORIZED, message);
  }

  static forbidden(message${isTS ? ': string' : ''} = 'Forbidden - Insufficient permissions') {
    return new ApiError(StatusCodes.FORBIDDEN, message);
  }

  static notFound(message${isTS ? ': string' : ''} = 'Resource not found') {
    return new ApiError(StatusCodes.NOT_FOUND, message);
  }

  static conflict(message${isTS ? ': string' : ''}) {
    return new ApiError(StatusCodes.CONFLICT, message);
  }

  static internal(message${isTS ? ': string' : ''} = 'Internal server error') {
    return new ApiError(StatusCodes.INTERNAL_SERVER_ERROR, message);
  }
}

${isTS ? 'export default ApiError;' : 'module.exports = ApiError;'}
`;
  }

  generateAuthValidator(): string {
    const isTS = this.config.language === 'typescript';

    return `${
      isTS
        ? "import { body } from 'express-validator';\n\n"
        : "const { body } = require('express-validator');\n\n"
    }${isTS ? 'export ' : 'exports.'}${isTS ? 'const ' : ''}registerValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters')
    .matches(/\\d/)
    .withMessage('Password must contain at least one number'),
];

${isTS ? 'export ' : 'exports.'}${isTS ? 'const ' : ''}loginValidation = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
];

${isTS ? 'export ' : 'exports.'}${isTS ? 'const ' : ''}updatePasswordValidation = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),
  body('newPassword')
    .notEmpty()
    .withMessage('New password is required')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters')
    .matches(/\\d/)
    .withMessage('New password must contain at least one number'),
];

${isTS ? 'export ' : 'exports.'}${isTS ? 'const ' : ''}updateProfileValidation = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  body('email')
    .optional()
    .trim()
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
];
`;
  }
}
