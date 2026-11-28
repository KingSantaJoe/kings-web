# King's Web 👑

> A production-grade multi-tenant Website-as-a-Service (WaaS) platform.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v3 |
| Auth | Clerk v6 (Edge-compatible) |
| ORM | Prisma v5 |
| Database | PostgreSQL via Neon |
| Icons | Lucide React |

---

## Project Structure

```
kings-web/
├── prisma/
│   └── schema.prisma          # DB schema (Tenant, Product, Notice, Order)
├── src/
│   ├── app/
│   │   ├── layout.tsx         # Root layout + ClerkProvider
│   │   ├── page.tsx           # Marketing homepage
│   │   ├── globals.css        # Tailwind directives + CSS vars
│   │   ├── sign-in/[[...sign-in]]/page.tsx
│   │   ├── sign-up/[[...sign-up]]/page.tsx
│   │   ├── [domain]/
│   │   │   ├── layout.tsx     # Tenant theme injection
│   │   │   └── page.tsx       # Dynamic storefront (service/catalogue/institution/food)
│   │   └── dashboard/
│   │       ├── layout.tsx     # Sidebar workspace frame
│   │       ├── page.tsx       # CEO analytics panel
│   │       └── catalogue/
│   │           └── page.tsx   # Product management table
│   ├── lib/
│   │   └── prisma.ts          # Singleton PrismaClient
│   └── middleware.ts          # Edge: subdomain routing + Clerk auth guard
├── .env.example
├── next.config.ts
├── tailwind.config.js
├── tsconfig.json
└── package.json
```

---

## Getting Started

### 1. Install Node.js

Download from [nodejs.org](https://nodejs.org) (v20 LTS recommended).

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

```bash
cp .env.example .env.local
```

Fill in your:
- **Neon** `DATABASE_URL` and `DIRECT_URL` (from [neon.tech](https://neon.tech))
- **Clerk** keys (from [clerk.com](https://clerk.com) dashboard)

### 4. Push database schema

```bash
npm run db:push
# or for production migrations:
npm run db:migrate
```

### 5. Run the dev server

```bash
npm run dev
```

Visit `http://localhost:3000` for the marketing site.

For tenant storefront testing, add a custom host entry or use:
`http://your-tenant.localhost:3000`

---

## Multi-tenant Routing

The `src/middleware.ts` edge function intercepts every request:

```
tenant.kings-web.com  →  internally rewritten to  /tenant/...
acme.localhost:3000   →  internally rewritten to  /acme/...
custom-domain.com     →  internally rewritten to  /custom-domain.com/...
```

The `[domain]` Next.js segment catches all rewritten paths and serves the matching tenant's storefront.

---

## Storefront Layouts

| `businessType` | Layout |
|---|---|
| `service` | Service cards, booking CTA |
| `catalogue` | Product grid with images |
| `institution` | Notice board |
| `food` | Menu cards with WhatsApp order button |

---

## Plans

| Plan | Description |
|---|---|
| `hustle` | Starter tier |
| `premium` | Full-featured tier |
# kings-web
