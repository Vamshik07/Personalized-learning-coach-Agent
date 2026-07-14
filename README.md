# Personalized Learning Coach Agent

Your AI-powered personal study mentor.

## Overview

A modern, adaptive learning platform inspired by Duolingo-style personalized learning. This web application helps students track progress, detect weak concepts, generate personalized study plans, and leverage AI to accelerate their learning.

## Features

### Core Features

- **Authentication**: Clerk-based authentication with Google OAuth
- **Dashboard**: Comprehensive learning overview with stats and insights
- **Subject Management**: Create and organize study subjects
- **Topic Management**: Manage topics with confidence and mastery tracking
- **Lesson Management**: Track lessons with notes and external resources
- **Study Sessions**: Track focus and productivity during study sessions
- **Quiz System**: AI-generated MCQs with adaptive difficulty
- **Smart Revision**: Spaced repetition with priority-based scheduling
- **Flashcards**: AI-generated and manual flashcards with review tracking
- **AI Tutor**: Chat-style AI tutoring for concept explanation
- **Analytics**: Comprehensive learning analytics and visualizations
- **Learning Planner**: Adaptive study plans based on performance

### AI Capabilities

- Concept explanation and examples
- Automatic quiz generation
- Flashcard generation
- Weakness detection
- Study plan recommendations
- Progress analysis
- Motivation prompts

## Tech Stack

### Frontend

- **Next.js 15** - App Router, Server Components
- **React 19** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **shadcn/ui** - Component library
- **Framer Motion** - Animations
- **Recharts** - Data visualization
- **React Hook Form** - Form management
- **Zod** - Schema validation
- **Zustand** - State management
- **Lucide React** - Icons

### Backend

- **Next.js Route Handlers** - API endpoints
- **Prisma ORM** - Database abstraction
- **PostgreSQL** - Database

### AI & LLM

- **OpenAI API** - Chat and completion endpoints
- **OpenAI Embeddings** - Vector embeddings
- **RAG Architecture** - Retrieval-augmented generation support

### Authentication

- **Clerk** - Modern authentication platform
- **Google OAuth** - Social login

### Testing

- **Vitest** - Unit test framework
- **React Testing Library** - Component testing
- **Playwright** - E2E testing

### Deployment

- **Vercel** - Production deployment

## Architecture

```
┌─────────────────────────────────────────┐
│     Frontend (React + Next.js)          │
│  ┌─────────────────────────────────┐   │
│  │  Pages & Components (TSX)       │   │
│  │  - Dashboard                    │   │
│  │  - Subjects/Topics/Lessons      │   │
│  │  - Quiz & Revision              │   │
│  │  - Analytics & Tutor            │   │
│  └─────────────────────────────────┘   │
└──────────────┬──────────────────────────┘
               │ HTTP/API
┌──────────────▼──────────────────────────┐
│    Backend (Next.js Route Handlers)     │
│  ┌─────────────────────────────────┐   │
│  │  REST API Routes                │   │
│  │  - CRUD endpoints               │   │
│  │  - AI endpoints                 │   │
│  │  - Analytics endpoints          │   │
│  └─────────────────────────────────┘   │
│  ┌─────────────────────────────────┐   │
│  │  Business Logic & Services      │   │
│  │  - Study Planner                │   │
│  │  - Revision Engine              │   │
│  │  - AI Agents                    │   │
│  │  - Analytics Engine             │   │
│  └─────────────────────────────────┘   │
└──────────────┬──────────────────────────┘
               │ SQL
┌──────────────▼──────────────────────────┐
│  Database (PostgreSQL + Prisma)         │
│  ┌─────────────────────────────────┐   │
│  │  - Users                        │   │
│  │  - Subjects & Topics            │   │
│  │  - Lessons & Progress           │   │
│  │  - Quizzes & Flashcards         │   │
│  │  - Study Sessions               │   │
│  │  - Analytics Data               │   │
│  └─────────────────────────────────┘   │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│  External Services                      │
│  ┌─────────────────────────────────┐   │
│  │  - OpenAI API (Chat/Embeddings) │   │
│  │  - Clerk (Authentication)       │   │
│  │  - Resend (Email)               │   │
│  │  - Cloudinary (CDN)             │   │
│  └─────────────────────────────────┘   │
└─────────────────────────────────────────┘
```

## Folder Structure

```
personalized-learning-coach/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # Authentication routes
│   ├── dashboard/                # Main dashboard
│   ├── subjects/                 # Subject management
│   ├── topics/                   # Topic management
│   ├── lessons/                  # Lesson management
│   ├── study/                    # Study sessions
│   ├── quiz/                     # Quiz module
│   ├── revision/                 # Revision system
│   ├── analytics/                # Analytics views
│   ├── tutor/                    # AI tutor interface
│   ├── profile/                  # User profile
│   ├── settings/                 # User settings
│   ├── api/                      # REST API routes
│   └── layout.tsx                # Root layout
├── components/                   # React components
│   ├── ui/                       # Shared UI primitives
│   ├── dashboard/                # Dashboard components
│   ├── charts/                   # Chart components
│   ├── quiz/                     # Quiz components
│   ├── revision/                 # Revision components
│   ├── planner/                  # Planner components
│   ├── tutor/                    # Tutor components
│   ├── analytics/                # Analytics components
│   └── common/                   # Common components
├── ai/                           # AI service layer
│   ├── prompts/                  # Prompt templates
│   ├── agents/                   # AI agent services
│   ├── embeddings/               # Embedding service
│   └── rag/                      # RAG utilities
├── services/                     # Business logic
├── hooks/                        # Custom React hooks
├── lib/                          # Utility libraries
├── store/                        # Zustand stores
├── utils/                        # Helper functions
├── middleware/                   # Next.js middleware
├── constants/                    # Application constants
├── types/                        # TypeScript types
├── prisma/                       # Database schema
├── public/                       # Static assets
├── styles/                       # Global styles
├── tests/                        # Test files
├── scripts/                      # Build scripts
├── docs/                         # Documentation
└── package.json                  # Dependencies
```

## Database Schema Overview

### Core Models

- **User** - Clerk-synced user with roles
- **Subject** - Course subjects
- **Topic** - Topics within subjects
- **Lesson** - Lessons within topics
- **Progress** - User progress tracking
- **StudySession** - Session tracking
- **Quiz** - AI-generated quizzes
- **Question** - Quiz questions
- **QuizAttempt** - Quiz performance
- **Revision** - Spaced repetition tracking
- **LearningPlan** - Adaptive study plans
- **Flashcard** - Study flashcards
- **ChatHistory** - AI tutor conversations
- **AIRecommendation** - AI suggestions
- **Notification** - User notifications
- **Settings** - User preferences

## Installation

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- OpenAI API key
- Clerk account

### Setup Steps

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/personalized-learning-coach.git
   cd personalized-learning-coach
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your credentials
   ```

4. **Set up the database**
   ```bash
   npm run db:push
   npm run db:seed
   ```

5. **Generate Prisma client**
   ```bash
   npm run prisma:generate
   ```

6. **Start development server**
   ```bash
   npm run dev
   ```

Visit `http://localhost:3000` in your browser.

## Environment Variables

See `.env.example` for all required variables.

- `DATABASE_URL` - Local SQLite connection string for development, or PostgreSQL connection string for production
- `OPENAI_API_KEY` - OpenAI API key
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` - Clerk public key
- `CLERK_SECRET_KEY` - Clerk secret key
- `CLERK_WEBHOOK_SECRET` - Clerk webhook secret
- `NEXT_PUBLIC_APP_URL` - Application URL

For local setup, use:

```env
DATABASE_URL="file:./dev.db"
```

Optional:
- `RESEND_API_KEY` - Email service
- `CLOUDINARY_*` - Image CDN
- `FIREBASE_*` - Push notifications

## Development

### Running Tests

```bash
# Unit tests
npm test

# With coverage
npm test:coverage

# UI mode
npm test:ui

# E2E tests
npx playwright test
```

### Code Quality

```bash
# Lint
npm run lint

# Format code
npm run format

# Type check
npm run type-check
```

### Database Management

```bash
# Create migration
npm run prisma:migrate

# Open Prisma Studio
npm run prisma:studio

# Push schema to database
npm run db:push
```

## API Documentation

### Authentication Endpoints

- `POST /api/auth/sync` - Sync Clerk user to database
- `GET /api/profile` - Get user profile
- `PATCH /api/profile` - Update user profile

### Subject Endpoints

- `GET /api/subjects` - List subjects
- `POST /api/subjects` - Create subject
- `GET /api/subjects/[id]` - Get subject
- `PATCH /api/subjects/[id]` - Update subject
- `DELETE /api/subjects/[id]` - Delete subject

### Quiz Endpoints

- `GET /api/quiz` - List quizzes
- `POST /api/quiz` - Create quiz
- `POST /api/quiz/submit` - Submit quiz answers

### AI Endpoints

- `POST /api/ai/chat` - AI tutor chat
- `POST /api/ai/quiz` - Generate quiz
- `POST /api/ai/flashcards` - Generate flashcards
- `POST /api/ai/study-plan` - Generate study plan
- `POST /api/ai/weakness-analysis` - Analyze weak topics

See `docs/API.md` for detailed documentation.

## AI Architecture

The application uses a multi-agent AI architecture:

- **Quiz Agent** - Generates questions with adaptive difficulty
- **Tutor Agent** - Explains concepts and answers questions
- **Planner Agent** - Creates personalized study schedules
- **Revision Agent** - Schedules reviews with spaced repetition
- **Analytics Agent** - Analyzes performance data
- **Recommendation Agent** - Suggests next steps
- **Flashcard Agent** - Generates study cards
- **Motivation Agent** - Provides encouragement

Each agent uses:
- Structured prompts with clear roles
- Input/output schema validation
- Fallback responses on failure
- Rate-limiting awareness
- No secret exposure

## Deployment

### Deploy to Vercel

1. **Push to GitHub**
   ```bash
   git push origin main
   ```

2. **Connect to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Import your repository
   - Add environment variables
   - Deploy

3. **Database Setup**
   - Use Neon or AWS RDS for PostgreSQL
   - Set `DATABASE_URL` in Vercel environment

4. **Post-deployment**
   ```bash
   # Run migrations on Vercel
   vercel env pull
   npm run db:push
   ```

## Future Improvements

- [ ] Mobile app (React Native)
- [ ] Advanced RAG with custom knowledge base
- [ ] Collaborative learning features
- [ ] Video explanation generation
- [ ] Integration with LMS platforms
- [ ] Advanced gamification
- [ ] Progress export (PDF/email)
- [ ] Teacher dashboard
- [ ] Student groups and communities
- [ ] Voice-based learning

## Quick Status

- Dev tooling: configured (Vitest, ESLint, TypeScript). Minimal test added and passing.
- Changes made: pinned `@radix-ui/react-slot`, added `@vitejs/plugin-react`, and updated `vitest.config.ts` to support the ESM plugin.
- Remaining: run full `npx tsc --noEmit`, address TypeScript errors, fix ESLint issues, implement remaining features, and perform manual QA.

If you want a fast delivery, I can focus on fixing the TypeScript errors and critical ESLint errors next.
- [ ] Offline mode support
- [ ] Advanced spaced repetition algorithms

## License

MIT License - see [LICENSE](LICENSE) file for details.

## Contributing

We welcome contributions! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## Support

- 📧 Email: support@learningcoach.com
- 💬 Discord: [Join Community](https://discord.gg/learningcoach)
- 📚 Docs: [Full Documentation](https://docs.learningcoach.com)

## Roadmap

See [ROADMAP.md](docs/ROADMAP.md) for planned features and improvements.

---

Built with ❤️ for students .
