# KoboMarket Frontend

Next.js App Router frontend for the KoboMarket multi-vendor marketplace.

## Stack
- Next.js 16 and React 19
- TypeScript
- Tailwind CSS 4
- Lucide icons

## Local development
1. Install Node.js 22 or newer.
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env.local`.
4. Start the development server: `npm run dev`
5. Open `http://localhost:3000`.

## Environment
`NEXT_PUBLIC_API_URL` should point to the backend API base URL, including the version prefix. The default is the production API:
`https://kobomarket-api-kuzv.onrender.com/api/v1`

## Implemented pages
- Marketplace home and category discovery
- Product listing, search and product detail
- Customer registration and email verification
- Login and account overview
- Vendor onboarding introduction

## Backend
The frontend connects to the KoboMarket Express API. Product prices are received in integer kobo and formatted as Nigerian naira in the interface.

Never commit secrets, access tokens, refresh tokens, or local environment files.
