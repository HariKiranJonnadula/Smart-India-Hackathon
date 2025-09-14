#!/bin/bash

# AI-Based Timetable Generation System - Deployment Script
# This script helps deploy the system to production

set -e

echo "🚀 AI-Based Timetable Generation System - Deployment Script"
echo "=========================================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Docker is installed
check_docker() {
    if ! command -v docker &> /dev/null; then
        print_error "Docker is not installed. Please install Docker first."
        exit 1
    fi
    
    if ! command -v docker-compose &> /dev/null; then
        print_error "Docker Compose is not installed. Please install Docker Compose first."
        exit 1
    fi
    
    print_success "Docker and Docker Compose are installed"
}

# Check if Node.js is installed
check_node() {
    if ! command -v node &> /dev/null; then
        print_error "Node.js is not installed. Please install Node.js 18+ first."
        exit 1
    fi
    
    NODE_VERSION=$(node --version | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$NODE_VERSION" -lt 18 ]; then
        print_error "Node.js version 18+ is required. Current version: $(node --version)"
        exit 1
    fi
    
    print_success "Node.js $(node --version) is installed"
}

# Check if Python is installed
check_python() {
    if ! command -v python3 &> /dev/null; then
        print_error "Python 3 is not installed. Please install Python 3.11+ first."
        exit 1
    fi
    
    PYTHON_VERSION=$(python3 --version | cut -d' ' -f2 | cut -d'.' -f1,2)
    print_success "Python $PYTHON_VERSION is installed"
}

# Setup environment files
setup_env() {
    print_status "Setting up environment files..."
    
    # Backend environment
    if [ ! -f "backend/.env" ]; then
        if [ -f "backend/env.example" ]; then
            cp backend/env.example backend/.env
            print_warning "Created backend/.env from example. Please update with your configuration."
        else
            print_error "backend/env.example not found"
            exit 1
        fi
    else
        print_success "Backend .env file already exists"
    fi
    
    # Frontend environment
    if [ ! -f "frontend/.env" ]; then
        if [ -f "frontend/env.example" ]; then
            cp frontend/env.example frontend/.env
            print_warning "Created frontend/.env from example. Please update with your configuration."
        else
            print_error "frontend/env.example not found"
            exit 1
        fi
    else
        print_success "Frontend .env file already exists"
    fi
}

# Install dependencies
install_dependencies() {
    print_status "Installing dependencies..."
    
    # Backend dependencies
    print_status "Installing backend dependencies..."
    cd backend
    npm install
    cd ..
    
    # Frontend dependencies
    print_status "Installing frontend dependencies..."
    cd frontend
    npm install
    cd ..
    
    # AI Service dependencies
    print_status "Installing AI service dependencies..."
    cd ai_service
    pip3 install -r requirements.txt
    cd ..
    
    print_success "All dependencies installed"
}

# Build the application
build_app() {
    print_status "Building the application..."
    
    # Build frontend
    print_status "Building frontend..."
    cd frontend
    npm run build
    cd ..
    
    print_success "Application built successfully"
}

# Start services with Docker
start_docker() {
    print_status "Starting services with Docker..."
    
    # Build and start all services
    docker-compose up --build -d
    
    print_success "All services started with Docker"
    print_status "Services are running on:"
    print_status "  Frontend: http://localhost:3000"
    print_status "  Backend: http://localhost:5000"
    print_status "  AI Service: http://localhost:5001"
    print_status "  MongoDB: mongodb://localhost:27017"
}

# Start services manually
start_manual() {
    print_status "Starting services manually..."
    
    # Start MongoDB (if not running)
    print_status "Starting MongoDB..."
    if ! pgrep -x "mongod" > /dev/null; then
        print_warning "MongoDB is not running. Please start MongoDB manually."
    fi
    
    # Start AI Service
    print_status "Starting AI Service..."
    cd ai_service
    python3 src/main.py &
    AI_PID=$!
    cd ..
    
    # Start Backend
    print_status "Starting Backend..."
    cd backend
    npm run dev &
    BACKEND_PID=$!
    cd ..
    
    # Start Frontend
    print_status "Starting Frontend..."
    cd frontend
    npm run dev &
    FRONTEND_PID=$!
    cd ..
    
    print_success "All services started manually"
    print_status "Services are running on:"
    print_status "  Frontend: http://localhost:3000"
    print_status "  Backend: http://localhost:5000"
    print_status "  AI Service: http://localhost:5001"
    
    # Save PIDs for cleanup
    echo $AI_PID > .ai_service.pid
    echo $BACKEND_PID > .backend.pid
    echo $FRONTEND_PID > .frontend.pid
}

# Seed the database
seed_database() {
    print_status "Seeding the database..."
    
    cd backend
    node src/comprehensive-seed.js
    cd ..
    
    print_success "Database seeded with sample data"
}

# Stop services
stop_services() {
    print_status "Stopping services..."
    
    # Stop Docker services
    if [ -f "docker-compose.yml" ]; then
        docker-compose down
    fi
    
    # Stop manual services
    if [ -f ".ai_service.pid" ]; then
        kill $(cat .ai_service.pid) 2>/dev/null || true
        rm .ai_service.pid
    fi
    
    if [ -f ".backend.pid" ]; then
        kill $(cat .backend.pid) 2>/dev/null || true
        rm .backend.pid
    fi
    
    if [ -f ".frontend.pid" ]; then
        kill $(cat .frontend.pid) 2>/dev/null || true
        rm .frontend.pid
    fi
    
    print_success "All services stopped"
}

# Clean up
cleanup() {
    print_status "Cleaning up..."
    
    # Remove Docker containers and images
    docker-compose down --rmi all --volumes --remove-orphans
    
    # Remove node_modules
    rm -rf backend/node_modules frontend/node_modules
    
    # Remove build files
    rm -rf frontend/dist
    
    # Remove PID files
    rm -f .ai_service.pid .backend.pid .frontend.pid
    
    print_success "Cleanup completed"
}

# Show help
show_help() {
    echo "Usage: $0 [COMMAND]"
    echo ""
    echo "Commands:"
    echo "  setup     - Setup environment and install dependencies"
    echo "  start     - Start all services (Docker)"
    echo "  start-manual - Start services manually (without Docker)"
    echo "  stop      - Stop all services"
    echo "  seed      - Seed the database with sample data"
    echo "  build     - Build the application"
    echo "  clean     - Clean up all files and containers"
    echo "  help      - Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0 setup"
    echo "  $0 start"
    echo "  $0 seed"
}

# Main script logic
case "${1:-help}" in
    setup)
        print_status "Setting up the AI-Based Timetable Generation System..."
        check_docker
        check_node
        check_python
        setup_env
        install_dependencies
        print_success "Setup completed! Run '$0 start' to start the services."
        ;;
    start)
        print_status "Starting the AI-Based Timetable Generation System..."
        check_docker
        start_docker
        print_success "Services started! Access the application at http://localhost:3000"
        ;;
    start-manual)
        print_status "Starting the AI-Based Timetable Generation System manually..."
        check_node
        check_python
        start_manual
        print_success "Services started! Access the application at http://localhost:3000"
        ;;
    stop)
        stop_services
        ;;
    seed)
        print_status "Seeding the database..."
        seed_database
        ;;
    build)
        print_status "Building the application..."
        check_node
        build_app
        ;;
    clean)
        print_status "Cleaning up..."
        stop_services
        cleanup
        ;;
    help|*)
        show_help
        ;;
esac
