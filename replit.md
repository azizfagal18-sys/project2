# Overview

This is a full-stack digital marketplace application similar to MYNE7X, built for buying and selling digital products. The platform allows users to register, upload digital assets (templates, graphics, code, documents, etc.), browse and purchase products, and includes admin functionality for content moderation. The application features a modern React frontend with a Node.js/Express backend, PostgreSQL database via Drizzle ORM, and Supabase integration for authentication and file storage.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite for fast development and building
- **Styling**: Tailwind CSS with Shadcn/ui component library (Radix UI primitives)
- **State Management**: Zustand for global state (auth, theme) and TanStack Query for server state
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod validation for type-safe form handling
- **UI Components**: Comprehensive design system using Radix UI primitives with custom styling

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **API Design**: RESTful API with structured route handlers
- **File Handling**: Custom file upload and storage management
- **Development**: Hot reload with Vite integration for seamless development experience

## Database Schema
- **Users**: Extended user profiles with admin flags, avatars, and contact information
- **Products**: Digital asset metadata with categories, pricing, approval status, and file references
- **Purchases**: Transaction records linking users to purchased products
- **Favorites**: User wishlist functionality
- **Notifications**: System messaging for user interactions

## Authentication & Authorization
- **Primary Auth**: Supabase authentication with email/password
- **Fallback Auth**: Custom Express session-based authentication system
- **User Management**: Role-based access control with admin privileges for content moderation
- **Session Handling**: Secure session management with PostgreSQL session store

## File Storage & Management
- **Primary Storage**: Supabase Storage for images and digital product files
- **File Types**: Support for images (previews) and various digital assets (ZIP, PDF, etc.)
- **Upload Handling**: Multi-file upload with drag-and-drop interface
- **Access Control**: Secure file access based on purchase status

# External Dependencies

## Core Infrastructure
- **Supabase**: Backend-as-a-Service for authentication, database, and file storage
- **PostgreSQL**: Primary database (can be self-hosted or via Neon Database)
- **Neon Database**: Serverless PostgreSQL option with `@neondatabase/serverless` driver

## UI & Styling
- **Radix UI**: Comprehensive primitive component library for accessible UI elements
- **Tailwind CSS**: Utility-first CSS framework for responsive design
- **Lucide React**: Modern icon library for consistent iconography
- **CSS Variables**: Theme system supporting light/dark modes

## Development & Tooling
- **Vite**: Build tool with React plugin and runtime error modal for development
- **TypeScript**: Type safety across frontend and backend
- **Drizzle Kit**: Database migration and schema management tools
- **ESBuild**: Fast bundling for production server builds

## State Management & Data
- **TanStack Query**: Server state management with caching and synchronization
- **React Hook Form**: Form state management with minimal re-renders
- **Zod**: Runtime type validation for forms and API data
- **Date-fns**: Date manipulation and formatting utilities

## Authentication & Session
- **Supabase Auth**: User authentication and management
- **Connect-pg-simple**: PostgreSQL session store for Express sessions
- **Custom Auth Fallback**: Express-based authentication as backup system