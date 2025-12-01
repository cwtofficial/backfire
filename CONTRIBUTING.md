# Contributing to @cwt-build/backfire

First off, thank you for considering contributing to @cwt-build/backfire! 🎉

## How Can I Contribute?

### Reporting Bugs

Before creating bug reports, please check the existing issues to avoid duplicates. When you create a bug report, include as many details as possible:

- Use a clear and descriptive title
- Describe the exact steps to reproduce the problem
- Provide specific examples
- Describe the behavior you observed and what you expected
- Include screenshots if relevant
- Mention your environment (OS, Node version, npm version)

### Suggesting Enhancements

Enhancement suggestions are tracked as GitHub issues. When creating an enhancement suggestion:

- Use a clear and descriptive title
- Provide a detailed description of the suggested enhancement
- Explain why this enhancement would be useful
- List some examples of how it would be used

### Pull Requests

1. Fork the repo and create your branch from `main`
2. If you've added code, add tests
3. Ensure the test suite passes
4. Make sure your code lints
5. Issue that pull request!

## Development Setup

```bash
# Clone your fork
git clone https://github.com/YOUR_USERNAME/backfire.git
cd backfire

# Install dependencies
npm install

# Build the project
npm run build

# Run in development mode
npm run dev

# Test your changes locally
npm link
backfire test-project
```

## Project Structure

```
src/
├── cli.ts              # CLI entry point
├── commands/           # Command implementations
├── generators/         # File generation logic
├── types/             # TypeScript types
└── utils/             # Utility functions
```

## Code Style

We use ESLint and Prettier for code formatting:

```bash
npm run lint        # Check for linting errors
npm run lint:fix    # Auto-fix linting errors
npm run format      # Format code with Prettier
```

## Commit Messages

We follow conventional commits:

- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation changes
- `style:` Code style changes (formatting, etc.)
- `refactor:` Code refactoring
- `test:` Adding tests
- `chore:` Maintenance tasks

Example: `feat: add PostgreSQL support`

## Testing

Before submitting a PR:

```bash
npm test           # Run tests
npm run build      # Build the project
npm link           # Link locally
backfire test-app --yes  # Test generation
```

## Adding New Features

When adding new template features:

1. Update `src/types/index.ts` with new feature flags
2. Add prompts in `src/utils/prompts.ts`
3. Create template generators in `src/generators/templates/`
4. Update `FileGenerator.ts` to use new templates
5. Update documentation in README.md
6. Add tests for the new feature

## Questions?

Feel free to open an issue or reach out to us at hello@cwt.build

Thank you! ❤️

— The CWT Team
