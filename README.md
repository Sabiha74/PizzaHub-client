# PizzaHub Client

Next.js frontend for **PizzaHub**, a pizza ordering & delivery platform with
`customer`, `vendor` and `admin` experiences. All business APIs (menu, orders,
payments, uploads) are served by the separate Express backend — this app only
renders UI and talks to it via `lib/api.ts`.

- Server repository: https://github.com/Sabiha74/PizzaHub-server
- Live website: _add the deployed URL here after deployment_

## Tech stack & packages

| Package | Purpose |
| --- | --- |
| `next` 16 / `react` 19 | App Router frontend (Turbopack) |
| `better-auth` (react client + JWT plugin) | Email/password + Google auth, session, JWT for API calls |
| Tailwind CSS 4 + shadcn (`base-nova`, `@base-ui/react`) | Styling & accessible components |
| `framer-motion` | Subtle scroll/hero animations |
| `sonner` | Toast notifications (no `alert()`) |
| `lucide-react` | Icons |

Optional features implemented: **dark/light mode toggle**, **favorites/wishlist**
(persisted in localStorage), and an **order status timeline** on customer orders.

## Pages & routes

Public: `/` (home with featured items, categories, Why PizzaHub, How It Works,
testimonials), `/menu` (search/filter/sort), `/sign-in`, `/sign-up`
(customer/vendor only — admin can never self-register).

Private (role-guarded; unauthenticated → `/sign-in`, session restore shows a
loader instead of bouncing to login):

- `/menu/[id]` — item details + order form (customers only, never own items)
- `/dashboard` — redirects to the role's dashboard
- `/dashboard/customer` + `/dashboard/customer/orders`
- `/dashboard/vendor`, `/items`, `/items/add`, `/orders`, `/subscription`
- `/dashboard/admin`, `/users`, `/items`, `/transactions`
- `/profile-settings`, `/payment-success`, `/payment-cancel`, `/favorites`

The navbar reflects login state immediately (Better Auth `useSession` + a fresh
`GET /api/me`), with a profile dropdown (avatar, name, Dashboard, Profile
Settings, Logout). Wrong-role URLs are blocked client-side **and** rejected by
the API (JWT + role middleware).

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev     # http://localhost:3000
npm run build && npm start
npm run lint
```

## Environment variables

| Name | Notes |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Backend base URL (server also serves Better Auth under `/api/auth`) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Publishable key only — server secrets must never be added here |

## Challenge 1 — Advanced search & sorting (client side)

Browse Menu sends `search`, `category`, `location` and
`sort=price-asc|price-desc` query parameters to `GET /api/menu-items`; the
server performs the filtering/sorting. Loading skeletons and an empty state
are shown.

## Challenge 2 — JWT flow (client side)

`lib/api.ts` exchanges the Better Auth session cookie for a JWT
(`GET /api/auth/token` via the `jwtClient` plugin), caches it until expiry,
attaches `Authorization: Bearer …` to every API call, and retries once with a
fresh token on `401`. The server verifies signature/expiry via JWKS and reads
role/block/subscription from MongoDB — never from client input.

## Challenge 3 — Professional appearance

Warm red/orange/cream design system (CSS variables in `app/globals.css`),
Fraunces display + Outfit body type, equal-height menu cards, responsive
grids, role-based dashboard shells with sidebars, stat cards and bar charts,
Framer Motion section reveals, custom 404, and dark mode.
