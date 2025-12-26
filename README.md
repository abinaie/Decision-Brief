# Decision Brief - MVP

A production-lean web application that helps users structure major decisions and export polished Decision Briefs as PDFs.

## Overview

Decision Brief guides users through a structured decision-making process using a wizard interface. The app:
- Collects information about options, priorities, constraints, risks, and unknowns
- Applies a deterministic scoring algorithm (no LLM/AI)
- Generates a professional decision brief
- Allows brief editing with version history
- Exports briefs as PDF (US Letter format)

## Tech Stack

- **Framework**: Next.js 15 (App Router) with TypeScript
- **Styling**: Tailwind CSS + shadcn/ui components
- **Forms**: React Hook Form + Zod validation
- **Database**: SQLite (file-based) with Prisma ORM
- **Auth**: Dev-mode email auto-login (session cookies)
- **PDF Export**: Playwright HTML→PDF conversion
- **Testing**: Vitest (unit tests for scoring logic)

## Requirements

- **Node.js**: 18.17.0 or higher
- **npm**: 9.x or higher

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

This will install all required packages and automatically run `prisma generate` via the postinstall script.

### 2. Install Playwright Browsers (for PDF export)

```bash
npx playwright install chromium
```

This downloads the Chromium browser needed for PDF generation.

### 3. Set Up Database

The project uses SQLite with Prisma. Run migrations to create the database schema:

```bash
npm run db:migrate
```

When prompted for a migration name, you can use "init" or any descriptive name.

### 4. Seed Database with Demo Data

Populate the database with a demo user and sample decisions:

```bash
npm run db:seed
```

This creates:
- Demo user: `demo@decisionbrief.com`
- 2 realistic decision examples with full data
- Generated brief versions for testing

### 5. Run Development Server

```bash
npm run dev
```

The app will be available at [http://localhost:3000](http://localhost:3000)

## Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm test` | Run unit tests (Vitest) |
| `npm run test:watch` | Run tests in watch mode |
| `npm run db:push` | Push schema changes to database (no migrations) |
| `npm run db:migrate` | Create and apply migrations |
| `npm run db:seed` | Seed database with demo data |
| `npm run db:studio` | Open Prisma Studio (database GUI) |

## Environment Variables

The project uses `.env.local` for local development. Required variables:

```bash
# Database connection (required)
DATABASE_URL="file:./dev.db"

# Session secret for dev-mode auth (required in production)
AUTH_SECRET="dev-secret-key-for-local-development-only"
```

See `.env.example` for the full template.

## Project Structure

```
.
├── app/                      # Next.js App Router pages
│   ├── api/                  # API routes
│   │   ├── auth/             # Authentication
│   │   ├── decisions/        # Decision CRUD
│   │   └── brief-versions/   # Brief editing
│   ├── app/                  # Protected app pages
│   │   ├── page.tsx          # Dashboard
│   │   ├── new/              # Decision wizard
│   │   └── decisions/[id]/   # Decision detail
│   ├── globals.css           # Global styles
│   ├── layout.tsx            # Root layout
│   └── page.tsx              # Landing page
├── components/               # React components
│   ├── ui/                   # shadcn/ui components
│   ├── wizard/               # Wizard step components
│   ├── brief/                # Brief viewer/editor
│   └── dashboard/            # Dashboard components
├── lib/                      # Utilities and core logic
│   ├── auth/                 # Session management
│   ├── brief/                # Brief generation
│   ├── scoring/              # Scoring algorithm + tests
│   ├── validation/           # Zod schemas
│   ├── constants/            # App constants
│   ├── db.ts                 # Prisma client singleton
│   └── utils.ts              # Helper functions
├── prisma/
│   ├── schema.prisma         # Database schema
│   └── seed.ts               # Seed script
├── .env.local                # Local environment variables
├── .env.example              # Environment template
├── next.config.ts            # Next.js configuration
├── tailwind.config.ts        # Tailwind configuration
├── tsconfig.json             # TypeScript configuration
└── vitest.config.ts          # Vitest configuration
```

## Database Schema

The app uses 11 Prisma models:

1. **User** - User accounts
2. **Decision** - Decision metadata (title, type, timeline, etc.)
3. **Option** - Decision options (2-5 per decision)
4. **Constraint** - Hard constraints (up to 10)
5. **ConstraintCheck** - Per-option constraint violations (user-declared)
6. **Value** - Ranked values (narrative only, up to 5)
7. **Priority** - Weighted priorities (up to 8)
8. **PriorityRating** - Per-option priority ratings (0-3 scale)
9. **Risk** - Risks with severity (up to 15)
10. **Unknown** - Key unknowns (up to 10)
11. **BriefVersion** - Generated/edited brief versions

All relationships use cascade deletes. See `prisma/schema.prisma` for full details.

## Scoring Algorithm

The app uses a deterministic scoring algorithm (no AI/LLM):

### Base Score
```
BaseScore = Σ(priorityWeight × optionRating)
```
- Priority weights: 1-5
- Option ratings: 0-3 (0=bad, 1=ok, 2=good, 3=great)

### Risk Penalty
```
RiskPenalty = Σ(severityPoints) × reversibilityMultiplier × 2
```
- Severity points: Low=1, Medium=2, High=3
- Reversibility multiplier: High=0.75, Medium=1.0, Low=1.5

### Final Score
```
FinalScore = max(0, BaseScore - RiskPenalty)
```

### Recommendation Logic
- Exclude options violating any constraint
- Select highest FinalScore among valid options
- Flag "close calls" when top 2 scores differ by ≤5
- Add caveats for:
  - Low confidence (≤2/5)
  - High unknowns (≥3)
  - Close scores
  - High risk penalty (>30% of base score)

## Testing

Unit tests cover the scoring algorithm:

```bash
# Run tests once
npm test

# Run in watch mode
npm run test:watch
```

Tests validate:
- Base score calculation with various weights/ratings
- Risk penalty with different severities and reversibility
- Constraint exclusion logic
- Close score detection
- Edge cases (no risks, all violated options, etc.)

## MVP Constraints

**Out of Scope:**
- LLM/AI integrations
- Team/collaboration features
- Email notifications
- Analytics dashboards
- Outcome tracking
- Native mobile apps

**MVP Limits:**
- Maximum 3 decisions per user
- Dev-mode auth only (auto-login with email)
- Status: "Draft" or "Finalized" only

## PDF Export

PDFs are generated using Playwright:
- Format: US Letter (8.5" × 11")
- Target: 1 page (2 pages acceptable for readability)
- Centralized styling in `lib/pdf/styles.ts`
- No interactive elements in PDF view

## Browser Support

- Chrome, Edge, Firefox, Safari (last 2 versions)
- Modern JavaScript features supported
- Basic accessibility: form labels, ARIA attributes, keyboard navigation

## Performance Targets

- Wizard transitions: <300ms perceived (loading states OK)
- Brief generation: <1s target, <3s acceptable
- PDF export: <5s target, <10s acceptable

## Troubleshooting

### Node.js Version Issues

If you see errors about Node version:

```bash
# Check your Node version
node --version

# Should be 18.17.0 or higher
# If not, install nvm and switch to Node 18+
nvm install 18
nvm use 18
```

### Prisma Client Not Generated

If you get Prisma client errors:

```bash
npx prisma generate
```

### Database Issues

To reset the database:

```bash
# Delete the database file
rm prisma/dev.db

# Re-run migrations and seed
npm run db:migrate
npm run db:seed
```

### Playwright Browser Issues

If PDF export fails:

```bash
# Reinstall browsers
npx playwright install chromium
```

## Development Workflow

1. Make schema changes in `prisma/schema.prisma`
2. Create migration: `npm run db:migrate`
3. Update seed data if needed in `prisma/seed.ts`
4. Run tests: `npm test`
5. Start dev server: `npm run dev`

## Next Steps (Post-MVP)

The current implementation covers Phase 1 (scaffold + config) and Phase 3 (scoring logic). Remaining phases:

- **Phase 4**: Authentication & session management
- **Phase 5**: Landing page & dashboard
- **Phase 6**: Decision wizard (8-step form)
- **Phase 7**: Brief generation logic
- **Phase 8**: Brief viewer/editor with version history
- **Phase 9**: PDF export with Playwright
- **Phase 10**: Error handling & UI polish
- **Phase 11**: Final testing & documentation

## License

Private - Internal use only

## Support

For issues or questions, contact the development team.
