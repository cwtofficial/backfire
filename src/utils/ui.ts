import chalk from 'chalk';

export const showWelcome = () => {
  console.log('\n');
  console.log(chalk.cyan.bold('╔══════════════════════════════════════════════════════════════╗'));
  console.log(chalk.cyan.bold('║                                                              ║'));
  console.log(
    chalk.cyan.bold('║  ') +
      chalk.white.bold('███████╗██╗    ██╗████████╗') +
      chalk.cyan.bold('                              ║')
  );
  console.log(
    chalk.cyan.bold('║  ') +
      chalk.white.bold('██╔════╝██║    ██║╚══██╔══╝') +
      chalk.cyan.bold('                              ║')
  );
  console.log(
    chalk.cyan.bold('║  ') +
      chalk.white.bold('██║     ██║ █╗ ██║   ██║   ') +
      chalk.cyan.bold('                              ║')
  );
  console.log(
    chalk.cyan.bold('║  ') +
      chalk.white.bold('██║     ██║███╗██║   ██║   ') +
      chalk.cyan.bold('                              ║')
  );
  console.log(
    chalk.cyan.bold('║  ') +
      chalk.white.bold('╚██████╗╚███╔███╔╝   ██║   ') +
      chalk.cyan.bold('                              ║')
  );
  console.log(
    chalk.cyan.bold('║  ') +
      chalk.white.bold(' ╚═════╝ ╚══╝╚══╝    ╚═╝   ') +
      chalk.cyan.bold('                              ║')
  );
  console.log(chalk.cyan.bold('║                                                              ║'));
  console.log(
    chalk.cyan.bold('║  ') +
      chalk.yellow('Backend Boilerplate Generator') +
      chalk.cyan.bold('                         ║')
  );
  console.log(
    chalk.cyan.bold('║  ') +
      chalk.gray('Generate production-ready backends in seconds') +
      chalk.cyan.bold('         ║')
  );
  console.log(chalk.cyan.bold('║                                                              ║'));
  console.log(chalk.cyan.bold('╚══════════════════════════════════════════════════════════════╝'));
  console.log('\n');
};

export const showSuccess = (message: string) => {
  console.log(chalk.green('✓'), chalk.white(message));
};

export const showError = (message: string) => {
  console.log(chalk.red('✗'), chalk.white(message));
};

export const showInfo = (message: string) => {
  console.log(chalk.blue('ℹ'), chalk.white(message));
};

export const showWarning = (message: string) => {
  console.log(chalk.yellow('⚠'), chalk.white(message));
};

export const showSection = (title: string) => {
  console.log(
    '\n' + chalk.cyan.bold(`━━━ ${title} ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`) + '\n'
  );
};

export const showNextSteps = (projectName: string, targetDir: string) => {
  console.log('\n');
  console.log(chalk.green.bold('🎉 Success! Your backend is ready!\n'));
  console.log(chalk.white('Next steps:\n'));
  console.log(chalk.cyan('  1.'), chalk.white(`cd ${projectName}`));
  console.log(chalk.cyan('  2.'), chalk.white('Copy .env.example to .env and configure'));
  console.log(chalk.cyan('  3.'), chalk.white('npm install'));
  console.log(chalk.cyan('  4.'), chalk.white('npm run dev\n'));
  console.log(chalk.gray('─'.repeat(60)));
  console.log(chalk.white('Happy coding! ') + chalk.yellow('Built with ❤️  by CWT'));
  console.log(chalk.blue('https://cwt.build\n'));
};

export const showStats = (files: number, endpoints: number, features: number) => {
  console.log('\n' + chalk.cyan.bold('📊 Project Stats:'));
  console.log(chalk.white(`  Files: ${chalk.yellow(files)}`));
  console.log(chalk.white(`  Endpoints: ${chalk.yellow(endpoints)}`));
  console.log(chalk.white(`  Features: ${chalk.yellow(features)}\n`));
};
