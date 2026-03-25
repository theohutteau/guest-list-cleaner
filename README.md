# Guest List Cleaner

A niche micro-tool for **fashion, PR and event operations teams**.

It takes messy pasted guest notes and turns them into:
- structured JSON
- downloadable CSV
- a fast review table for names, company, title, status, seating and show references

It also includes a lightweight **Stripe Checkout unlock flow** for a one-time payment.

## Positioning

This version is intentionally more sellable than a generic converter.
Instead of “text to JSON”, the product solves a recognizable workflow problem:

> “I have messy RSVP notes, VIP comments and seating lines, and I need a usable guest list fast.”

That makes it easier to demo, easier to explain, and easier to pitch to assistants, PR teams, freelance producers and small event teams.

## Included files

- `index.html` — landing page + unlocked app
- `api/create-checkout-session.js` — starts Stripe Checkout
- `api/verify-session.js` — verifies successful payment and sets the unlock cookie
- `api/status.js` — checks whether the browser is unlocked
- `api/_auth.js` — token + cookie helpers
- `.env.example` — environment variables for Vercel
- `package.json` — Node dependency for Stripe
- `automation/orchestrator.py` — optional script to generate similar niche tools with OpenAI and push to GitHub
- `automation/requirements.txt` — Python dependencies

## What the app does

Paste lines like:

```text
Anna Wintour | Vogue US | Editor in Chief | Front row | Confirmed
Sofia Coppola - Guest of brand - Show 1 - pending seating
Greta Lee, Actress, New York, dinner + show 2, confirmed
```

The app attempts to extract:
- `full_name`
- `company`
- `title`
- `city`
- `show`
- `seating`
- `status`
- `notes`
- `source_line`

This is intentionally heuristic, not perfect AI parsing. It is good for a fast MVP and easy to understand.

## Deploy on Vercel

### 1. Create a GitHub repo

Upload all files in this folder to a new repository.

### 2. Import the repo into Vercel

In Vercel:
- Add New → Project
- choose your GitHub repo
- deploy with default settings

### 3. Add environment variables in Vercel

Use the values from `.env.example`:

- `STRIPE_SECRET_KEY`
- `PUBLIC_BASE_URL`
- `UNLOCK_COOKIE_SECRET`
- `PRICE_CENTS`
- `PRICE_CURRENCY`
- `PRODUCT_NAME`

Recommended defaults:
- `PRICE_CENTS=1900`
- `PRICE_CURRENCY=eur`
- `PRODUCT_NAME=Guest List Cleaner`

### 4. Redeploy

After adding the environment variables, redeploy the project.

### 5. Test checkout

Use Stripe **test mode** first.

Test card:
- `4242 4242 4242 4242`
- any future expiry date
- any CVC
- any postal code

## Current limits

This is a **lean starter**, not a full SaaS platform.

It does **not** include yet:
- accounts
- team logins
- database-backed entitlements
- multi-device purchase recovery
- invoices / receipts workflow
- analytics
- email capture
- admin dashboard
- webhook-based fulfillment

For a stronger version, the next upgrades are:
1. save projects in a database
2. add login with magic links
3. store Stripe customer entitlements server-side
4. add more export formats (XLSX, seating summary, RSVP status recap)
5. add a second tool in the same niche

## Smart next product ideas in the same niche

You could duplicate this architecture for:
- seating chart brief formatter
- press list cleaner
- RSVP recap builder
- post-show reporting formatter
- invite copy QA checker

## Suggested outreach angle

Keep the message useful and specific.
Do not pitch it like a fake “AI empire” product.

Example:

> I kept losing time turning rough guest notes into something clean enough to reuse, so I built a simple formatter for guest list / RSVP / seating lines. Paste raw notes, get structured output. If that workflow is annoying for you too, here it is: [your URL]

## Optional automation script

The script in `automation/orchestrator.py` uses:
- the OpenAI Python SDK
- the OpenAI Responses API
- the GitHub Contents API

It generates another niche HTML tool and pushes it to a GitHub repository.

### Environment variables for the script

- `OPENAI_API_KEY`
- `GITHUB_TOKEN`
- `GITHUB_OWNER`
- `GITHUB_REPO`
- optional: `GITHUB_BRANCH`
- optional: `TARGET_PATH`
- optional: `OPENAI_MODEL`

### Run locally

```bash
cd automation
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python orchestrator.py
```
