# Weight Loss Dashboard - Calisthenics Application

## Overview

This is a full-stack weight loss tracking application built with React, Express, and PostgreSQL. The application helps users track their weight loss progress, manage diet and exercise goals, and monitor their daily activities. It features a modern UI with shadcn/ui components and uses Drizzle ORM for database management.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side routing
- **UI Library**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **State Management**: TanStack Query (React Query) for server state
- **Build Tool**: Vite with custom configuration for development and production

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **API Structure**: RESTful endpoints with JSON responses
- **Development**: Hot reload with Vite integration in development mode

### Data Storage Solutions
- **Primary Database**: PostgreSQL via Neon Database
- **ORM**: Drizzle ORM for type-safe database operations
- **Migrations**: Drizzle Kit for schema management
- **Connection**: Connection pooling with @neondatabase/serverless

## Key Components

### Database Schema
The application uses three main tables:
- **users**: User authentication and profile data
- **programs**: Weight loss programs with goals and settings
- **progressEntries**: Daily tracking entries for weight, calories, water, and exercise

### Frontend Components
- **Navigation**: Tabbed interface with theme switching
- **ProgramStatus**: Program creation and management
- **Progress Tracking**: Forms for daily data entry
- **Charts/Visualization**: Progress tracking and goal monitoring

### Backend Services
- **Storage Layer**: Abstracted database operations through storage interface
- **API Routes**: RESTful endpoints for programs and progress tracking
- **Authentication**: Basic user management (currently using demo user)

## Recent Changes

### 2025-01-30
- **✓ Felhasználó kezelés hozzáadva**: Új felhasználók létrehozásának lehetősége
- **✓ Adatbázis kapcsolat**: PostgreSQL adatbázis konfigurálva és demo felhasználó létrehozva
- **✓ API végpontok bővítése**: Felhasználó CRUD műveletek implementálva
- **✓ Sötét/világos mód**: Theme provider és váltó gomb működik
- **✓ Magyar nyelvi támogatás**: Teljes alkalmazás magyar nyelven
- **✓ Dialog komponens**: Felhasználó regisztrációs modal hozzáadva
- **✓ Bejelentkezési rendszer**: Teljes autentikáció felhasználó specifikus adatokkal
- **✓ Program leállítás javítva**: Timestamp kezelési hibák megoldva
- **✓ Program névben felhasználónév**: Program nevek most tartalmazzák a felhasználót

## Data Flow

1. **User Interaction**: Users interact with React components in the frontend
2. **API Calls**: Frontend makes HTTP requests to Express API endpoints
3. **Data Processing**: Backend validates data using Zod schemas
4. **Database Operations**: Drizzle ORM handles SQL queries to PostgreSQL
5. **Response**: Data flows back through the same path with proper error handling

## External Dependencies

### Core Dependencies
- **Database**: Neon Database for serverless PostgreSQL hosting
- **UI Components**: Radix UI primitives for accessible component foundation
- **Validation**: Zod for runtime type checking and schema validation
- **Date Handling**: date-fns for date manipulation

### Development Tools
- **TypeScript**: Full type safety across frontend and backend
- **ESBuild**: Fast bundling for production builds
- **Tailwind CSS**: Utility-first CSS framework
- **PostCSS**: CSS processing with Autoprefixer

## Deployment Strategy

### Build Process
- **Frontend**: Vite builds React app to `dist/public`
- **Backend**: ESBuild bundles Express server to `dist/index.js`
- **Database**: Drizzle migrations deploy schema changes

### Environment Configuration
- **Development**: Uses tsx for TypeScript execution with hot reload
- **Production**: Compiled JavaScript with NODE_ENV=production
- **Database**: Requires DATABASE_URL environment variable for connection

### File Structure
- **Shared**: Common schema and types in `/shared` directory
- **Client**: React frontend in `/client` with src structure
- **Server**: Express backend in `/server` directory
- **Migrations**: Database migrations in `/migrations` directory

The application follows a monorepo structure with clear separation between client, server, and shared code, making it maintainable and scalable for future development.