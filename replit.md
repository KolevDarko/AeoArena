# AEO Arena - AI Search Visibility Monitoring

## Overview

AEO Arena is a web application that monitors brand visibility across AI-powered search providers (OpenAI, Anthropic Claude, and Google Gemini). Users can submit search queries and track whether their website URLs appear in AI-generated responses, helping them understand and optimize their presence in AI search results.

The application enables users to:
- Configure and manage search queries for monitoring
- Run analyses across multiple AI providers simultaneously
- View comparative results showing URL presence/absence in AI responses
- Track historical analysis runs and trends

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript using Vite as the build tool

**UI Component System**: 
- Shadcn/ui components built on Radix UI primitives
- TailwindCSS for styling with custom design system
- "New York" style variant with neutral color scheme
- Design inspiration from Linear and Vercel Dashboard (modern SaaS aesthetic)

**State Management**:
- TanStack Query (React Query) for server state and data fetching
- Local storage for user authentication state
- No global state management library - relies on React hooks and context

**Routing**: Wouter for lightweight client-side routing

**Key Pages**:
- `/login` - Authentication (mock implementation)
- `/dashboard` - Overview statistics
- `/queries` - Query configuration and management
- `/results/:runId` - Analysis results for specific run
- `/history` - Historical analysis runs

**Design System**:
- Primary font: Inter
- Monospace font: JetBrains Mono (for URLs and code)
- Custom CSS variables for theming (light/dark mode support)
- Utility-focused layout with spacing primitives
- Elevated button and card effects using custom CSS utilities

### Backend Architecture

**Framework**: Express.js with TypeScript

**Server Structure**:
- Entry point: `server/index.ts`
- Route handlers: `server/routes.ts`
- AI provider integrations: `server/ai-providers.ts`
- Data storage abstraction: `server/storage.ts`

**Authentication**: 
- Currently uses mock authentication with user data stored in request headers
- User information passed via `x-user` header
- Production-ready authentication not yet implemented

**Data Storage**:
- Abstracted through `IStorage` interface
- In-memory storage implementation (`MemStorage`) for development
- Drizzle ORM configuration present for PostgreSQL migration
- Database schema defined but not actively used (uses memory storage)

**API Endpoints**:
- `GET /api/queries` - Fetch user's queries
- `POST /api/queries` - Save/update queries
- `POST /api/analysis/run` - Trigger analysis run
- `GET /api/analysis/results/:runId` - Fetch results
- `GET /api/analysis/history` - Fetch historical runs
- `GET /api/dashboard/stats` - Dashboard statistics

### Data Schema

**Database Tables** (defined via Drizzle ORM):

1. **users**
   - id (UUID primary key)
   - username (unique)
   - password
   - websiteUrl (URL to monitor)

2. **queries**
   - id (UUID primary key)
   - userId (foreign key)
   - queryText (search query)
   - position (ordering)
   - createdAt (timestamp)

3. **analysisRuns**
   - id (UUID primary key)
   - userId (foreign key)
   - websiteUrl (URL being monitored)
   - status (pending/completed/failed)
   - createdAt, completedAt (timestamps)

4. **analysisResults**
   - id (UUID primary key)
   - runId (foreign key to analysisRuns)
   - queryId (foreign key to queries)
   - queryText (denormalized for convenience)
   - provider (openai/anthropic/gemini)
   - response (full AI response text)
   - urlFound (boolean)
   - createdAt (timestamp)

**Design Decision**: The schema includes denormalized data (queryText in results) for performance - allows fetching results without joining queries table.

## External Dependencies

### AI Provider APIs

1. **OpenAI API**
   - Model: GPT-5 (latest as of August 2025)
   - SDK: `openai` npm package
   - Configuration: API key via `OPENAI_API_KEY` environment variable
   - Max tokens: 8192

2. **Anthropic API**
   - Model: Claude Sonnet 4 (claude-sonnet-4-20250514)
   - SDK: `@anthropic-ai/sdk`
   - Configuration: API key via `ANTHROPIC_API_KEY` environment variable
   - Max tokens: 8192

3. **Google Gemini API**
   - Model series: Gemini 2.5 (flash/pro variants)
   - SDK: `@google/genai`
   - Configuration: API key via `GEMINI_API_KEY` environment variable

**Design Decision**: Each AI provider has isolated query functions to enable parallel execution and independent error handling.

### Database

**PostgreSQL** (via Neon Database serverless):
- Driver: `@neondatabase/serverless`
- ORM: Drizzle ORM
- Configuration: `DATABASE_URL` environment variable
- Migration strategy: Drizzle Kit for schema migrations

**Current State**: Database connection configured but application currently uses in-memory storage for development. Migration to persistent storage pending.

### UI Component Libraries

- **Radix UI**: Headless component primitives for accessibility
- **Shadcn/ui**: Pre-built component library built on Radix
- **Lucide React**: Icon library
- **React Icons**: Additional icons (specifically for AI provider logos)
- **TailwindCSS**: Utility-first CSS framework
- **class-variance-authority**: Component variant management
- **cmdk**: Command palette component

### Development Tools

- **Vite**: Frontend build tool and development server
- **TypeScript**: Type safety across full stack
- **ESBuild**: Backend bundling for production
- **Drizzle Kit**: Database schema management
- **Replit plugins**: Development environment integration (cartographer, dev-banner, runtime error overlay)

### Design Considerations

**Monorepo Structure**:
- Shared types between client/server via `shared/schema.ts`
- Path aliases configured for clean imports (`@/`, `@shared/`)
- Single `package.json` for unified dependency management

**Development vs Production**:
- Development uses Vite middleware for HMR
- Production serves static files after build
- Environment-aware plugin loading

**Error Handling**:
- API requests validated and return structured errors
- Toast notifications for user feedback
- Runtime error overlay in development (Replit plugin)

**Styling Philosophy**:
- Design system prioritizes data clarity and professional aesthetics
- Utility-first approach with Tailwind
- Custom CSS variables for theme consistency
- Elevation effects for interactive elements
- Support for light/dark modes