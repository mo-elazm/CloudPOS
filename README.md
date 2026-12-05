# CloudPOS — Hybrid POS & E-Commerce

A polished retail command center built with **React 19 + Vite + Tailwind CSS v4**. It pairs an
in-store POS terminal with an online storefront, shared inventory, a unified order ledger and live
analytics — in English and Arabic, with dark and light themes.

> **Runs instantly in demo mode.** No Supabase project is required to explore every screen: products,
> orders and settings are persisted in `localStorage`. Add Supabase credentials to switch to the real
> backend without changing any UI code.

---

## Highlights

- **POS terminal** — category pills, product grid with stock badges, smart cart with quantity
  steppers, promo codes, 14% VAT, payment methods and a QR thermal receipt.
- **Online storefront** — separate shopping layout with a slide-over bag, customer checkout and the
  same stock-aware catalog.
- **Orders ledger** — revenue/orders/basket KPIs, search, channel/status filters and receipt replay.
- **Inventory** — inline stock steppers, availability switches, low-stock alerts and a validated
  add/edit product drawer (Formik + Yup).
- **Analytics** — bento KPI grid, 7-day revenue trend, channel mix, top sellers and restock alerts.
- **Auth** — Supabase email/password sign-in and sign-up, with a demo operator fallback.
- **UX** — command palette (`⌘K` / `Ctrl+K`), instant EN/AR + LTR/RTL switching, persisted theme,
  keyboard-friendly dialogs and printable receipts.
- **Design system** — pure Tailwind with semantic tokens, Plus Jakarta Sans / Inter / Cairo /
  JetBrains Mono, emerald accent, no component library.

---

## Quick start

```bash
npm install
npm run dev
```

Open the printed URL (defaults to <http://localhost:5173>).

```bash
npm run build     # production build
npm run preview   # preview the production build
```

Requires Node 20+ (developed on Node 24).

---

## Demo mode

With no `.env` file (or placeholder values), the app automatically uses the local adapter in
`src/lib/demo.js`:

- 6 seeded tech products and 10 sample orders (completed / pending / refunded, POS / online).
- Checkout writes orders locally and decrements stock.
- Promo codes: **`POS10`** (10%), **`WELCOME15`** (15%), **`VIP20`** (20%).
- Sign in with any email/password, or use **Continue in demo mode** on `/login`.

Reset demo data by clearing these keys in DevTools → Application → Local Storage:

```
cloudpos.products.v1
cloudpos.orders.v1
cloudpos.demoUser
```

Theme and language preferences are stored in `cloudpos.theme` and `cloudpos.lang`.

---

## Connect Supabase

1. Create a Supabase project.
2. Run `supabase/migrations/001_init_pos_ecommerce.sql` in the SQL editor (or `supabase db push`).
   It creates `products`, `orders`, `order_items`, indexes, development RLS policies,
   the `decrement_stock` RPC and the 6 seeded products.
3. Copy the environment template and fill in your project values:

   ```bash
   cp .env.example .env
   ```

   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-public-key
   ```

4. Restart `npm run dev`. The top bar switches from **Demo mode** to **Live sync**.

Create an account from `/login` (or add a user in the Supabase dashboard). The RLS policies in the
migration are intentionally permissive **development** policies — tighten them before production.

---

## Routes

| Route        | Screen                                                      |
| ------------ | ----------------------------------------------------------- |
| `/`          | POS terminal (inside the app shell)                         |
| `/orders`    | Order history + receipt preview                             |
| `/inventory` | Product & stock management                                  |
| `/analytics` | Revenue, channel and stock analytics                        |
| `/store`     | Standalone online storefront                                |
| `/login`     | Split-screen sign in / create account                       |

Anything else redirects to `/`.

---

## Project structure

```
src/
├─ components/
│  ├─ ui/            # Modal, Drawer, badges, steppers, logo, toasts…
│  ├─ AppShell.jsx   # Sidebar + topbar layout and command palette wiring
│  ├─ Sidebar.jsx    # Collapsible navigation rail / mobile drawer
│  ├─ Topbar.jsx     # Search, language, theme, status, account
│  └─ ReceiptModal.jsx  # Printable QR receipt
├─ context/          # App (theme/lang/toasts) and Auth providers
├─ i18n/             # English + Arabic translation dictionaries
├─ lib/
│  ├─ supabase.js    # Client + configuration detection
│  ├─ demo.js        # LocalStorage seed data and reset
│  ├─ db.js          # Data API (products, orders, stock, totals)
│  └─ format.js      # Currency, dates, numbers, initials
├─ pages/            # POS, Store, Orders, Inventory, Analytics, Login
├─ App.jsx           # Router
├─ main.jsx          # React entry
└─ index.css         # Theme tokens, components and print styles
supabase/migrations/ # SQL schema, RLS, seeds and stock RPC
```

---

## Notes

- Currency is **SAR**; VAT is fixed at **14%** (`TAX_RATE` in `src/lib/db.js`).
- Product labels are bilingual; missing Arabic labels fall back to English only where noted.
- The receipt uses `qrcode.react` and dedicated `@media print` styles, so the browser's print dialog
  produces a thermal-friendly receipt.
- The SQL `decrement_stock` function clamps stock at zero and is granted to `anon` for the demo
  policies. In production, move stock changes behind an authenticated server-side function.
