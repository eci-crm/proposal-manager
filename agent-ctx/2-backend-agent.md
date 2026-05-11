---
Task ID: 2
Agent: Backend Agent (API Routes & Auth)
Task: Build ALL backend API routes, authentication, health check, and error handling

Work Log:
- Read worklog.md and prisma/schema.prisma to understand project structure (14 models, Neon PostgreSQL)
- Created `src/lib/auth.ts` — NextAuth.js v4 config with CredentialsProvider, bcryptjs password comparison (bcrypt first, plain text fallback), JWT/session callbacks, type declarations
- Created `src/app/api/auth/[...nextauth]/route.ts` — Standard NextAuth handler (GET + POST)
- Created `src/app/api/health/route.ts` — DB health check using $queryRaw`SELECT 1`
- Created `src/lib/activity-log.ts` — Reusable logActivity helper using crypto.randomUUID()
- Created `src/app/api/dashboard/route.ts` — Aggregated stats (counts, total value, recent proposals, status breakdown, monthly targets)
- Created `src/app/api/clients/route.ts` — GET (list with proposal count) + POST (create with validation)
- Created `src/app/api/clients/[id]/route.ts` — GET (with proposals) + PUT + DELETE (rejects if has proposals)
- Created `src/app/api/proposals/route.ts` — GET (with filters: status, clientId, search) + POST (with service/thematic area relations)
- Created `src/app/api/proposals/[id]/route.ts` — GET + PUT (updates relations) + DELETE (cascade)
- Created `src/app/api/team-members/route.ts` — GET (with proposal count) + POST (bcrypt password hashing)
- Created `src/app/api/team-members/[id]/route.ts` — GET + PUT (re-hashes password if changed) + DELETE (rejects if has proposals)
- Created `src/app/api/services/route.ts` — GET (ordered by sortOrder with proposal count) + POST (unique name check)
- Created `src/app/api/services/[id]/route.ts` — GET + PUT + DELETE (rejects if used by proposals)
- Created `src/app/api/thematic-areas/route.ts` — GET (ordered by sortOrder with proposal count) + POST (unique name check)
- Created `src/app/api/thematic-areas/[id]/route.ts` — GET + PUT + DELETE (rejects if used by proposals)
- Created `src/app/api/resources/route.ts` — GET (with folder info) + POST (with file data)
- Created `src/app/api/resources/[id]/route.ts` — GET + DELETE
- Created `src/app/api/resource-folders/route.ts` — GET (with subfolder/resource counts) + POST (with parent validation)
- Created `src/app/api/settings/route.ts` — GET (key-value map) + PUT (upsert each setting)
- Created `src/app/api/chat/route.ts` — GET (all messages) + POST (user message + z-ai-web-dev-sdk LLM response + save both)
- Created `src/app/api/activity-logs/route.ts` — GET (last 50, ordered desc)
- All 21 new backend files pass ESLint with zero errors
- Pre-existing lint errors (3) are in frontend component files, not in new backend files

Stage Summary:
- 21 new files created: 1 auth config, 1 activity log helper, 1 NextAuth route, 18 API route files
- All routes follow consistent error handling pattern with try/catch
- Response patterns: { data: ... } for success, { error: ... } with appropriate HTTP status codes
- All mutations log activity via logActivity helper
- Unique constraints enforced (client names, email, service names, thematic area names)
- Cascade-safe deletions (reject if entity has dependent relations)
- Authentication: NextAuth v4 with CredentialsProvider + bcryptjs
