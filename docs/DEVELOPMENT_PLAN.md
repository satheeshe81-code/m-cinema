# M CINEMA — Development Plan

**Product:** M CINEMA  
**Tagline:** MOVIES. STORIES. BEYOND.  
**Domain target:** mcinema.in  
**Repository:** satheeshe81-code/m-cinema

## Product direction

Build a premium Malayalam-cinema and entertainment publication with a responsive public website and a separate, secure editorial CMS. The M CINEMA application, database, authentication, storage and deployment must remain independent from K SPORTS and Moviegraph.

## Approved visual direction

- Burgundy / crimson: #941D3B
- Gold: #C9A45C
- Deep navy: #080F1C
- White / warm-neutral editorial canvas
- Premium, restrained cinema-editorial presentation
- Responsive desktop and mobile layouts

## Public website sections

1. Home
2. News
3. Reviews
4. Interviews
5. Features
6. OTT
7. Box Office
8. Videos
9. Gallery
10. Movie pages / movie database

## Editorial and CMS principles

- Human approval is mandatory before publication.
- AI may assist with research, drafts, summaries and metadata; it must never publish directly.
- Support Malayalam and English content.
- Article lifecycle: Draft → In Review → Approved / Scheduled → Published; rejected or returned drafts remain editable.
- Keep an audit trail for editorial actions.
- Provide SEO title, description, canonical URL and social image controls.
- Keep author, editor and administrator permissions distinct.

## Technical foundation

- Next.js App Router, React and TypeScript
- Vercel hosting and Git-based deployments
- Dedicated Neon PostgreSQL database for M CINEMA
- Prisma ORM for schema and migrations
- Vercel Blob for uploaded media
- Secure role-based authentication for the CMS
- Environment secrets stored only in Vercel / local environment files; never commit secrets

## Delivery milestones

### Milestone 1 — Foundation
- Confirm repository and deployment connection
- Establish database schema and environment contract
- Add health and readiness checks
- Verify production build

### Milestone 2 — Public website
- Finalize responsive homepage and shared navigation
- Build article, category, movie and review pages
- Add search, SEO metadata and structured data
- Add video and OTT presentation modules

### Milestone 3 — Editorial CMS
- Secure login and role permissions
- Article editor with Malayalam / English support
- Image upload, caption, credit, alignment and sizing controls
- Draft autosave, preview, approval queue and scheduling
- Audit log and publishing controls

### Milestone 4 — Cinema data products
- Movie database
- Reviews and ratings
- Box-office reporting
- OTT release calendar
- Video and gallery management

### Milestone 5 — Launch readiness
- Accessibility, responsive and performance checks
- Security and permission review
- SEO / sitemap / robots validation
- Production deployment and mcinema.in domain verification

## Current repository baseline

The existing repository contains a static homepage and brand styling. Database integration, authentication, CMS routes, API endpoints and media storage are not yet present. These will be introduced incrementally and verified before production use.
