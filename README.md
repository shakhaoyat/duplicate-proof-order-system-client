# Maison Obsidian — Frontend (`client/`)

Next.js App Router storefront for the **Duplicate-Proof Order Management System**, styled in an Obsidian Black, Champagne Gold, and Warm Ivory editorial footwear aesthetic.

---

## Tech Stack

- **Framework:** Next.js 15 (App Router, JavaScript ES6+)
- **UI & Styling:** Tailwind CSS, HeroUI (`@heroui/react`), Framer Motion, Lucide Icons
- **Notifications:** Sonner (`sonner`)
- **Authentication:** `HttpOnly` cookie session via `AuthContext` (`credentials: 'include'`)

---

## Frontend Duplicate-Protection Architecture

Implemented in [`src/hooks/useIdempotentCheckout.js`](./src/hooks/useIdempotentCheckout.js) and [`src/utils/checkoutStorage.js`](./src/utils/checkoutStorage.js):

1. **Synchronous Submission Lock (`useRef`):** Blocks double-clicks within the same render tick before React disables the **Place Order** button.
2. **Loading & Disabled UI State (`useState`):** Disables submission controls and renders a spinner while a checkout request is in flight.
3. **Single Checkout ID per Session:** Generates one UUID via `crypto.randomUUID()` when a checkout session begins and reuses that exact `Idempotency-Key` across retries—never generating a new key on button clicks.
4. **Refresh & Redirect Persistence (`sessionStorage`):** Persists `{ checkoutId, cartItems, checkoutStatus, confirmedOrder }` across page reloads and authentication redirects.
5. **Timeout & Network Interruption Recovery:** Uses `AbortController` in [`src/services/api.js`](./src/services/api.js); on timeout or disconnect, preserves `checkoutId`, locks cart mutations, and offers **Check Order Status** (`GET /api/orders/checkout/:checkoutId`) before allowing a new checkout.
6. **Live Verification Tools:** Includes an expandable **Idempotency Verification Tools** section in checkout to test a simulated `1ms` client timeout or fire `5×` simultaneous `POST /api/orders` requests with the same `Checkout ID`.

---

## Routes & Key Files

| Route / File | Purpose |
| :--- | :--- |
| `/` ([`src/app/page.js`](./src/app/page.js)) | Footwear collection, shopping bag, and protected checkout summary. |
| `/login` ([`src/app/login/page.js`](./src/app/login/page.js)) | Customer sign-in page with safe `?redirect=` support. |
| `/register` ([`src/app/register/page.js`](./src/app/register/page.js)) | Customer registration page (`name`, `email`, `password`). |
| `/orders` ([`src/app/orders/page.js`](./src/app/orders/page.js)) | Protected Order History & Status Ledger (redirects unauthenticated visitors to `/login`). |
| [`src/context/AuthContext.jsx`](./src/context/AuthContext.jsx) | Global auth state, logout handling, and `401` expired-session redirect. |
| [`src/components/`](./src/components) | `Navbar`, `ProductListing`, `ProductCard`, `ShoppingCart`, `CheckoutSummary`, `OrderSuccessScreen`, `OrderStatusChecker`. |

---

## Environment Variables

Copy `.env.example` to `.env.local` (never commit `.env.local`):

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

| Variable | Required | Description |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_API_URL` | Yes | Base URL of the Express backend API (including `/api`). |

> **Security note:** Never place `MONGO_URI` or `AUTH_SECRET` in frontend environment variables.

---

## Scripts & Local Development

```bash
# Install dependencies
npm install

# Run development server on http://localhost:3000
npm run dev

# Build optimized production bundle
npm run build

# Start production server on port 3000
npm start
```

---

## Deployment Notes

- Set `NEXT_PUBLIC_API_URL` to your deployed HTTPS backend API URL (for example, `https://api.yourdomain.com/api`).
- Ensure the backend's `CLIENT_URL` matches your deployed frontend origin exactly so `credentials: 'include'` can send and receive `HttpOnly` auth cookies over CORS.
