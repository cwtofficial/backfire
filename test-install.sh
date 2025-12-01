#!/bin/bash

# Test script for backfire package
# This verifies the installation and build process

echo "🧪 Testing backfire package..."
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Step 1: Check dependencies
echo "Step 1: Checking dependencies..."
if ! command -v node &> /dev/null; then
    echo -e "${RED}✗ Node.js not found${NC}"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi

if ! command -v npm &> /dev/null; then
    echo -e "${RED}✗ npm not found${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Node.js $(node --version)${NC}"
echo -e "${GREEN}✓ npm $(npm --version)${NC}"
echo ""

# Step 2: Check if in correct directory
echo "Step 2: Checking package structure..."
if [ ! -f "package.json" ]; then
    echo -e "${RED}✗ package.json not found${NC}"
    echo "Please run this script from the backfire directory"
    exit 1
fi

if [ ! -d "src" ]; then
    echo -e "${RED}✗ src/ directory not found${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Package structure looks good${NC}"
echo ""

# Step 3: Install dependencies
echo "Step 3: Installing dependencies..."
npm install
if [ $? -ne 0 ]; then
    echo -e "${RED}✗ npm install failed${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Dependencies installed${NC}"
echo ""

# Step 4: Build TypeScript
echo "Step 4: Building TypeScript..."
npm run build
if [ $? -ne 0 ]; then
    echo -e "${RED}✗ Build failed${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Build successful${NC}"
echo ""

# Step 5: Check dist folder
echo "Step 5: Verifying build output..."
if [ ! -d "dist" ]; then
    echo -e "${RED}✗ dist/ directory not created${NC}"
    exit 1
fi

if [ ! -f "dist/cli.js" ]; then
    echo -e "${RED}✗ dist/cli.js not found${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Build output verified${NC}"
echo ""

# Step 6: Link package
echo "Step 6: Linking package globally..."
sudo npm link
if [ $? -ne 0 ]; then
    echo -e "${YELLOW}⚠ Linking failed, trying without sudo...${NC}"
    npm link
    if [ $? -ne 0 ]; then
        echo -e "${RED}✗ Linking failed${NC}"
        exit 1
    fi
fi
echo -e "${GREEN}✓ Package linked globally${NC}"
echo ""

# Step 7: Test command
echo "Step 7: Testing command..."
if ! command -v backfire &> /dev/null; then
    echo -e "${RED}✗ backfire command not found${NC}"
    echo "Try running: export PATH=\$PATH:\$(npm prefix -g)/bin"
    exit 1
fi

echo -e "${GREEN}✓ backfire command available${NC}"
echo ""

# Success!
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}✓ All tests passed!${NC}"
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo "🎉 Package is ready to use!"
echo ""
echo "Try it out:"
echo "  backfire my-test-api --yes"
echo ""
echo "To publish:"
echo "  npm login"
echo "  npm publish --access public"
echo ""
