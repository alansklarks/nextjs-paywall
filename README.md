# nextjs-paywall

A Next.js 16 paywall starter: better-auth (email/password + optional Google) for accounts, Stripe Checkout for billing, and a server-side gate on protected pages.

## How the paywall works

- **Auth:** better-auth stores users/sessions in SQLite (Drizzle). Sign-in/up forms live at `/sign-in` and `/sign-up`.
- **Billing:** the pricing page (`/pricing`) posts to `/api/checkout`, which creates a Stripe Checkout Session and redirects to Stripe's hosted page. The user id is attached as `client_reference_id` + subscription metadata.
- **Sync:** Stripe webhooks (`/api/webhooks/stripe`) are the single source of truth. They verify the signature and upsert the `subscription` table (`checkout.session.completed`, `customer.subscription.created/updated/deleted`, `invoice.paid/payment_failed`).
- **Gate:** `/dashboard` and `/dashboard/premium` are server components that call `requireActiveAccess()` (`lib/access.ts`), which redirects to `/sign-in` or `/pricing` unless the local subscription row has `status = "active"`. Enforcement is server-side only — client checks would be bypassable.

## Setup

1. Install deps and copy env:

   ```bash
   npm install
   cp .env.example .env   # then fill in the values below
   ```

2. Required env vars:

   | Var | Where to find it |
   | --- | --- |
   | `BETTER_AUTH_SECRET` | any 32+ char random string |
   | `BETTER_AUTH_URL` | `http://localhost:3000` in dev |
   | `DATABASE_URL` | `./local.db` |
   | `STRIPE_SECRET_KEY` | Stripe Dashboard → Developers → API keys |
   | `STRIPE_WEBHOOK_SECRET` | from `stripe listen` (dev) or Dashboard → Webhooks |
   | `STRIPE_PRICE_ID` | the recurring price for the monthly plan |

   Optional: `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` for Google sign-in.

3. Create the database tables:

   ```bash
   npm run db:push
   ```

   (`npm run db:generate` + `npm run db:migrate` are available for migration-file workflows; `npm run db:studio` opens Drizzle Studio.)

4. Run the app:

   ```bash
   npm run dev
   ```

## Local Stripe webhook testing

Install the [Stripe CLI](https://docs.stripe.com/stripe-cli), then forward events to your dev server:

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

Copy the printed `whsec_...` signing secret into `STRIPE_WEBHOOK_SECRET` in `.env` and restart `npm run dev`.

To test the full flow without real cards, use Stripe's test mode and card `4242 4242 4242 4242`.

## Plan configuration

Plans are defined in `lib/plans.ts` — display price, feature list, and the env var holding the Stripe price ID. The monthly plan reads `STRIPE_PRICE_ID`.

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Landing page |
| `/sign-in`, `/sign-up` | Auth forms |
| `/pricing` | Plan cards; posts to `/api/checkout` |
| `/dashboard` | Gated — requires an active subscription |
| `/dashboard/premium` | Gated — example premium content |
| `/checkout/success`, `/checkout/canceled` | Stripe redirect targets |
| `/api/auth/[...all]` | better-auth handler (sign-in/up, sessions) |
| `POST /api/checkout` | Creates a Stripe Checkout Session |
| `POST /api/portal` | Opens the Stripe billing portal (cancel/manage) |
| `POST /api/webhooks/stripe` | Stripe webhook receiver |