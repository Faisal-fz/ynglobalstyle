# ynglobalstyle: Project Documentation

An online **women's clothing** store for India (adult sizes only, 18+; no men's or kids' clothing), built with Next.js. Prices are in Indian Rupees (₹) and customers pay by UPI.

- **Live site:** https://ynglobalstyle-3vec.vercel.app
- **Code:** https://github.com/Faisal-fz/ynglobalstyle (branch `main`)
- **Hosting:** Vercel
- **Database:** Neon (PostgreSQL)

This document records how the store was set up, what was changed from the original template, how things work, and what's left to do before launch.

---

## Contents

1. [Where it came from](#1-where-it-came-from)
2. [Folder layout](#2-folder-layout)
3. [Tech stack](#3-tech-stack)
4. [What was changed from the template](#4-what-was-changed-from-the-template)
5. [How UPI payment works](#5-how-upi-payment-works)
6. [Invoices and receipts](#6-invoices-and-receipts)
7. [Admin accounts](#7-admin-accounts)
8. [Products and dummy data](#8-products-and-dummy-data)
9. [Environment variables (.env)](#9-environment-variables-env)
10. [Database setup](#10-database-setup)
11. [Running the store on your computer](#11-running-the-store-on-your-computer)
12. [Deploying to Vercel](#12-deploying-to-vercel)
13. [Git and GitHub](#13-git-and-github)
14. [Problems we hit and how they were fixed](#14-problems-we-hit-and-how-they-were-fixed)
15. [Commands cheat sheet](#15-commands-cheat-sheet)
16. [Before launch checklist](#16-before-launch-checklist)
17. [Suggested next improvements](#17-suggested-next-improvements)

---

## 1. Where it came from

The store is based on **Modesta**, an open-source Next.js e-commerce template. Modesta was left completely untouched; this store is a separate copy that was customized for an Indian business.

- The original Modesta code is kept in the `Modesta/` subfolder **for reference only**.
- `Modesta/` has its own git history and is excluded from this project's git, TypeScript, ESLint, Jest and Tailwind, so the two never interfere.

## 2. Folder layout

```
ynglobalsyle/                 ← this project (the store)
├── app/                      pages and routes (Next.js App Router)
│   ├── (root)/               shop pages: home, product, cart, checkout, order
│   ├── (auth)/               sign-in and sign-up
│   ├── admin/                admin dashboard, products, orders, users
│   ├── invoice/[id]/         printable invoice page
│   └── api/                  login (NextAuth) and image uploads (UploadThing)
├── components/               shared UI (header, footer, product cards, ...)
├── db/                       database client (prisma.ts)
├── email/                    order receipt email
├── lib/
│   ├── constants/index.ts    all store settings (name, logo, categories, currency, shipping, UPI)
│   ├── actions/              server actions (orders, products, users, cart)
│   ├── upi.ts                UPI link / QR helpers
│   └── utils.ts              rupee formatting, dates, ...
├── prisma/                   database schema and migrations
├── public/images/            logo, banners, product photos
├── scripts/                  make-admin and seed-products commands
├── tests/                    automated tests (UPI helpers)
├── doc/                      this documentation
├── .env                      your real settings and secrets (NOT in git)
├── .env.example              template of all settings (in git, no secrets)
└── Modesta/                  original template, untouched, not part of the app
```

## 3. Tech stack

| Part | Technology |
|---|---|
| Framework | Next.js 15 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4, shadcn/ui components |
| Database | PostgreSQL on Neon, accessed with Prisma 6 through the Neon serverless driver |
| Login | NextAuth (Auth.js v5), email + password |
| Image uploads | UploadThing |
| Emails | Resend + React Email |
| QR codes | `qrcode.react` |
| Tests | Jest |
| Hosting | Vercel |

## 4. What was changed from the template

### Branding
- Store name changed from "Modesta" to **ynglobalstyle**, including the browser tab title, header, footer, emails and site description (used by Google and link previews).
- All 6 places that showed the logo now read one setting, `APP_LOGO`.
- Removed the link to the template author's preview image; the store uses its own `public/images/og.png`.

**Current logo (temporary):** a "YG" badge (white Y, gold G on dark navy), drawn as shapes in `public/images/logo.svg`. From it we generated:
- `app/favicon.ico`: browser-tab icon (16, 32 and 48 px)
- `app/apple-icon.png`: iPhone home-screen icon (180 px)
- `public/images/og.png`: link-preview image for WhatsApp and social media (1200×630). It replaced the template's Modesta screenshot.

**To change the logo:** replace `public/images/logo.svg` with your new logo (same file name), or set `NEXT_PUBLIC_APP_LOGO` to a new path/URL. Also replace `app/favicon.ico`, `app/apple-icon.png` and `public/images/og.png` so all the icons match.

### Currency: Dollars → Rupees
- All prices show as ₹ with Indian number grouping, e.g. **₹1,25,000.00** (locale `en-IN`).
- Fixed 4 places where `$` was typed directly into the page (cart, checkout, order page, product price).
- Search price filters are now in rupees: Under ₹500, ₹500–999, ₹1,000–1,999, ₹2,000–4,999, ₹5,000 & above.
- Admin sales chart and dashboard show ₹ and a rupee icon.

### Shipping and tax
- **Free shipping** on orders of ₹999 or more; otherwise ₹99. Both are settings (`FREE_SHIPPING_THRESHOLD`, `SHIPPING_PRICE`).
- **Tax changed from 15% to 0%.** Indian retail prices are normally shown GST-inclusive. Set `TAX_RATE` (e.g. `0.05` for 5%) to add tax at checkout instead.
- Bug fixed: a setting of `0` (e.g. `SHIPPING_PRICE=0`) used to be ignored. It now works.

### Payments
- **Removed:** PayPal, Stripe and Cash on Delivery (their code, pages, webhook and npm packages).
- **Added:** UPI as the only payment method. See [section 5](#5-how-upi-payment-works).
- Customers who had previously saved "PayPal" or similar as their method are sent back to choose UPI.

### India-specific touches
- Shipping address form no longer pre-fills "John Doe, USA"; country defaults to **India**.
- "Postal Code" renamed to **PIN Code**.
- Homepage feature boxes: "Pay with UPI (Google Pay, PhonePe, Paytm, BHIM)", free shipping above ₹999. Removed the "24/7 Support" and "Money Back Guarantee" claims.

### Women's clothing only
The store sells **women's clothing in adult sizes (18+) only**. To match:
- **Fixed category list.** Admins pick a category from a dropdown instead of typing one, and the server rejects any other value. The list is `PRODUCT_CATEGORIES` in `lib/constants/index.ts`:
  Kurtas & Kurtis · Kurta Sets & Suits · Sarees · Lehengas · Dresses · Tops & Tunics · Co-ord Sets · Jeans & Trousers · Skirts & Palazzos · Dupattas & Stoles · Nightwear & Loungewear · Winterwear.
  To add or rename a category, edit that list. There are deliberately no men's, kids' or girls' categories.
- The header menu and the search page's **Category** filter (previously "Department") list only categories that have products.
- Site description (Google and link previews) now says women's fashion.
- Dummy products are now women's items (see [section 8](#8-products-and-dummy-data)).
- Removed the template's `db/seed.ts` and `db/sample-data.ts` (men's shirts from real brands; the seed also deleted all users).

### Security fixes
The template allowed **anyone** to call admin actions directly. Server actions are public web endpoints, so hiding a button doesn't protect them. Now only admins can:
- mark orders as paid or delivered, or delete orders
- create, edit or delete products
- change user roles or delete users
- upload images

Also:
- Customers can only view **their own** orders and invoices.
- A UPI reference number (UTR) can't be reused for two orders.

### Other fixes
- **Database connection:** the template created the Neon connector but never passed it to Prisma. Fixed, see [section 14](#14-problems-we-hit-and-how-they-were-fixed).
- **Admin dashboard crash** when there were no orders yet ("Cannot read properties of null"). Fixed; it shows ₹0.00.
- **Uploaded images not displaying:** UploadThing v7 serves images from `*.ufs.sh`, which wasn't allowed in `next.config.ts`. Fixed.
- **Vercel build failing** with "Missing API key" from Resend. The email client is now created only when an email is actually sent.
- **Trailing slash** in `NEXT_PUBLIC_SERVER_URL` no longer causes `//` in links.

## 5. How UPI payment works

There's no payment gateway. Money goes **directly from the customer's UPI app to your UPI ID**, so the website can't see the payment itself. The customer tells us the payment's reference number, and you confirm it.

**Customer side**
1. Chooses **UPI** at checkout and places the order.
2. The order page shows **Step 1:** a QR code with your UPI ID, the exact amount and the order reference already filled in. On phones there's also a **"Pay with UPI app"** button.
3. Pays from Google Pay, PhonePe, Paytm, BHIM or any UPI app.
4. **Step 2:** enters the **12-digit UPI reference number** (UTR) from their app and clicks **"I have paid"**.
   - Google Pay calls it "UPI transaction ID", PhonePe "UTR", Paytm "UPI Ref No".
5. Sees **"Payment details received"**; the order shows "Payment verification pending".

**Your side (admin)**
1. Check your **bank account** (or bank SMS/app) for a payment of the **exact amount** with the **same reference number**.
2. Only then open the order → **Verify & Mark As Paid**.
3. When it's packed and shipped → **Mark As Delivered**.

> ⚠️ Only click **Verify & Mark As Paid** after you've seen the money arrive. The number a customer types is just their claim; anyone could type a made-up number.

**Where the money goes:** a Paytm UPI ID ending in `@pthdfc` (or similar bank handles) puts money **into the bank account linked to that UPI ID**, not into a Paytm wallet. Check your bank, not the Paytm balance.

**Personal vs business UPI:** the store currently uses a personal UPI ID, which is fine to start. For regular selling, get a free merchant UPI ID (Paytm for Business, PhonePe Business, Google Pay for Business, BharatPe) using PAN, Aadhaar and a bank account. Then just change `UPI_ID` and `UPI_PAYEE_NAME`; no code changes are needed.

**Code:** `lib/upi.ts` (UPI link, validation), `app/(root)/order/[id]/upi-payment.tsx` (customer box), `lib/actions/order.actions.ts` (`submitUpiPayment`, `verifyUpiPayment`). Tests are in `tests/upi.test.ts`.

## 6. Invoices and receipts

- After you **verify** a payment, the customer's order page shows a **Download Invoice** button.
- The invoice (`/invoice/<order id>`) shows the store name, invoice number (e.g. `INV-7E8F9A0B`), dates, billing address, items, totals, the UPI reference number and **PAID**.
- **Download / Print Invoice** opens the print dialog; customers choose **Save as PDF**.
- Only the customer who placed the order, or an admin, can open it, and only after payment is verified.
- The customer also gets a **receipt email** with a "Download your invoice" link.
- Optional seller details on the invoice: `STORE_ADDRESS`, `STORE_PHONE`, `STORE_EMAIL`, `STORE_GSTIN`. If `STORE_GSTIN` is set, the invoice is titled "Tax Invoice". Only set it if you're GST-registered.

## 7. Admin accounts

- **Nobody can sign up as admin.** Every new account is a regular user. This is deliberate, so strangers can't take over the store.
- To make someone an admin:
  1. They sign up normally on the website.
  2. You promote them: **Admin → Users → Edit → Role: admin**, or from the terminal:
     ```
     npm run make-admin -- their-email@example.com
     ```
  3. They **sign out and sign in again**; the role only refreshes on sign-in.
- To remove an admin, set their role back to **user**. They keep admin access until they sign out or their login expires (logins last 30 days).
- Currently there is **one admin account** (the owner).

## 8. Products and dummy data

**Adding real products:** Admin → **Products** → **Create Product**. Fill in name, slug (click **Generate**), category (choose from the women's list), brand, price (₹), stock, images (4 MB max each), "Is Featured?" (shows in the homepage banner; needs a wide banner image) and description.

**Dummy products** (for testing):
```
npm run seed:products               # add 7 sample women's products + 1 ₹1 test product
npm run seed:products -- --remove   # remove them all
```
- Kurti, saree, kurta set, dress, top, co-ord set and jeans. Prices are in rupees and the brand is "ynglobalstyle" (no real brand names).
- Their pictures are simple drawn illustrations (`public/images/sample-products/*.svg`), one per product, for testing only. Use real photos for real products. Email apps such as Gmail don't show SVG images, so receipts for dummy products appear without a picture; uploaded photos display normally.
- The two featured products use the homepage banners `public/images/banner-1.svg` (kurtis) and `banner-2.svg` (sarees), which are also illustrations.
- Includes an out-of-stock product and a **₹1 test product** for testing UPI with a real payment.
- The script only adds products. It never deletes users or orders, and running it twice doesn't create duplicates.
- `--remove` also removes the older men's dummy products added by an earlier version of the script.

## 9. Environment variables (.env)

Settings live in **`.env`** in the project root. It's ignored by git, so your secrets never go to GitHub. `.env.example` is the template, with placeholders only. **Edit `.env`, not `.env.example`.**

| Key | Required | What it is |
|---|---|---|
| `NEXT_PUBLIC_APP_NAME` | | Store name (default `ynglobalstyle`) |
| `NEXT_PUBLIC_APP_DESCRIPTION` | | Description for Google and link previews |
| `NEXT_PUBLIC_APP_LOGO` | | Logo path (default `/images/logo.svg`) |
| `NEXT_PUBLIC_SERVER_URL` | ✅ | Site address: `http://localhost:3000` locally, the live URL on Vercel (no trailing slash needed) |
| `UPI_ID` | ✅ | UPI ID that customers pay to |
| `UPI_PAYEE_NAME` | ✅ | Name shown in UPI apps (use the bank-account name) |
| `FREE_SHIPPING_THRESHOLD` | | Free shipping from this amount (default 999) |
| `SHIPPING_PRICE` | | Shipping charge below the threshold (default 99) |
| `TAX_RATE` | | e.g. `0.05` for 5%; default 0 (prices GST-inclusive) |
| `DATABASE_URL` | ✅ | Neon connection string. Remove `&channel_binding=require` if present (see section 14). |
| `AUTH_SECRET` | ✅ | Random secret for logins (`npx auth secret`) |
| `RESEND_API_KEY` | ✅* | For receipt emails (*the site works without it, but no emails are sent) |
| `SENDER_EMAIL` | | "From" address. `onboarding@resend.dev` only delivers to your own Resend email; use an address on a verified domain for customers. |
| `UPLOADTHING_TOKEN` | ✅* | For product image uploads |
| `STORE_ADDRESS`, `STORE_PHONE`, `STORE_EMAIL`, `STORE_GSTIN` | | Optional seller details on invoices |

After editing `.env`, **restart `npm run dev`**. On Vercel, **redeploy** after changing settings (always for `NEXT_PUBLIC_*` ones).

## 10. Database setup

- A **new** Neon project was created for this store; Modesta's database isn't used.
- Tables were created from the migrations in `prisma/migrations` (User, Account, Session, VerificationToken, Product, Cart, Order, OrderItem, Review).
- **Size columns:** `Product.sizes` (list of sizes; empty means free size) and `OrderItem.size` exist in the database (migration `20261207000000_add_sizes`). The app doesn't use them yet. An order item is identified by order + product + size.
- **The database was wiped on 7 Dec 2026** by a Prisma command run against it by mistake (see section 14). All users, products and orders were lost, and the tables were recreated empty.
- **Migration history is missing:** the `_prisma_migrations` table doesn't exist, so Prisma doesn't know the migrations are already applied. Before running any future migration, mark the existing ones as applied once (`npx prisma migrate resolve --applied <name>` for each folder in `prisma/migrations`). Otherwise `migrate deploy` will try to create tables that already exist.
- The same database is used **locally and on the live site**, so test orders placed on `localhost` also appear live.
- The database is in the US (`us-east-2`). A Singapore region (`ap-southeast-1`) would be faster for Indian customers. It's easiest to switch while the data is small.

**Running future migrations** (e.g. after changing `prisma/schema.prisma`): this network can't reach the database over IPv6, which the Prisma migration tool tries first. If `npx prisma migrate deploy` fails with **P1001 "Can't reach database server"**, run it against the database's IPv4 address with Neon's endpoint option (see section 14), or ask for help.

## 11. Running the store on your computer

```
npm install          # first time only
npm run dev          # start the store
```
Open http://localhost:3000. Press `Ctrl + C` in the terminal to stop it. You can also open it from a phone on the same Wi-Fi using the "Network" address shown in the terminal (useful for testing the UPI app button).

Stop `npm run dev` before running `npm run build`; both use the `.next` folder.

## 12. Deploying to Vercel

1. Vercel project imported from `Faisal-fz/ynglobalstyle`, framework auto-detected as Next.js.
2. All 14 settings from `.env` added in **Settings → Environment Variables** (Production and Preview), entered **without quote marks**, with `NEXT_PUBLIC_SERVER_URL` set to the live address.
3. **Every push to `main` deploys automatically.**

**Important:** **Redeploy** on an old deployment rebuilds **that old commit**. To deploy the latest code, push to `main` or use **Create Deployment → branch `main`**, then check that the first lines of the build log show the latest commit.

## 13. Git and GitHub

- This project has its own repository (started fresh, not Modesta's history).
- Remote: `origin` → https://github.com/Faisal-fz/ynglobalstyle.git
- Not in git: `.env`, `Modesta/`, `node_modules/`, `.next/`.

Saving changes:
```
git add -A
git commit -m "describe what you changed"
git push
```

Commits so far:

| Commit | What |
|---|---|
| `4bff291` | Initial commit: ynglobalstyle store (rupees, UPI, branding, security) |
| `4a52b52` | Invoices, admin tools, dummy products, database fix, more security fixes |
| `03a5a34` | Resend client created only when sending email (fixed Vercel build) |
| `ecac832` | Trailing slash removed from `NEXT_PUBLIC_SERVER_URL` |

## 14. Problems we hit and how they were fixed

| Problem | Cause | Fix |
|---|---|---|
| Secrets typed into `.env.example` | Editing the wrong file | Moved them to `.env`, restored the template. Always edit `.env`. |
| `prisma migrate deploy` → **P1001 Can't reach database** | 1) Neon's `channel_binding=require` option isn't supported by Prisma. 2) This network can't reach IPv6, and Prisma tries IPv6 first. | 1) Removed `&channel_binding=require` from `DATABASE_URL`. 2) Ran the migration once against the IPv4 address, with `options=endpoint%3D<endpoint-id>&sslaccept=accept_invalid_certs` added to the URL. |
| Store pages failing to load data (same P1001) | The template never passed the Neon adapter to Prisma, so it used a direct connection | `db/prisma.ts` now uses `new PrismaClient({ adapter })`, which connects over port 443 |
| Admin dashboard crash | Total sales is `null` with no orders | Shows ₹0.00 |
| "An unexpected response was received from the server" on sign-in | Browser page older than the server code | Hard refresh (`Ctrl + Shift + R`) or restart `npm run dev` |
| No UPI QR code on own order | Admins see the "verify" view instead of the payment box | Test checkout with a separate customer account |
| ₹1 test order cost ₹100 | ₹99 shipping below ₹999; store not restarted after changing `.env` | Restart after editing `.env` |
| Vercel build: "Missing API key" (Resend) | Email client created as soon as the file loaded | Created only when sending; old deployments kept failing because **Redeploy** rebuilt the old commit |
| Payment "not received" | `@pthdfc` pays into the linked **bank account**, not the Paytm wallet | Check the bank account |
| Database wiped (all users, products, orders gone) | `prisma migrate diff` was given the real `DATABASE_URL` as `--shadow-database-url`; Prisma resets the shadow database | **Never** use `DATABASE_URL` as a shadow database or with `migrate reset` / `migrate dev`. Localhost and the live site share one database. For a scratch database, create a separate Neon branch. |

## 15. Commands cheat sheet

| Command | What it does |
|---|---|
| `npm run dev` | Start the store locally |
| `npm run build` | Production build (stop `dev` first) |
| `npm test` | Run automated tests |
| `npm run make-admin -- email@example.com` | Make an existing user an admin |
| `npm run seed:products` | Add dummy products |
| `npm run seed:products -- --remove` | Remove dummy products |
| `npx prisma migrate deploy` | Apply database migrations (see the IPv6 note in section 10) |

## 16. Before launch checklist

- [ ] Re-create your account and make it admin again (the database was wiped): sign up, then `npm run make-admin -- your-email`
- [ ] Remove dummy and ₹1 test products: `npm run seed:products -- --remove`
- [ ] Check the category list in `lib/constants/index.ts` matches what you'll sell
- [ ] Add your real products with real photos
- [x] `NEXT_PUBLIC_APP_DESCRIPTION` in local `.env` updated to the women's-fashion text
- [ ] Same in Vercel → Settings → Environment Variables (or delete it to use the default), then redeploy
- [x] Homepage promo image replaced (`public/images/promo.svg`, an illustration; swap in a real photo if you like)
- [ ] Check `SHIPPING_PRICE` / `FREE_SHIPPING_THRESHOLD` in Vercel
- [ ] Confirm `NEXT_PUBLIC_SERVER_URL` in Vercel is the live address, then redeploy
- [ ] Place one real test order on the live site (QR code → pay → verify → invoice)
- [ ] Replace the temporary "YG" logo with your real one (`public/images/logo.svg`, `app/favicon.ico`, `app/apple-icon.png`, `public/images/og.png`)
- [x] Template banners (which advertised another company) replaced with `banner-1.svg` / `banner-2.svg` illustrations; real banners should be wide (about 1920×680)
- [ ] Optional: buy a domain, add it in Vercel → Domains, update `NEXT_PUBLIC_SERVER_URL`
- [ ] Verify your domain in Resend and set `SENDER_EMAIL` so customers get receipts
- [ ] Consider a merchant UPI ID instead of a personal one
- [ ] Add seller details for invoices (`STORE_*` settings)

## 17. Suggested next improvements

1. **Phone number in the shipping address.** Indian couriers need it (requires a small database change).
2. **Payment gateway** (Razorpay or Cashfree) for automatic UPI confirmation instead of manual UTR checks.
3. **Confirmation step on "Verify & Mark As Paid"**, e.g. "Have you received ₹X with UPI Ref No Y?"
4. **Revenue and sales chart counting paid orders only.** They currently include unpaid orders.
5. **Stronger passwords:** the current minimum is 3 characters; 8+ is recommended.
6. **Instant admin removal:** check the role from the database on each admin action, instead of trusting the 30-day login.
7. **Legal pages:** Privacy Policy, Terms, Refund/Return and Shipping policies, plus contact and grievance-officer details. Expected for Indian e-commerce.
8. **GST invoices** with GSTIN, HSN codes and tax breakdown, if GST-registered.
9. **Separate test database**, so test orders don't mix with real ones.
10. **Cash on Delivery**, if customers ask for it (popular in India; was removed on request).
11. **Sizes (XS–XXL) and a size chart** on products, so customers pick a size when adding to cart (requires a database change).
12. **"18+" confirmation at sign-up**, if you want customers to confirm their age.
