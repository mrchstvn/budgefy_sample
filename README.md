# 💰 Budgefy

A personal budget tracker built with Next.js 15, Neon PostgreSQL, Drizzle ORM, and NextAuth v5.

---

## ⚡ Quick Start (5 steps)

### 1. Install dependencies
```bash
pnpm install
```

### 2. Set up environment variables
```bash
cp .env.example .env.local
# Then fill in all the values in .env.local
```
See **TUTORIAL.md → Part 3** for where to get each value.

### 3. Run database migrations
```bash
pnpm db:generate
pnpm db:migrate
```

### 4. Start the app
```bash
pnpm dev
```

### 5. Open in browser
```
http://localhost:3000
```

---

## 📁 Project Structure (short version)

```
src/
├── app/
│   ├── (auth)/          ← Login, Register pages
│   ├── (dashboard)/     ← All protected pages (sidebar layout)
│   └── api/             ← Backend API routes
├── db/
│   ├── schema.ts        ← Database table definitions
│   └── index.ts         ← Database connection
├── lib/
│   ├── auth.ts          ← NextAuth config (Google + credentials)
│   ├── validations.ts   ← Zod schemas for all forms
│   └── utils.ts         ← Helper functions
├── components/          ← Reusable UI components
├── store/               ← Zustand state management
└── middleware.ts        ← Route protection
```

---

## 🗺️ Pages

| URL                     | What it does                              |
|-------------------------|-------------------------------------------|
| `/`                     | Redirects to /dashboard or /login         |
| `/login`                | Email/password + Google login             |
| `/register`             | Sign up form                              |
| `/dashboard`            | Overview: balance, wallets, recent txns   |
| `/transactions`         | Full transaction history with filters     |
| `/budget`               | Monthly budget progress bars              |
| `/debt-tracker`         | Track debts owed to/from you              |
| `/reports`              | Bar chart + category pie chart            |
| `/settings`             | Profile settings                          |
| `/settings/wallets`     | Create and share wallets                  |
| `/settings/categories`  | Custom transaction categories             |

---

## 📡 API Routes

| Method | Endpoint                        | What it does                    |
|--------|---------------------------------|---------------------------------|
| POST   | `/api/auth/register`            | Create a new account            |
| GET    | `/api/auth/[...nextauth]`       | NextAuth (Google, sessions)     |
| GET    | `/api/transactions`             | Fetch all transactions          |
| POST   | `/api/transactions`             | Create a transaction            |
| DELETE | `/api/transactions/[id]`        | Delete a transaction            |
| GET    | `/api/wallets`                  | Fetch all wallets               |
| POST   | `/api/wallets`                  | Create a wallet                 |
| PATCH  | `/api/wallets/[id]`             | Update a wallet                 |
| DELETE | `/api/wallets/[id]`             | Delete a wallet                 |
| POST   | `/api/wallets/[id]/members`     | Invite someone to shared wallet |
| GET    | `/api/budgets`                  | Fetch budgets for a month       |
| POST   | `/api/budgets`                  | Set a budget                    |
| GET    | `/api/debts`                    | Fetch all debts                 |
| POST   | `/api/debts`                    | Add a debt                      |
| PATCH  | `/api/debts/[id]`               | Mark debt as paid               |
| DELETE | `/api/debts/[id]`               | Delete a debt                   |
| GET    | `/api/categories`               | Fetch all categories            |
| POST   | `/api/categories`               | Create a custom category        |
| PATCH  | `/api/user/profile`             | Update display name             |

---

## 🛠️ Useful Commands

```bash
pnpm dev              # Start development server
pnpm build            # Build for production
pnpm db:generate      # Generate migration files from schema changes
pnpm db:migrate       # Run pending migrations on the database
pnpm db:studio        # Open Drizzle Studio (visual database browser)
```

---

## 📖 Full Documentation

See **TUTORIAL.md** for:
- Complete setup guide from scratch
- All process flows explained step by step (register, login, add transaction, etc.)
- Key concepts explained simply (Server vs Client Components, JWT, Zustand, etc.)
- Common errors and how to fix them
- Deployment guide (Vercel)
- What to build next

---

## 🧰 Tech Stack

| Tool              | Purpose                                    |
|-------------------|--------------------------------------------|
| Next.js 15        | Full-stack React framework                 |
| TypeScript        | Type safety                                |
| Neon PostgreSQL   | Cloud database                             |
| Drizzle ORM       | Type-safe database queries                 |
| NextAuth v5       | Authentication (Google + email/password)   |
| bcryptjs          | Password hashing                           |
| Zod               | Input validation                           |
| React Hook Form   | Form management                            |
| Zustand           | Client-side state management               |
| Recharts          | Charts (bar, pie/donut)                    |
| Tailwind CSS      | Styling                                    |
| Sonner            | Toast notifications                        |
| Upstash Redis     | Rate limiting                              |
| date-fns          | Date formatting                            |
