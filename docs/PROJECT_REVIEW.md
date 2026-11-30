# Project cleanup and feature review

This copy was organized from the supplied PaperTest ZIP.

## Kept

- All active customer and admin pages, components, contexts, hooks, services, routes, controllers, middleware, and configuration files.
- Existing source images and `server/uploads/` media.
- Both npm lockfiles.
- Existing product/order implementation, including variant-aware cart and checkout data.

## Removed

- `client/src/components/customer/archive/FeaturedProducts.jsx`: not imported by the active app and contained invalid relative paths for its product image imports.
- Empty source folders that contained no files.
- Any partial `node_modules` / build output created during this review; dependencies should be installed with npm on the user's machine.

## Checks

- Backend JavaScript files passed `node --check` syntax checks.
- Local dependency installation/build could not be completed in this review environment; run `npm install` and `npm run build` in `client/` on the development PC.
- The API and variant/order flow has been exercised by the project owner in their local environment (successful order detail response showing `variant_id` and `weight`).

No database records were modified by this cleanup.

## Admin integration added in this update

- Added protected `/api/admin-management/*` endpoints for stock adjustments and movement history, supplier CRUD, admin order listing/status changes, customer listing, payment status updates/history, sales reports, and shop profile settings.
- Added React Admin routes for Stock, Suppliers, Orders, Customers, Payments, Reports, and Settings. These use the existing Axios API/token interceptor.
- Dashboard cards now load their figures from the existing dashboard stats endpoint instead of static zero values.
- Checkout stock deductions are logged as stock movements. Admin cancellation returns the ordered quantity to its selected variant/legacy stock, logs the return, and prevents reopening cancelled orders to avoid repeated stock restoration.
- The uploaded static HTML's shop profile labels (name/address/contact) were reused in the database-backed Settings form. Its separate wholesale admin screens were deliberately not merged into the PaperTest admin UI.
- Run `database/admin_management.sql` once in the `papertest` database before using these new endpoints. Existing rows are not removed.
