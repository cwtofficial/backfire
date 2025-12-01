import inquirer from 'inquirer';
import { ProjectConfig, FeatureSet, CLIOptions } from '../types';

export const promptProjectConfig = async (
  projectName: string,
  options: CLIOptions
): Promise<ProjectConfig> => {
  if (options.yes) {
    return {
      projectName,
      projectDescription: `Backend API for ${projectName}`,
      databaseName: options.database || projectName.replace(/-/g, '_'),
      port: options.port ? parseInt(options.port) : 5000,
      language: (options.language || 'javascript') as 'javascript' | 'typescript',
      author: '',
    };
  }

  const answers = await inquirer.prompt([
    {
      type: 'input',
      name: 'projectDescription',
      message: 'Project description:',
      default: `Backend API for ${projectName}`,
    },
    {
      type: 'list',
      name: 'language',
      message: 'Select language:',
      choices: [
        { name: 'JavaScript', value: 'javascript' },
        { name: 'TypeScript', value: 'typescript' },
      ],
      default: options.language || 'javascript',
    },
    {
      type: 'input',
      name: 'databaseName',
      message: 'Database name:',
      default: options.database || projectName.replace(/-/g, '_'),
    },
    {
      type: 'number',
      name: 'port',
      message: 'Server port:',
      default: options.port ? parseInt(options.port) : 5000,
    },
    {
      type: 'input',
      name: 'author',
      message: 'Author name:',
      default: '',
    },
  ]);

  return {
    projectName,
    ...answers,
  };
};

export const promptFeatures = async (skipPrompts: boolean = false): Promise<FeatureSet> => {
  if (skipPrompts) {
    return getDefaultFeatures();
  }

  const authFeatures = await inquirer.prompt([
    {
      type: 'checkbox',
      name: 'auth',
      message: 'Select authentication features:',
      choices: [
        { name: 'User Registration', value: 'auth_register', checked: true },
        { name: 'User Login', value: 'auth_login', checked: true },
        { name: 'User Logout', value: 'auth_logout', checked: true },
        { name: 'Forgot Password', value: 'auth_forgot_password' },
        { name: 'Update Password', value: 'auth_update_password', checked: true },
        { name: 'Email Verification', value: 'auth_email_verification' },
      ],
    },
  ]);

  const userFeatures = await inquirer.prompt([
    {
      type: 'checkbox',
      name: 'user',
      message: 'Select user management features:',
      choices: [
        { name: 'Get Current User', value: 'user_get_current', checked: true },
        { name: 'Update Profile', value: 'user_update_profile', checked: true },
        { name: 'Delete Account', value: 'user_delete_account' },
        { name: 'Get All Users (Admin)', value: 'user_get_all', checked: true },
        { name: 'Get User by ID (Admin)', value: 'user_get_by_id', checked: true },
        { name: 'User Statistics', value: 'user_stats' },
      ],
    },
  ]);

  const additionalFeatures = await inquirer.prompt([
    {
      type: 'checkbox',
      name: 'features',
      message: 'Select additional features:',
      choices: [
        { name: 'File Upload (Multer)', value: 'feature_file_upload' },
        { name: 'Pagination', value: 'feature_pagination', checked: true },
        { name: 'Search & Filter', value: 'feature_search' },
        { name: 'Email Service', value: 'feature_email' },
        { name: 'Advanced Logging', value: 'feature_logging', checked: true },
        { name: 'API Documentation (Swagger)', value: 'feature_swagger', checked: true },
        { name: 'Rate Limiting', value: 'feature_rate_limiting', checked: true },
        { name: 'CORS', value: 'feature_cors', checked: true },
        { name: 'Helmet (Security)', value: 'feature_helmet', checked: true },
        { name: 'Compression', value: 'feature_compression' },
        { name: 'Testing Setup (Jest)', value: 'feature_testing' },
        { name: 'Docker Support', value: 'feature_docker' },
      ],
    },
  ]);

  let emailProvider: 'nodemailer' | 'sendgrid' | 'none' = 'none';
  if (additionalFeatures.features.includes('feature_email')) {
    const emailChoice = await inquirer.prompt([
      {
        type: 'list',
        name: 'provider',
        message: 'Select email provider:',
        choices: [
          { name: 'Nodemailer (SMTP)', value: 'nodemailer' },
          { name: 'SendGrid', value: 'sendgrid' },
        ],
        default: 'nodemailer',
      },
    ]);
    emailProvider = emailChoice.provider;
  }

  let loggingProvider: 'winston' | 'pino' | 'none' = 'none';
  if (additionalFeatures.features.includes('feature_logging')) {
    const loggingChoice = await inquirer.prompt([
      {
        type: 'list',
        name: 'provider',
        message: 'Select logging provider:',
        choices: [
          { name: 'Winston', value: 'winston' },
          { name: 'Pino', value: 'pino' },
        ],
        default: 'winston',
      },
    ]);
    loggingProvider = loggingChoice.provider;
  }

  return convertToFeatureSet(
    authFeatures.auth,
    userFeatures.user,
    additionalFeatures.features,
    emailProvider,
    loggingProvider
  );
};

const getDefaultFeatures = (): FeatureSet => {
  return {
    auth_register: true,
    auth_login: true,
    auth_logout: true,
    auth_forgot_password: false,
    auth_update_password: true,
    auth_email_verification: false,
    user_get_current: true,
    user_update_profile: true,
    user_delete_account: false,
    user_get_all: true,
    user_get_by_id: true,
    user_stats: false,
    feature_file_upload: false,
    feature_pagination: true,
    feature_search: false,
    feature_email: false,
    feature_email_provider: 'none',
    feature_logging: true,
    feature_logging_provider: 'winston',
    feature_swagger: true,
    feature_rate_limiting: true,
    feature_cors: true,
    feature_helmet: true,
    feature_compression: false,
    feature_testing: false,
    feature_docker: false,
  };
};

const convertToFeatureSet = (
  auth: string[],
  user: string[],
  features: string[],
  emailProvider: 'nodemailer' | 'sendgrid' | 'none',
  loggingProvider: 'winston' | 'pino' | 'none'
): FeatureSet => {
  return {
    auth_register: auth.includes('auth_register'),
    auth_login: auth.includes('auth_login'),
    auth_logout: auth.includes('auth_logout'),
    auth_forgot_password: auth.includes('auth_forgot_password'),
    auth_update_password: auth.includes('auth_update_password'),
    auth_email_verification: auth.includes('auth_email_verification'),
    user_get_current: user.includes('user_get_current'),
    user_update_profile: user.includes('user_update_profile'),
    user_delete_account: user.includes('user_delete_account'),
    user_get_all: user.includes('user_get_all'),
    user_get_by_id: user.includes('user_get_by_id'),
    user_stats: user.includes('user_stats'),
    feature_file_upload: features.includes('feature_file_upload'),
    feature_pagination: features.includes('feature_pagination'),
    feature_search: features.includes('feature_search'),
    feature_email: features.includes('feature_email'),
    feature_email_provider: emailProvider,
    feature_logging: features.includes('feature_logging'),
    feature_logging_provider: loggingProvider,
    feature_swagger: features.includes('feature_swagger'),
    feature_rate_limiting: features.includes('feature_rate_limiting'),
    feature_cors: features.includes('feature_cors'),
    feature_helmet: features.includes('feature_helmet'),
    feature_compression: features.includes('feature_compression'),
    feature_testing: features.includes('feature_testing'),
    feature_docker: features.includes('feature_docker'),
  };
};
