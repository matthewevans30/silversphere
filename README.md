# Silver Sphere Tech

The site for my studio, [silversphere.tech](https://www.silversphere.tech), and my own portfolio at [/portfolio](https://www.silversphere.tech/portfolio). I designed and built all of it.

![The Silver Sphere home page](public/work/silver-sphere/home.webp)

## What's in here

- **Home page** with a sphere drawn dot by dot on a 2D canvas, no 3D library (`src/components/DotGridColor.tsx`, `DotGridGeodesic.tsx`).
- **Work page** with ten case studies generated from one data file (`src/data/work.ts`).
- **Portfolio page** with looping clips that only play while on screen, a dot grid lit by the cursor, and scroll-driven animation in CSS (`src/app/portfolio`, `src/components/portfolio`).
- **Forms**: contact, event sign-up, a seminar handout and a newsletter with one-click unsubscribe. Submissions go to Postgres through Prisma, and email goes out through Resend with a calendar invite attached (`src/app/api`, `src/lib/email`).
- **Design tools** I built while making the brand: a halftone generator, a poster canvas and a live brand guide (`/halftone`, `/poster`, `/brand`).

## Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Prisma with Neon Postgres, Resend, Brevo.

## Run it locally

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

The pages render without a database. The forms need `DATABASE_URL` and a Resend key.

## Use of this code

The code is here to be read. The Silver Sphere name and logo, the client logos and screenshots, and the written content are not licensed for reuse.
