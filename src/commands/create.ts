import fs from 'fs-extra';
import path from 'path';
import { execSync } from 'child_process';
import ora from 'ora';
import chalk from 'chalk';
import { CLIOptions } from '../types';
import { promptProjectConfig, promptFeatures } from '../utils/prompts';
import {
  showWelcome,
  showSuccess,
  showError,
  showNextSteps,
  showSection,
  showStats,
} from '../utils/ui';
import { FileGenerator } from '../generators/FileGenerator';

export const createBackend = async (projectName: string | undefined, options: CLIOptions) => {
  try {
    showWelcome();

    // Determine project name
    let targetProjectName = projectName || 'my-backend-api';
    if (targetProjectName === '.') {
      targetProjectName = path.basename(process.cwd());
    }

    const targetDir =
      projectName === '.' ? process.cwd() : path.join(process.cwd(), targetProjectName);

    // Check if directory exists
    if (fs.existsSync(targetDir) && projectName !== '.') {
      const files = fs.readdirSync(targetDir);
      if (files.length > 0) {
        showError(`Directory ${targetProjectName} already exists and is not empty`);
        process.exit(1);
      }
    }

    // Get project configuration
    showSection('Project Configuration');
    const config = await promptProjectConfig(targetProjectName, options);

    // Get feature selection
    showSection('Feature Selection');
    const features = await promptFeatures(options.yes || false);

    // Generate files
    showSection('Generating Project');
    const spinner = ora('Creating project structure...').start();

    try {
      // Create directory if needed
      if (projectName !== '.') {
        fs.ensureDirSync(targetDir);
      }

      // Generate all files
      const generator = new FileGenerator(config, features);
      const files = generator.generateAllFiles();

      let fileCount = 0;
      for (const [filePath, content] of Object.entries(files)) {
        const fullPath = path.join(targetDir, filePath);
        fs.ensureDirSync(path.dirname(fullPath));
        fs.writeFileSync(fullPath, content);
        fileCount++;
      }

      spinner.succeed(chalk.green(`Created ${fileCount} files`));

      // Calculate stats
      const stats = generator.calculateStats();
      showStats(stats.files, stats.endpoints, stats.features);

      // Initialize git
      if (!options.skipGit) {
        const gitSpinner = ora('Initializing git repository...').start();
        try {
          execSync('git init', { cwd: targetDir, stdio: 'ignore' });
          execSync('git add .', { cwd: targetDir, stdio: 'ignore' });
          execSync('git commit -m "Initial commit from @cwt/create-backend"', {
            cwd: targetDir,
            stdio: 'ignore',
          });
          gitSpinner.succeed(chalk.green('Git repository initialized'));
        } catch (error) {
          gitSpinner.warn(chalk.yellow('Git initialization skipped'));
        }
      }

      // Install dependencies
      if (!options.skipInstall) {
        const installSpinner = ora('Installing dependencies...').start();
        installSpinner.text = 'This may take a few minutes...';

        try {
          execSync('npm install', { cwd: targetDir, stdio: 'ignore' });
          installSpinner.succeed(chalk.green('Dependencies installed'));
        } catch (error) {
          installSpinner.fail(chalk.red('Failed to install dependencies'));
          showError('Please run "npm install" manually');
        }
      } else {
        showSuccess('Skipped dependency installation');
      }

      // Show next steps
      showNextSteps(targetProjectName, targetDir);
    } catch (error) {
      spinner.fail(chalk.red('Failed to generate project'));
      throw error;
    }
  } catch (error) {
    showError(`Error: ${(error as Error).message}`);
    process.exit(1);
  }
};
