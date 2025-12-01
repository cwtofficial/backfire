#!/usr/bin/env node

import { Command } from 'commander';
import { createBackend } from './commands/create';
import { showWelcome } from './utils/ui';

const program = new Command();

program
  .name('backfire')
  .description('Generate production-ready Node.js backend boilerplates')
  .version('1.0.0')
  .argument('[project-name]', 'Name of the project to create')
  .option('-l, --language <language>', 'Project language (javascript/typescript)', 'javascript')
  .option('-p, --port <port>', 'Server port', '5000')
  .option('-d, --database <name>', 'Database name')
  .option('--skip-install', 'Skip npm install', false)
  .option('--skip-git', 'Skip git initialization', false)
  .option('-y, --yes', 'Skip prompts and use defaults', false)
  .action(createBackend);

// Show welcome message if no arguments
if (process.argv.length === 2) {
  showWelcome();
  program.help();
}

program.parse(process.argv);
