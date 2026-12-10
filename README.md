# Supervisor inventory corrections

See [SUPERVISOR_CORRECTIONS.md](SUPERVISOR_CORRECTIONS.md) for the revised transaction design, deployment guidance and testing status. The baseline notes below may describe the original implementation.

# BizStock

Multi-tenant inventory management for small businesses — products, stock levels, purchases, sales, and reports in one mobile-friendly dashboard. One deployment serves many independent client businesses, each fully isolated and each with its own branding (logo + brand color).

Built with Next.js 16 (App Router), TypeScript, Tailwind CSS v4, and Firebase (Firestore + Auth), on the Firebase Spark (free) plan.

There is no public signup — new businesses are provisioned by you (the platform operator) via a CLI script. See [ADMIN.md](./ADMIN.md).

---

## 1. Prerequisites

- Node.js 20+
- A Firebase project (free Spark plan is enough)
- A Cloudinary account (free tier) — only needed if you want product/logo photo uploads

---

## 2. Firebase project setup

1. Go to the [Firebase Console](https://console.firebase.google.com/) → **Add project**.
2. Once created, go to **Build → Authentication → Get started → Sign-in method** → enable **Email/Password**.
3. Go to **Build → Firestore Database → Create database** → start in **production mode** (the security rules in `firestore.rules` will lock it down properly — see step 5).
4. Go to **Project settings → General → Your apps → Add app → Web** to get your client config (the `NEXT_PUBLIC_FIREBASE_*` values).
5. Go to **Project settings → Service accounts → Generate new private key** to get your Admin SDK credentials (the `FIREBASE_ADMIN_*` values). This downloads a JSON file — copy `project_id`, `client_email`, and `private_key` from it into `.env.local`. These same credentials power both the running app AND the `create-business` provisioning script (§6).

### Deploying Firestore rules (manual step — cannot be automated)

Firestore rules **must be published manually** through the Firebase Console:

1. Firebase Console → your project → **Build → Firestore Database → Rules** tab.
2. Delete everything in the editor and paste the entire contents of `firestore.rules` from this repo.
3. Click **Publish**.

These rules enforce multi-tenant isolation — every read/write is checked against the caller's own `businessId`. See [DATABASE.md](./DATABASE.md) for exactly what each rule does.

If your Firebase project also has **Realtime Database** enabled (it's a separate product from Firestore, sometimes auto-provisioned), lock it down too — BizStock itself doesn't use Realtime Database at all, but an open-by-default RTDB on the same project is a real exposure:

1. Firebase Console → **Build → Realtime Database → Rules** tab.
2. Paste the contents of `database.rules.json` (deny-all).
3. Click **Publish**.

---

## 3. Environment variables

```bash
cp .env.local.example .env.local
```

Fill in every value in `.env.local` — see the inline comments in `.env.local.example` for exactly where each one comes from. Never commit `.env.local`.

---

## 4. Install and run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## 5. Configure your contact info

`lib/config.ts` holds the WhatsApp number shown on the landing page and login page for people wanting a business set up — update `PLATFORM_CONTACT.whatsappNumber` to your own number before deploying.

---

## 6. Provisioning your first business

There's no signup page — you create businesses yourself:

```bash
npm run create-business
```

This runs `scripts/create-business.mjs`, an interactive CLI that creates the business, its owner's Firebase Auth account, and prints login credentials to hand off. **Full details, including what to do for every subsequent client, are in [ADMIN.md](./ADMIN.md).**

Once an owner logs in, they're fully self-service from there: adding products, staff, and their own branding, without any further admin involvement.

---

## 7. Cloudinary setup (optional — product photos + business logos)

1. [Cloudinary dashboard](https://cloudinary.com/console) → **Settings → Upload → Add upload preset**.
2. Set **Signing Mode** to **Unsigned** (required — uploads happen directly from the browser, no server-side signing).
3. Copy your **Cloud name** and the **preset name** into `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` / `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` in `.env.local`.

If you skip this, everything still works — the upload fields (product photo, business logo) will just show an error toast if used, and both are fully optional.

---

## 8. Deploying to Vercel

1. Push this repo to GitHub.
2. [Vercel](https://vercel.com/new) → Import the repo.
3. Add every variable from `.env.local` to the Vercel project's **Environment Variables** settings (Production + Preview).
4. Deploy. Vercel auto-detects Next.js — no build config needed.
5. Add your Vercel domain to Firebase Console → **Authentication → Settings → Authorized domains**, or email/password login will be blocked on that domain.
6. Run `npm run create-business` locally (or anywhere with your `.env.local`) whenever you onboard a new client — it talks directly to Firebase, so it doesn't need to run "on" any particular deployment.

---

## 9. Project docs

- **[ADMIN.md](./ADMIN.md)** — how to provision new client businesses, and what's per-tenant vs. platform-wide
- **[ARCHITECTURE.md](./ARCHITECTURE.md)** — folder structure, data flow, multi-tenant isolation, the atomic stock transaction, tech decisions
- **[DATABASE.md](./DATABASE.md)** — every Firestore collection, its fields, and its security rules
- **[AUTHENTICATION.md](./AUTHENTICATION.md)** — login flow, roles, tenant isolation, the session cookie vs. real auth boundary
- **[PAGES.md](./PAGES.md)** — every route, who can access it, and what it does
- **[TEST_CASES.md](./TEST_CASES.md)** — manual test script covering provisioning, RBAC, multi-tenant isolation, the hard-block checkout rule, and race conditions

---

## 10. Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4 |
| Database | Firebase Firestore (Spark plan), multi-tenant via `businessId` scoping |
| Auth | Firebase Authentication (Email/Password) |
| Images | Cloudinary (unsigned upload, optional) |
| Charts | Recharts |
| Animation | Framer Motion |
| Icons | Lucide |
| Toasts | react-hot-toast |
| Hosting | Vercel |
