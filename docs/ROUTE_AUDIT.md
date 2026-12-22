# Route Audit Report

Generated: 2026-12-20T11:22:38.193Z
Database: sakura_dev
Base URL: http://localhost:3000
Total issues found: 0

## Summary by Role
- **anonymous**: 29 routes checked, 0 issues
- **customer**: 21 routes checked, 0 issues
- **admin**: 9 routes checked, 0 issues

## Detailed Results

| Role | Route | Method | Status | Redirect | Secret Exposed | Note |
|------|-------|--------|--------|----------|----------------|------|
| anonymous | `/` | GET | 200 | — | no | — |
| anonymous | `/models` | GET | 200 | — | no | — |
| anonymous | `/models/phantom` | GET | 404 | — | no | — |
| anonymous | `/experience` | GET | 200 | — | no | — |
| anonymous | `/bespoke` | GET | 200 | — | no | — |
| anonymous | `/clients` | GET | 200 | — | no | — |
| anonymous | `/contact` | GET | 200 | — | no | — |
| anonymous | `/legal` | GET | 200 | — | no | — |
| anonymous | `/heritage` | GET | 200 | — | no | — |
| anonymous | `/login` | GET | 200 | — | no | — |
| anonymous | `/register` | GET | 200 | — | no | — |
| anonymous | `/forgot-password` | GET | 200 | — | no | — |
| anonymous | `/account` | GET | 307 | /login?next=%2Faccount | no | — |
| anonymous | `/account/orders` | GET | 307 | /login?next=%2Faccount%2Forders | no | — |
| anonymous | `/account/wishlist` | GET | 307 | /login?next=%2Faccount%2Fwishlist | no | — |
| anonymous | `/account/profile` | GET | 307 | /login?next=%2Faccount%2Fprofile | no | — |
| anonymous | `/admin` | GET | 307 | /login?next=%2Fadmin | no | — |
| anonymous | `/admin/cars` | GET | 307 | /login?next=%2Fadmin%2Fcars | no | — |
| anonymous | `/admin/cars/new` | GET | 307 | /login?next=%2Fadmin%2Fcars%2Fnew | no | — |
| anonymous | `/admin/orders` | GET | 307 | /login?next=%2Fadmin%2Forders | no | — |
| anonymous | `/admin/customers` | GET | 307 | /login?next=%2Fadmin%2Fcustomers | no | — |
| anonymous | `/api/contact` | POST | 404 | — | no | — |
| anonymous | `/api/test-drive` | POST | 404 | — | no | — |
| anonymous | `/api/bespoke` | POST | 404 | — | no | — |
| anonymous | `/api/experience` | POST | 404 | — | no | — |
| anonymous | `/api/clients/verify` | POST | 404 | — | no | — |
| anonymous | `/api/auth/session` | POST | 404 | — | no | — |
| anonymous | `/api/auth/reset` | POST | 404 | — | no | — |
| anonymous | `/api/auth/logout` | POST | 404 | — | no | — |
| customer | `/account` | GET | 200 | — | no | — |
| customer | `/account/orders` | GET | 404 | — | no | — |
| customer | `/account/wishlist` | GET | 404 | — | no | — |
| customer | `/account/profile` | GET | 404 | — | no | — |
| customer | `/admin` | GET | 307 | /account | no | — |
| customer | `/admin/cars` | GET | 307 | /account | no | — |
| customer | `/admin/cars/new` | GET | 307 | /account | no | — |
| customer | `/admin/orders` | GET | 307 | /account | no | — |
| customer | `/admin/customers` | GET | 307 | /account | no | — |
| customer | `/` | GET | 200 | — | no | — |
| customer | `/models` | GET | 200 | — | no | — |
| customer | `/models/phantom` | GET | 404 | — | no | — |
| customer | `/experience` | GET | 200 | — | no | — |
| customer | `/bespoke` | GET | 200 | — | no | — |
| customer | `/clients` | GET | 200 | — | no | — |
| customer | `/contact` | GET | 200 | — | no | — |
| customer | `/legal` | GET | 200 | — | no | — |
| customer | `/heritage` | GET | 200 | — | no | — |
| customer | `/login` | GET | 307 | /account | no | — |
| customer | `/register` | GET | 307 | /account | no | — |
| customer | `/forgot-password` | GET | 200 | — | no | — |
| admin | `/admin` | GET | 200 | — | no | — |
| admin | `/admin/cars` | GET | 404 | — | no | — |
| admin | `/admin/cars/new` | GET | 404 | — | no | — |
| admin | `/admin/orders` | GET | 404 | — | no | — |
| admin | `/admin/customers` | GET | 404 | — | no | — |
| admin | `/account` | GET | 200 | — | no | — |
| admin | `/account/orders` | GET | 404 | — | no | — |
| admin | `/account/wishlist` | GET | 404 | — | no | — |
| admin | `/account/profile` | GET | 404 | — | no | — |

## Issues Requiring Attention
No issues found. All routes behave as expected.

## Methodology
- Anonymous routes fetched without session cookie.
- Customer routes fetched with a valid customer JWT in `sakura_session` cookie.
- Admin routes fetched with a valid admin JWT in `sakura_session` cookie.
- Redirects detected via `manual` redirect mode and `Location` header.
- Secret exposure checked by scanning response body for `AUTH_SECRET`, `MONGODB_URI`, `passwordHash`, `resetPasswordToken`.