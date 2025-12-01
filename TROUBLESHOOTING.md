# Troubleshooting Guide

Common issues and their solutions when installing and using @cwt-build/backfire.

## 🔧 Installation Issues

### Issue: `npm install` fails with dependency errors

**Solution:**

```bash
# Clean install
rm -rf node_modules package-lock.json
npm install
```

### Issue: TypeScript compilation errors

**Solution:**

```bash
# Make sure TypeScript is installed
npm install typescript --save-dev

# Rebuild
npm run build
```

### Issue: `Cannot find module 'fs-extra'`

**Solution:**

```bash
# Install fs-extra
npm install fs-extra
npm install @types/fs-extra --save-dev

# Rebuild
npm run build
```

### Issue: ESLint deprecation warnings

These are just warnings and won't affect functionality. You can:

- Ignore them (they don't break anything)
- Update to ESLint v9 in `package.json`:

```json
{
  "devDependencies": {
    "eslint": "^9.0.0"
  }
}
```

## 🐛 Build Issues

### Issue: `tsc` command not found

**Solution:**

```bash
# Install TypeScript globally
npm install -g typescript

# Or use npx
npx tsc
```

### Issue: Build fails with type errors

**Solution:**

```bash
# Check your TypeScript version
npx tsc --version

# Should be 5.x or higher
# Update if needed
npm install typescript@latest --save-dev
```

## 🔗 Linking Issues

### Issue: `npm link` doesn't work

**Solution:**

```bash
# Unlink first
npm unlink @cwt-build/backfire

# Build
npm run build

# Link again
npm link
```

### Issue: Command not found after linking

**Solution:**

```bash
# Check if linked correctly
npm list -g --depth=0 | grep backfire

# If not there, try:
sudo npm link  # On Mac/Linux
npm link       # On Windows (as admin)
```

## 📦 Publishing Issues

### Issue: `npm publish` fails with 403 error

**Solution:**

```bash
# Make sure you're logged in
npm whoami

# If not logged in
npm login

# For scoped packages, use --access public
npm publish --access public
```

### Issue: Package name already exists

**Solution:**
Change the name in `package.json`:

```json
{
  "name": "@your-username/backfire"
}
```

### Issue: Email not verified

**Solution:**

1. Check your email for verification link
2. Verify at: https://www.npmjs.com/settings/your-username/profile
3. Try publishing again

## 🧪 Testing Issues

### Issue: Generated project won't start

**Solution:**

```bash
cd my-test-project

# Make sure dependencies are installed
npm install

# Check for MongoDB
# Make sure MongoDB is running locally or update MONGODB_URI in .env

# Try starting again
npm run dev
```

### Issue: MongoDB connection error

**Solution:**

```bash
# Install MongoDB locally or use MongoDB Atlas
# Update .env file:
MONGODB_URI=mongodb://localhost:27017/your_database

# Or use MongoDB Atlas:
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database
```

## 💻 Runtime Issues

### Issue: Port already in use

**Solution:**

```bash
# Change port in .env
PORT=3001

# Or kill the process using the port (Mac/Linux)
lsof -ti:5000 | xargs kill -9

# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### Issue: TypeScript project won't compile

**Solution:**

```bash
# Clean and rebuild
rm -rf dist
npm run build
npm start
```

## 🔄 Update Issues

### Issue: Can't update package version

**Solution:**

```bash
# Use npm version command
npm version patch  # 1.0.0 → 1.0.1
npm version minor  # 1.0.0 → 1.1.0
npm version major  # 1.0.0 → 2.0.0

# This updates package.json and creates a git tag
```

## 🌐 Platform-Specific Issues

### Windows Issues

**Issue:** Scripts fail on Windows

**Solution:**

```bash
# Use cross-env for environment variables
npm install cross-env --save-dev

# Update package.json scripts:
"scripts": {
  "dev": "cross-env NODE_ENV=development nodemon"
}
```

### Mac/Linux Permission Issues

**Issue:** Permission denied errors

**Solution:**

```bash
# Don't use sudo with npm
# Instead, configure npm to use a different directory:
mkdir ~/.npm-global
npm config set prefix '~/.npm-global'

# Add to ~/.bash_profile or ~/.zshrc:
export PATH=~/.npm-global/bin:$PATH

# Reload shell
source ~/.bash_profile
```

## 📊 Verification Checklist

If something isn't working, verify:

```bash
# 1. Node version (should be 16+)
node --version

# 2. npm version (should be 7+)
npm --version

# 3. TypeScript installed
npx tsc --version

# 4. Dependencies installed
ls node_modules | wc -l  # Should show many packages

# 5. Build output exists
ls dist  # Should show compiled .js files

# 6. Linked correctly (if testing locally)
npm list -g --depth=0 | grep backfire
```

## 🆘 Still Having Issues?

1. **Check the logs:**

   ```bash
   # npm logs are usually in:
   ~/.npm/_logs/
   ```

2. **Clean everything and start fresh:**

   ```bash
   rm -rf node_modules dist package-lock.json
   npm install
   npm run build
   npm link
   ```

3. **Create a minimal test:**

   ```bash
   backfire minimal-test --yes
   cd minimal-test
   npm install
   npm run dev
   ```

4. **Get help:**
   - 📧 Email: hello@cwt.build
   - 🐛 GitHub Issues
   - 📖 Re-read INSTALLATION.md

## 🎓 Common Warnings (Safe to Ignore)

These warnings are normal and won't break anything:

```
npm warn deprecated inflight@1.0.6
npm warn deprecated rimraf@3.0.2
npm warn deprecated glob@7.2.3
npm warn deprecated eslint@8.57.1
```

These are just notifications that some dependencies use older packages. Everything will still work fine!

## 📝 Tips for Success

1. **Always build before testing:**

   ```bash
   npm run build
   ```

2. **Check you're in the right directory:**

   ```bash
   pwd  # Should be in backfire folder
   ```

3. **Keep npm updated:**

   ```bash
   npm install -g npm@latest
   ```

4. **Read error messages carefully:**
   Most errors tell you exactly what's wrong!

---

**Need more help?** Open an issue or contact hello@cwt.build
