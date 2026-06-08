# BUDGEFY — Complete Tutorial Documentation
### Written for someone who just built their first PERN project

---

## WHAT THIS DOCUMENT IS

This is your step-by-step guide to understanding, setting up, and running
Budgefy from scratch. It is written the way your senior developer friend
would explain things — no jargon without explanation, no steps without reason.

The format always follows this pattern:
**Backend (API) first → then Frontend (Page)** — so you build and understand
the full flow for each feature before moving on to the next one.

---

## PART 1 — HOW THIS APP COMPARES TO YOUR PERN PROJECT

In your burial permit system you had:
- A separate Express server (Node.js) for the backend
- A separate React app (Create React App) for the frontend
- You ran two separate terminals (npm run server, npm start)
- You fetched data using axios or fetch() from one port to another

In Budgefy (Next.js 15), it's ONE project:
- The "server" is built directly into Next.js — no Express needed
- API routes live inside the same `src/app/api/` folder as your pages
- You run one terminal: `pnpm dev`
- Your pages can fetch data directly without going through an API (Server Components)

Think of it this way: in PERN, the restaurant had the kitchen in a separate
building. In Next.js, the kitchen is inside the same restaurant.

---

## PART 2 — FOLDER STRUCTURE EXPLAINED

```
budgefy/
├── src/
│   ├── app/                     ← Everything lives here (pages + API)
│   │
│   │   ├── (auth)/              ← Route group: login and register pages
│   │   │   ├── layout.tsx       ← The centered white card wrapper
│   │   │   ├── login/
│   │   │   │   └── page.tsx     ← The actual login form
│   │   │   └── register/
│   │   │       └── page.tsx     ← The actual register form
│   │
│   │   ├── (dashboard)/         ← Route group: all protected pages
│   │   │   ├── layout.tsx       ← Sidebar + main content wrapper
│   │   │   ├── dashboard/
│   │   │   │   ├── page.tsx         ← Server Component: fetches all data
│   │   │   │   └── DashboardClient.tsx ← Client: handles button clicks
│   │   │   ├── transactions/
│   │   │   ├── budget/
│   │   │   ├── debt-tracker/
│   │   │   ├── reports/
│   │   │   └── settings/
│   │
│   │   ├── api/                 ← Your API routes (replaces Express)
│   │   │   ├── auth/
│   │   │   │   ├── [...nextauth]/route.ts   ← NextAuth handles /api/auth/*
│   │   │   │   └── register/route.ts        ← Your custom register endpoint
│   │   │   ├── transactions/
│   │   │   │   ├── route.ts     ← GET all, POST new
│   │   │   │   └── [id]/route.ts ← DELETE one specific transaction
│   │   │   ├── budgets/route.ts
│   │   │   ├── debts/
│   │   │   │   ├── route.ts
│   │   │   │   └── [id]/route.ts
│   │   │   ├── wallets/route.ts
│   │   │   ├── categories/route.ts
│   │   │   └── user/profile/route.ts
│   │
│   │   ├── layout.tsx           ← Root layout: wraps EVERYTHING
│   │   ├── page.tsx             ← Root "/" route: just redirects
│   │   └── globals.css          ← Global styles
│   │
│   ├── components/
│   │   ├── layout/
│   │   │   └── Sidebar.tsx      ← Left navigation bar
│   │   └── dashboard/
│   │       ├── StatCard.tsx     ← Reusable number display card
│   │       └── AddTransactionModal.tsx ← The popup form
│   │
│   ├── db/
│   │   ├── index.ts             ← Database connection
│   │   ├── schema.ts            ← All table definitions (the blueprint)
│   │   └── seed-categories.ts   ← Default categories data
│   │
│   ├── lib/
│   │   ├── auth.ts              ← NextAuth configuration
│   │   ├── validations.ts       ← All Zod schemas
│   │   ├── rate-limit.ts        ← Upstash rate limiter setup
│   │   └── utils.ts             ← Helper functions
│   │
│   ├── store/
│   │   └── ui-store.ts          ← Zustand: balance visibility, modals
│   │
│   ├── types/
│   │   └── next-auth.d.ts       ← TypeScript type extensions
│   │
│   └── middleware.ts            ← Route protection (the security guard)
│
├── .env.example                 ← Template for environment variables
├── .env.local                   ← YOUR actual secrets (never commit this!)
├── drizzle.config.ts            ← Drizzle ORM configuration
├── next.config.js               ← Next.js configuration
├── tailwind.config.js           ← Tailwind CSS configuration
└── package.json                 ← Dependencies list
```

---

## PART 3 — SETUP FROM SCRATCH (DO THIS FIRST)

### Step 1 — Install Node.js and pnpm

First, make sure you have Node.js installed (version 18 or higher).
Check: `node --version`

Then install pnpm globally:
```bash
npm install -g pnpm
```

### Step 2 — Create the Next.js Project

```bash
pnpm create next-app@latest budgefy
```

Answer the questions EXACTLY like this:
- TypeScript? → Yes
- ESLint? → Yes
- Tailwind CSS? → Yes
- `src/` directory? → Yes
- App Router? → Yes
- Customize import alias? → Yes → keep @/*

Then go into the project:
```bash
cd budgefy
```

### Step 3 — Install All Dependencies

Copy your project files into the folder, then run:
```bash
pnpm install
```
This reads package.json and downloads everything automatically.

### Step 4 — Set Up Neon Database

1. Go to neon.tech and create a free account
2. Create a new project called "budgefy"
3. Copy the connection string (looks like: postgresql://user:pass@host/db?sslmode=require)
4. You'll need this in the next step

### Step 5 — Set Up Google OAuth (for Google login)

1. Go to console.cloud.google.com
2. Create a new project
3. Go to "APIs & Services" → "Credentials"
4. Click "Create Credentials" → "OAuth client ID"
5. Application type: "Web application"
6. Add Authorized redirect URIs:
   - http://localhost:3000/api/auth/callback/google (for development)
   - https://yourdomain.com/api/auth/callback/google (for production later)
7. Copy the Client ID and Client Secret

### Step 6 — Set Up Upstash Redis (for rate limiting)

1. Go to console.upstash.com and create a free account
2. Create a new Redis database
3. Copy the REST URL and REST Token

### Step 7 — Create Your .env.local File

Create a file called `.env.local` in the root of your project.
Copy everything from `.env.example` and fill in your values:

```
DATABASE_URL="postgresql://your-neon-connection-string"
AUTH_SECRET="run: openssl rand -base64 32 in terminal to generate this"
AUTH_URL="http://localhost:3000"
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
UPSTASH_REDIS_REST_URL="https://your-upstash-url"
UPSTASH_REDIS_REST_TOKEN="your-upstash-token"
```

IMPORTANT: .env.local is already in .gitignore by default.
NEVER commit this file to GitHub.

### Step 8 — Run Database Migrations

This creates all the tables in your Neon database based on the schema.ts file:

```bash
pnpm db:generate
pnpm db:migrate
```

If you want to visually see your database:
```bash
pnpm db:studio
```
This opens a web UI to browse your tables at localhost:4983.

### Step 9 — Start the App

```bash
pnpm dev
```

Open http://localhost:3000 — you should be redirected to /login.

---

## PART 4 — COMPLETE PROCESS FLOWS

### FLOW 1: REGISTER (Sign Up)

BACKEND: src/app/api/auth/register/route.ts
FRONTEND: src/app/(auth)/register/page.tsx

Step 1 (Frontend): User visits /register
→ Next.js renders the RegisterPage component
→ React Hook Form initializes with our Zod schema (registerSchema)
→ The form renders with 4 fields: name, email, password, confirmPassword

Step 2 (Frontend): User fills in the form and clicks "Create account"
→ handleSubmit() fires (this is a React Hook Form function)
→ BEFORE calling our onSubmit function, React Hook Form runs Zod validation
→ If email doesn't look right → shows error under the email field
→ If passwords don't match → shows error under confirmPassword
→ If all good → calls our onSubmit(data) function

Step 3 (Frontend → Backend): onSubmit sends data to the server
→ fetch("/api/auth/register", { method: "POST", body: JSON.stringify(data) })
→ This is like calling a waiter: "Hey, register this person please"
→ The request travels to the server (Neon DB lives in the cloud)

Step 4 (Backend): Rate limiter checks
→ Reads the user's IP address from the request headers
→ Asks Upstash Redis: "Has this IP made too many requests recently?"
→ If yes → return HTTP 429 (Too Many Requests) immediately
→ If no → continue to next step

Step 5 (Backend): Zod validates again on the server
→ Even though the frontend validated, we validate AGAIN on the server
→ Why? Because a hacker could bypass the frontend entirely and send
   raw requests to your API. Server validation is your real protection.
→ If invalid → return HTTP 400 (Bad Request)

Step 6 (Backend): Check if email already exists
→ db.query.users.findFirst({ where: eq(users.email, email) })
→ If found → return HTTP 409 (Conflict) with "Email already exists"

Step 7 (Backend): Hash the password
→ bcrypt.hash(password, 12)
→ Turns "mypassword123" into "$2b$12$LQv3c1yqBWVH..."
→ The 12 means it runs the scrambling algorithm 2^12 = 4096 times
→ Even Anthropic engineers seeing your database can't reverse this

Step 8 (Backend): Save user to database
→ db.insert(users).values({ name, email, password: hashedPassword })
→ Gets back the new user's ID

Step 9 (Backend): Seed default categories for the new user
→ Inserts 15 default categories (Food, Transport, etc.) all linked to this userId
→ This way the user has something to select immediately

Step 10 (Backend): Create a default wallet
→ Inserts one "Main Wallet" with PHP currency for the new user

Step 11 (Backend → Frontend): Return success
→ return NextResponse.json({ message: "Account created!" }, { status: 201 })
→ 201 means "Successfully Created"

Step 12 (Frontend): Handle the response
→ If response.ok is false → toast.error(result.error)
→ If response.ok is true → toast.success("Account created! Please log in.")
→ router.push("/login") → redirect to login page


### FLOW 2: LOGIN (Email/Password)

BACKEND: src/lib/auth.ts (the Credentials provider's authorize function)
FRONTEND: src/app/(auth)/login/page.tsx

Step 1 (Frontend): User visits /login
→ Middleware already checked: if logged in, redirects to /dashboard
→ If not logged in, the login page renders

Step 2 (Frontend): User fills email and password, clicks "Sign in"
→ React Hook Form validates: is this a valid email? Is password non-empty?
→ If valid → calls onSubmit(data)

Step 3 (Frontend → NextAuth): signIn("credentials", { email, password })
→ This is a NextAuth built-in function
→ redirect: false means "don't redirect automatically — let me handle it"
→ NextAuth sends the credentials to the authorize() function in auth.ts

Step 4 (Backend): authorize() runs in src/lib/auth.ts
→ Zod validates the credentials format
→ Looks up user by email in the database
→ If no user found → return null (tells NextAuth the login failed)
→ If user logged in via Google (no password) → return null
→ bcrypt.compare(plainPassword, hashedPassword) → true or false
→ If false → return null
→ If true → return the user object (login successful!)

Step 5 (Backend): NextAuth creates a session
→ Takes the user object returned by authorize()
→ The jwt callback adds user.id to the token
→ Encrypted cookie is set on the browser
→ The session is now stored in your Neon database (sessions table)

Step 6 (Frontend): Handle the result
→ result.error exists → toast.error("Invalid email or password")
→ result.error is null → toast.success("Welcome back!")
→ router.push("/dashboard")

Step 7 (Frontend): Every page load from now on
→ Middleware calls auth() to check the cookie
→ If cookie is valid → let through to dashboard pages
→ If cookie is missing/expired → redirect to /login


### FLOW 3: GOOGLE LOGIN

Step 1 (Frontend): User clicks "Continue with Google"
→ signIn("google", { callbackUrl: "/dashboard" }) is called

Step 2 (Frontend → Google): NextAuth redirects the browser to Google
→ Google shows their "Choose account" popup
→ User picks their account

Step 3 (Google → Backend): Google redirects back to your app
→ The URL is: /api/auth/callback/google?code=xyz...
→ NextAuth catches this at [...nextauth]/route.ts

Step 4 (Backend): NextAuth exchanges the code for user info
→ Gets name, email, profile picture from Google
→ Checks if a user with this email already exists in the database
→ If yes → links this Google account to the existing user
→ If no → creates a new user automatically
→ Note: No password is set for Google users (password column = null)
→ Default categories and wallet are NOT auto-created for Google users
   (you'd need to add that logic to the signIn callback — left as your exercise!)

Step 5 (Backend): Session is created
→ Same as email login from Step 5 above


### FLOW 4: ADD TRANSACTION

BACKEND: src/app/api/transactions/route.ts
FRONTEND: src/components/dashboard/AddTransactionModal.tsx

Step 1 (Frontend): User clicks "Add Transaction"
→ The DashboardClient component's onClick fires
→ openModal("addTransaction") is called in the Zustand store
→ The AddTransactionModal component was already rendered (but hidden)
→ Now activeModal === "addTransaction" → modal becomes visible

Step 2 (Frontend): Modal loads data
→ useEffect runs because isOpen changed to true
→ Two fetch calls happen at the same time (Promise.all):
  - GET /api/wallets → loads the user's wallets into a dropdown
  - GET /api/categories → loads categories into a dropdown

Step 3 (Frontend): User fills in the form
→ Selects type: income or expense (toggles the tab color)
→ Selects wallet (required)
→ Selects category (optional)
→ Types amount
→ Picks date (defaults to today)
→ Optionally writes a description

Step 4 (Frontend): User clicks "Save"
→ handleSubmit runs Zod validation (transactionSchema)
→ If amount isn't a positive number → shows error
→ If wallet isn't selected → shows error

Step 5 (Frontend → Backend): POST /api/transactions
→ Sends: walletId, categoryId, type, amount, description, date

Step 6 (Backend): Server validates and saves
→ Checks session (is user logged in?)
→ Zod validates the data
→ Checks that walletId belongs to this user (security!)
→ Inserts the transaction into the transactions table
→ Updates the wallet balance:
  - income: balance = balance + amount
  - expense: balance = balance - amount
→ Returns the new transaction

Step 7 (Frontend): Success
→ toast.success("Transaction saved!")
→ reset() clears the form fields
→ closeModal() hides the modal
→ router.refresh() re-fetches server data so the dashboard updates


### FLOW 5: MARK DEBT AS PAID

Step 1: User clicks the green checkmark ✓ on a debt card
→ handleMarkPaid(debt.id) runs in DebtClient.tsx

Step 2: PATCH /api/debts/[id] is called
→ Body: { status: "paid" }

Step 3: Server updates the debt
→ Sets status = "paid"
→ Sets paidAt = current timestamp

Step 4: Router refreshes
→ The debt disappears from "active" tab
→ Appears in "paid" tab


### FLOW 6: ROUTE PROTECTION (Middleware)

This runs EVERY time someone loads any page.

Step 1: Browser requests any URL (e.g., /dashboard)
→ Next.js runs middleware.ts FIRST, before loading the page

Step 2: Middleware checks the session cookie
→ auth() reads the encrypted cookie from the browser
→ If valid cookie exists → isLoggedIn = true
→ If no cookie or expired → isLoggedIn = false

Step 3: Decision logic
→ Is it a dashboard page AND not logged in?
  → Redirect to /login immediately
→ Is it /login or /register AND already logged in?
  → Redirect to /dashboard (no need to log in again)
→ Everything else → let through normally

Step 4: Page loads
→ If we reached here, the user has permission to see this page

---

## PART 5 — KEY CONCEPTS EXPLAINED SIMPLY

### Server Components vs Client Components

Every file in Next.js app/ is a Server Component by default.

Server Component:
- Runs on the server (Neon DB, no browser)
- Can directly query the database
- Cannot use useState, useEffect, onClick, etc.
- Add "use server" at top (or nothing — it's the default)
- BEST FOR: pages that show data (dashboard, transactions list)

Client Component:
- Runs in the browser
- Can use useState, useEffect, event handlers
- Cannot directly query the database (use fetch to call an API instead)
- Add "use client" at the very top of the file
- BEST FOR: forms, buttons, modals, interactive elements

In this app, almost every page has TWO files:
- page.tsx (Server Component) — fetches data from database
- SomethingClient.tsx (Client Component) — handles clicks and forms

### Why Drizzle Instead of Raw SQL?

In your PERN project you wrote:
```javascript
const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
```

With Drizzle you write:
```typescript
const result = await db.query.users.findFirst({
  where: eq(users.email, email)
});
```

Both do the exact same thing. Drizzle's version is:
- TypeScript-aware (autocomplete works)
- Catches typos at compile time
- Easier to read
- Protects against SQL injection automatically

### What is a JWT Token?

JWT stands for JSON Web Token. It's how NextAuth remembers who you are.

When you log in:
1. Server creates a token like: { userId: "abc123", name: "En", exp: tomorrow }
2. Encrypts it with your AUTH_SECRET (so no one can tamper with it)
3. Stores it in a cookie on your browser

Every time you visit a page:
1. Browser automatically sends the cookie with every request
2. Server decrypts it, reads your userId
3. Knows who you are without checking the database every time

Think of it like a sealed envelope with your name on it.
You carry the envelope. Security just checks the seal.

### What is Zustand?

Zustand is a simple "shared memory" for React components.

Problem without Zustand:
- Dashboard page has a button: "Add Transaction"
- The modal lives in a different component
- Passing data between them requires "lifting state" through many parents

With Zustand:
- A global store holds: `activeModal: null`
- Button click: `openModal("addTransaction")` → store changes
- Modal reads the store: `activeModal === "addTransaction"` → opens

It's like a shared whiteboard everyone can read and write to.

---

## PART 6 — COMMON ERRORS AND FIXES

### Error: "Cannot find module '@/db'"
Fix: Make sure your tsconfig.json has `"paths": { "@/*": ["./src/*"] }`

### Error: "Environment variable DATABASE_URL is not set"
Fix: Make sure .env.local exists and has the correct DATABASE_URL

### Error: "Hydration mismatch"
Fix: This happens when server and browser render different things.
Usually caused by using Date() in a Server Component.
Wrap it in a Client Component or format the date server-side.

### Error: "NEXT_PUBLIC_ not needed"
Fix: In Next.js, secrets in .env.local are SERVER-ONLY by default.
Only use NEXT_PUBLIC_ prefix for values safe to expose to the browser
(like a Google Maps public key). Never NEXT_PUBLIC_ for passwords or secrets.

### Error: Login redirects to /login?error=CredentialsSignin
Fix: Check that AUTH_SECRET is set in .env.local

### Error: Google OAuth "redirect_uri_mismatch"
Fix: In Google Cloud Console, make sure you added:
http://localhost:3000/api/auth/callback/google
to the Authorized redirect URIs.

---

## PART 7 — DEPLOYMENT TO VERCEL

When you're ready to show this to your GF or deploy it publicly:

Step 1: Push your code to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/yourusername/budgefy.git
git push -u origin main
```
(Make sure .gitignore includes .env.local — it does by default in Next.js)

Step 2: Go to vercel.com and import your GitHub repo

Step 3: In the Vercel dashboard, add all your environment variables
(same ones from .env.local)

Step 4: For AUTH_URL, change it to your actual Vercel URL:
`AUTH_URL="https://budgefy.vercel.app"`

Step 5: In Google Cloud Console, add your Vercel URL to redirect URIs:
`https://budgefy.vercel.app/api/auth/callback/google`

Step 6: Click Deploy — Vercel handles everything else!

---

## PART 8 — WHAT TO BUILD NEXT (IMPROVEMENTS)

After the base is working, here are things to add:

1. Seed categories for Google sign-in users
   → Add a signIn callback in auth.ts that creates default categories and wallet

2. Wallet sharing — invite GF by email
   → Add an API route to add a user as a walletMember by email

3. Transaction editing (currently only add/delete, not edit)
   → Add a PATCH route to /api/transactions/[id]
   → Add an edit button and form to TransactionsClient

4. Budget with real spent amounts per category
   → The budget page currently shows placeholder 30% bars
   → Connect the actual spending calculation

5. Export to CSV
   → Add a button that fetches all transactions and downloads as .csv

6. Push notifications for over-budget alerts
   → Advanced: use Vercel Cron Jobs + browser push notifications

---

*End of documentation. You got this, En! — from your 20-year veteran AI teammate* 🤝
