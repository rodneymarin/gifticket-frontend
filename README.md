# Gifticket — Raffle creation & management

> Create, manage, and track raffles from a single dashboard.

Gifticket is a web application for raffle creation and management. It features a **dashboard for a quick glance at all your raffles in one place**, plus a full **administrative CRUD** for raffles and their tickets — with user authentication and image hosting.

<p align="center">
  <a href="https://gifticket.rodneymarin.com/" target="_blank"><strong>Try the live app</strong></a>
</p>

---

## Features

**Dashboard**
A single view to glance at all raffles at once — status, tickets, and key info without digging into each one.

**Raffle CRUD**
Full administrative CRUD: create, read, update, and delete raffles and their associated tickets.

**Authentication**
Signup and login flow backed by an access/refresh token cookie session, with route protection for the dashboard and raffle pages.

**Image hosting**
Raffle images are uploaded through a server-side route to [Vercel Blob](https://vercel.com/docs/vercel-blob) and delivered from the same store.

**Story export**
Download the whole raffle as a 1080 × 1380 image (PNG or JPG) with the picture and title on top, the description below, and every ticket number in a single grid — sold tickets highlighted in blue — ready to share in social stories.

**Polish**
Dark/light theme, shadcn/ui components, toasts, and responsive layouts built with Tailwind CSS.

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | [Next.js](https://nextjs.org) 16 (App Router) · React 19 · TypeScript |
| Styling & UI | Tailwind CSS v4 · [shadcn/ui](https://ui.shadcn.com) (Radix UI) · lucide-react · sonner · next-themes |
| Forms & validation | react-hook-form · zod |
| Media | [Vercel Blob](https://vercel.com/docs/vercel-blob) (`@vercel/blob`) — uploads and delivery through a server-side route |
| Backend | Node.js + Express + MongoDB — [gifticket-backend](https://github.com/rodneymarin/gifticket-backend) |

The backend is a standalone Node.js/Express + MongoDB service ([gifticket-backend](https://github.com/rodneymarin/gifticket-backend)) consumed via REST. The frontend talks to it through typed fetch wrappers (`lib/cliente-fetch.ts`, `lib/server-fetch.ts`), with the API base URL injected as an environment variable.

---

## Project structure

```
gifticket-frontend/
├── app/
│   ├── (public)/           # Public routes: home, login, signup
│   ├── (protected)/        # Auth-gated routes: dashboard, raffle pages
│   ├── api/upload/         # Vercel Blob upload endpoint (server-side)
│   ├── api/rifa-image/     # Image proxy for the 1080×1380 story export
│   ├── actions/            # Next.js server actions (auth, raffles)
│   ├── context/            # React context (session state)
│   └── models/             # Domain models: raffle, ticket, user
├── components/             # UI components (shadcn/ui)
├── lib/                    # Fetch wrappers, utilities & story image renderer
├── public/                 # Static assets
├── proxy.ts                # Route-protection middleware (cookies / tokens)
├── next.config.ts          # Next.js config (Vercel Blob remote images)
└── components.json         # shadcn/ui configuration
```

Route groups keep public and authenticated experiences separated, and `proxy.ts` enforces access — public paths (`/login`, `/signup`, `/forgot-password`) are always reachable, while `/dashboard` and `/rifa/:id` require an active session cookie.

---

## Getting started

> **Requirements:** Node.js 20+

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### Environment variables

Copy `.env.example` to `.env.local` at the root and fill in your values:

```env
NEXT_PUBLIC_API_URL=http://localhost:5001
BLOB_READ_WRITE_TOKEN=vercel_blob_rw_your-token
```

`BLOB_READ_WRITE_TOKEN` is used only on the server (in `/api/upload`) — never expose it with a `NEXT_PUBLIC_` prefix. `.env.local` is git-ignored; in Vercel, define both variables in the project settings. The app needs a running Gifticket API (Node.js/Express + MongoDB) to function, plus a Vercel Blob store for image uploads. Images stored previously in ImageKit should be re-uploaded so their URLs point to Vercel Blob.

---

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint |

---

## Contributing

Pull requests are welcome. The project uses TypeScript strict conventions, ESLint, and the App Router — keep server actions on the server, use the typed fetch wrappers for API calls, and stick to the shadcn/ui component system.

---

## License

All rights reserved. Built by [Rodney Marin](https://rodneymarin.com).
