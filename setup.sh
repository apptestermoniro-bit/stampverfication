#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}=== Stamp Verification System Setup ===${NC}\n"

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${RED}Node.js is not installed. Please install Node.js first.${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Node.js is installed${NC}"
echo "Node version: $(node -v)"
echo "npm version: $(npm -v)\n"

# Setup Backend
echo -e "${YELLOW}Setting up Backend...${NC}"
cd backend || exit

if [ ! -d "node_modules" ]; then
    echo "Installing backend dependencies..."
    npm install
else
    echo -e "${GREEN}✓ Backend dependencies already installed${NC}"
fi

# Initialize database
echo "Initializing database..."
npm run init-db

echo -e "${GREEN}✓ Backend setup complete${NC}\n"

# Setup Frontend
cd ../frontend || exit
echo -e "${YELLOW}Setting up Frontend...${NC}"

if [ ! -d "node_modules" ]; then
    echo "Installing frontend dependencies..."
    npm install
else
    echo -e "${GREEN}✓ Frontend dependencies already installed${NC}"
fi

echo -e "${GREEN}✓ Frontend setup complete${NC}\n"

echo -e "${GREEN}=== Setup Complete ===${NC}"
echo -e "\n${YELLOW}To start the application:${NC}"
echo -e "  ${GREEN}Backend:${NC} cd backend && npm run dev"
echo -e "  ${GREEN}Frontend:${NC} cd frontend && npm start"
echo -e "\n${YELLOW}Default credentials:${NC}"
echo -e "  Username: ${GREEN}admin${NC}"
echo -e "  Password: ${GREEN}admin123${NC}"
echo -e "\n${YELLOW}URLs:${NC}"
echo -e "  Frontend: ${GREEN}http://localhost:3000${NC}"
echo -e "  Backend: ${GREEN}http://localhost:5000${NC}"
