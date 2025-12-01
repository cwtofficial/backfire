export interface ProjectConfig {
  projectName: string;
  projectDescription: string;
  databaseName: string;
  port: number;
  language: 'javascript' | 'typescript';
  author: string;
}

export interface FeatureSet {
  // Authentication
  auth_register: boolean;
  auth_login: boolean;
  auth_logout: boolean;
  auth_forgot_password: boolean;
  auth_update_password: boolean;
  auth_email_verification: boolean;

  // User Management
  user_get_current: boolean;
  user_update_profile: boolean;
  user_delete_account: boolean;
  user_get_all: boolean;
  user_get_by_id: boolean;
  user_stats: boolean;

  // Additional Features
  feature_file_upload: boolean;
  feature_pagination: boolean;
  feature_search: boolean;
  feature_email: boolean;
  feature_email_provider: 'nodemailer' | 'sendgrid' | 'none';
  feature_logging: boolean;
  feature_logging_provider: 'winston' | 'pino' | 'none';
  feature_swagger: boolean;
  feature_rate_limiting: boolean;
  feature_cors: boolean;
  feature_helmet: boolean;
  feature_compression: boolean;
  feature_testing: boolean;
  feature_docker: boolean;
}

export interface CLIOptions {
  language?: string;
  port?: string;
  database?: string;
  skipInstall?: boolean;
  skipGit?: boolean;
  yes?: boolean;
}

export interface FileMap {
  [path: string]: string;
}

export interface GeneratorOptions {
  config: ProjectConfig;
  features: FeatureSet;
  targetDir: string;
}
