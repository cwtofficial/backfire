# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.0.0] - 2025-12-01

### Added

- Initial release of @cwt-build/backfire
- Interactive CLI for project configuration
- Support for JavaScript and TypeScript
- Authentication features (register, login, logout, password management)
- User management endpoints
- JWT-based authentication
- MongoDB integration with Mongoose
- Input validation with express-validator
- Error handling middleware
- Security features (Helmet, rate limiting, XSS protection, MongoDB sanitization)
- Optional file upload support (Multer)
- Optional email service integration (Nodemailer and SendGrid)
- Optional advanced logging (Winston and Pino)
- Optional API documentation (Swagger/OpenAPI)
- Optional testing setup (Jest)
- Optional Docker support
- ESLint and Prettier configuration
- Git initialization
- Automatic npm install
- Beautiful CLI interface with progress indicators
- Comprehensive README generation
- `.env.example` file generation

### Features

- **Quick Mode**: `--yes` flag to skip all prompts
- **Init Command**: Initialize in current directory
- **Custom Port**: Specify custom port via CLI
- **Skip Options**: Skip git init or npm install
- **Template Customization**: Select only features you need
- **Production Ready**: Best practices and security built-in

## [0.1.0] - 2025-11-XX

### Added

- Beta release for testing
- Core file generation functionality
- Basic CLI interface

---

## Release Notes

### v1.0.0 - Initial Release

This is the first stable release of @cwt-build/backfire! 🎉

**What's Included:**

- Full-featured backend generator
- Multiple email providers (Nodemailer, SendGrid)
- Multiple logging providers (Winston, Pino)
- Complete authentication system
- Admin user management
- Security best practices
- Docker support
- Testing setup

**Quick Start:**

```bash
npx @cwt-build/backfire my-api
cd my-api
npm run dev
```

**Feedback:**
We'd love to hear from you! Please report issues or suggest features on [GitHub](https://github.com/cwtofficial/backfire/issues).

---

[Unreleased]: https://github.com/cwtofficial/backfire/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/cwtofficial/backfire/releases/tag/v1.0.0
[0.1.0]: https://github.com/cwtofficial/backfire/releases/tag/v0.1.0
