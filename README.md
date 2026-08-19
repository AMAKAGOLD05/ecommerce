# ShopHub

Everything You Love. One Place.

ShopHub is a production-style full-stack e-commerce platform built with Next.js 16, TypeScript, MongoDB, and Mongoose. It includes a customer storefront, customer account area, and a protected admin dashboard.

## Features

- Catalog browsing, search, filters, sorting, and pagination
- Product details, reviews, wishlist, persistent cart, and checkout
- Coupon validation on the server (mock payment in development)
- Customer dashboard, orders, and visual order tracking
- Admin analytics, product/category/order/customer/inventory/review/coupon management
- Auth.js credentials auth with bcrypt password hashing and role-based access
- SEO metadata, sitemap, and robots configuration

## Technology Stack

Next.js 16 (App Router), React, TypeScript, MongoDB, Mongoose, Tailwind CSS, shadcn/ui-style components, Auth.js / NextAuth, React Hook Form, Zod, Zustand, Lucide React, Recharts, bcryptjs, Sonner.

Passwords are hashed with bcryptjs (bcrypt-compatible). Native `bcrypt` can be swapped in production if you prefer native bindings.

## Installation

```bash
npm install
```

## Environment Variables

Copy `.env.example` to `.env.local` and fill in values:

```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/
MONGODB_DB=shophub
AUTH_SECRET=replace-with-secure-secret
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Never commit `.env.local`. Never expose `MONGODB_URI` or `AUTH_SECRET` to the client.

## MongoDB Setup

1. Use MongoDB Atlas or a local MongoDB instance.
2. Set `MONGODB_URI` to your connection string.
3. The app connects with a cached connection suitable for Next.js hot reload.

On this Windows setup, a portable MongoDB 7 binary is used (the MongoDB 8 Windows service needs Administrator rights). Start it with:

```bash
npm run mongo
```

Keep that terminal open, then seed and run the app.

## Database Seeding

The seed script is for **development only**. It clears ShopHub collections and inserts demo data (8 categories, 50 products, 15 customers, 30 orders, 40 reviews, 10 coupons).

```bash
npm run seed
```

It will refuse to run when `NODE_ENV=production`.

## Demo Accounts

Development credentials only. Change them before production.

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@shophub.com | Admin123! |
| Customer | customer@shophub.com | Customer123! |

## Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Production Build

```bash
npm run lint
npm run build
npm start
```

## Deployment

Deploy to Vercel or any Node.js host that supports Next.js.

1. Set environment variables on the host.
2. Point `MONGODB_URI` at your production cluster.
3. Generate a strong `AUTH_SECRET`.
4. Do not run the seed script against production data.
5. Replace demo accounts and enable a real payment provider (Stripe) before taking live orders.

Mock payment is for development. It does not charge cards.
