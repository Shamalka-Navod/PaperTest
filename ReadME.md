# Peper Taste / PaperTest

Full-stack online store for spices and homemade foods.

## Project structure

- `client/` — React, Vite, Tailwind CSS customer and admin UI
- `server/` — Express REST API, authentication, product/order controllers
- `database/` — database migration and setup notes
- `docs/` — project maintenance notes

## Requirements

- Node.js 22.12+ (Node 22 LTS recommended)
- npm
- MySQL or MariaDB

## Run locally

### 1. Configure the database

Create a database named `papertest`, then import your existing project schema/data. For an existing database that already has product variants and order item variant columns, do not run duplicate `ALTER TABLE` statements. See `database/product_weight_variants.sql` for the variant schema/migration.

### 2. Configure server environment

Copy `server/.env.example` to `server/.env` and update the database credentials and `JWT_SECRET`. Do not commit `.env` or share it publicly.

### 3. Start the backend

```bash
cd server
npm install
npm run dev
```

Backend base URL: `http://localhost:5000`

### 4. Start the frontend (in a second terminal)

```bash
cd client
npm install
npm run dev
```

Vite normally serves the frontend at `http://localhost:5173`.

## Product weight variants

Product variants are managed by the admin product page. Supported weights are `50g`, `100g`, `250g`, `500g`, and `1kg`. Each variant has its own regular price, discount price, stock, and active/inactive status. Customer selections are carried through cart, checkout, order items, and order details.

Legacy products without variants remain supported.

## Important data safety

- Keep a backup of the `papertest` database before applying schema changes.
- Keep the contents of `server/uploads/`; these are product/category/profile media used by the project.
- Do not delete database rows or uploaded media when cleaning source code.
- Never include `server/.env` in a ZIP or public repository.

## Admin database integration (additional modules)

The Admin sidebar now has database-backed Stock, Suppliers, Orders, Customers, Payments, Reports and Settings pages. Products and Categories remain on their existing controllers/routes.

Before using these pages, open phpMyAdmin/MySQL and run:

```sql
SOURCE path/to/PaperTest/database/admin_management.sql;
```

Or open `database/admin_management.sql` in phpMyAdmin and execute it. It creates the supplier, stock movement, payment-status history and shop-settings tables without deleting current records. The order checkout records stock movements, and cancelling an order restores its stock once. Cancelled orders are intentionally not reopenable to avoid duplicate stock restoration.

### Shop profile from the uploaded HTML

The React Admin **Settings** page reuses the static HTML's shop profile fields: Shop Name, Shop Address, Shop Contact, plus an invoice footer. These are persisted in MySQL (`shop_settings`) rather than only in browser localStorage. The old standalone HTML's separate wholesale admin modules (its own product/invoice/finance/sales-rep/packaging administration) are not copied into the PaperTest Admin Panel, so the website does not get duplicate admin systems.

### API modules

All `/api/admin-management/*` endpoints require a valid Admin JWT. The page sections use the existing `client/src/services/api.js` Axios instance and token interceptor.
