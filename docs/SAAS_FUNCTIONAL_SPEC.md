# Papas Platform: Multi-Tenant SaaS Functional Specification

Status: Draft v0.1
Scope: Convert the single-store Papas Willow system (storefront + admin panel + backend API + MySQL) into a platform that can be sold to multiple vendors, each served on their own sub-domain.

---

## 1. Goals

1. A vendor can be onboarded by us in minutes, with no code deployment per vendor.
2. Each vendor gets their own storefront and admin panel at `<vendor>.<platform-domain>`.
3. All vendor data lives in **our** database, strictly isolated per vendor.
4. We (platform owner) can manage, suspend, and monitor all vendors from one place.

### Non-goals (v1)
- Vendor self-signup and online payment of subscriptions (we create accounts manually).
- Vendors running their own servers (on-premise deployment).
- Custom code per vendor.

---

## 2. Terminology

| Term | Meaning |
|---|---|
| Platform | The whole system we own and host |
| Tenant / Vendor | A business that buys the software (e.g. Papas Willow) |
| Super Admin | Our staff, manage all tenants |
| Vendor Admin | The tenant's owner/staff, log in to the admin panel |
| Store (existing `stores` table) | A physical branch/outlet *inside* a tenant. Not the same as a tenant |
| Customer | End shopper on a tenant's storefront |

> Naming note: the existing code uses "store" for branches. To avoid confusion, the new top-level entity is called **tenant** in code and DB, and **vendor** in the UI.

---

## 3. Users and Roles

| Role | Where they log in | Can do |
|---|---|---|
| Super Admin | `admin.<platform-domain>` (platform console) | Create/edit/suspend tenants, assign plans, view usage, impersonate a tenant admin for support |
| Vendor Admin | `<tenant>.<platform-domain>/admin` | Everything in today's admin panel, only for their own tenant |
| Store User (branch) | Same tenant sub-domain, store login | Existing store-login behaviour, scoped to their tenant |
| Customer | `<tenant>.<platform-domain>` | Browse, order, track, pay on that tenant's storefront |

A user account belongs to exactly one tenant (Super Admins belong to none).

---

## 4. Tenancy Model

**Decision: shared database, shared schema, `tenant_id` on every tenant-owned table.**

Rationale: simplest to operate and back up, cheapest per vendor, one migration path. Isolation is enforced in the API layer (see 4.2).

Alternatives considered:
- Database per tenant: strongest isolation, but migrations and connection pooling scale poorly. Reconsider only for enterprise customers with contractual isolation needs.
- Schema per tenant: MySQL treats schemas as databases, so this is the same as above.

### 4.1 Data changes

New platform-level tables:

| Table | Purpose |
|---|---|
| `tenants` | id, name, slug (sub-domain), status (`trial/active/suspended/cancelled`), plan_id, owner_email, created_at, trial_ends_at |
| `tenant_domains` | tenant_id, domain, is_primary, verified (supports custom domains later) |
| `plans` | name, limits (max products, max stores, max admin users, storage MB), price |
| `super_admins` | Platform staff accounts |

`tenant_id` (NOT NULL, indexed, part of composite unique keys) added to every business table, including: users/admins, `stores`, brands, categories, mega-menu, banners, `products`, `product_variants`, purchase tables, `inventory`, `product_sale`, `product_service`, `profit_loss`, orders, customers, payment records, and uploaded-file metadata.

`settings` currently holds a single row (the margin). It becomes **one row per tenant**.

Unique constraints that are global today (e.g. admin email, product SKU/slug, category slug) become unique **per tenant**: `UNIQUE(tenant_id, slug)`.

### 4.2 Isolation rules (must-haves)
1. Tenant is resolved once per request in middleware, from the sub-domain (customers) or from the JWT (admin). It is never taken from a request body or query string.
2. Every query on a tenant table includes `tenant_id = ?`. Routes use a shared query helper so this cannot be forgotten per route.
3. JWTs carry `tenant_id`. A token issued for tenant A is rejected on tenant B's sub-domain.
4. Foreign keys are validated within the tenant (e.g. a product cannot reference another tenant's category).
5. Automated test: create two tenants, assert that every list/get/update/delete endpoint returns nothing or 404 for the other tenant's IDs.

---

## 5. Sub-domain Handling

### 5.1 Behaviour
- Each tenant has a unique `slug`: lowercase letters, digits, hyphens, 3-30 chars, not in a reserved list (`admin`, `api`, `www`, `app`, `mail`, `static`, `support`, ...).
- `https://<slug>.<platform-domain>` serves that tenant's storefront.
- `https://<slug>.<platform-domain>/admin` serves that tenant's admin panel.
- Unknown sub-domain: friendly "store not found" page (HTTP 404).
- Suspended or cancelled tenant: "this store is unavailable" page (HTTP 503) for customers; the vendor admin sees a billing/contact message.

### 5.2 Technical approach
- DNS: one wildcard record `*.<platform-domain>` to our server.
- TLS: wildcard certificate (Let's Encrypt DNS-01 or similar).
- Reverse proxy (Nginx) forwards the `Host` header to Next.js and the API.
- Next.js middleware reads `Host`, extracts the slug, and passes it as a header; the API verifies the tenant from that same host.
- Local development: `*.localhost` works in modern browsers (e.g. `papas.localhost:4004`).

### 5.3 Future: custom domains
A vendor may map `www.theirshop.com` via `tenant_domains` (CNAME + verification + automatic certificate). Out of scope for v1, but the resolver looks up `tenant_domains` first so this is an addition, not a rewrite.

---

## 6. Functional Requirements

### 6.1 Platform console (Super Admin)
| ID | Requirement |
|---|---|
| P-1 | Log in with a separate Super Admin account |
| P-2 | Create a tenant: vendor name, slug (availability check), owner name/email, plan, trial length |
| P-3 | On creation, system seeds the tenant: default settings row, first Vendor Admin with a temporary password (emailed, forced change at first login), empty catalogue |
| P-4 | List/search tenants with status, plan, created date, last activity, product and order counts |
| P-5 | Edit tenant details and change plan |
| P-6 | Suspend / reactivate / cancel a tenant (immediate effect on all sessions) |
| P-7 | "Login as" a tenant admin for support, with an audit log entry |
| P-8 | View usage versus plan limits (products, stores, users, storage) |
| P-9 | Audit log of all platform actions |
| P-10 | Export all of one tenant's data (for offboarding / legal requests) and delete it on request |

### 6.2 Vendor admin panel (existing features, tenant-scoped)
| ID | Requirement |
|---|---|
| V-1 | All existing modules (brands, categories, mega-menu, banners, products/variants, stores, purchases, inventory, sales, service orders, profit & loss, settings) operate only on the logged-in tenant's data |
| V-2 | Login is per tenant: same email may exist in two tenants as separate accounts |
| V-3 | Plan limits are enforced with a clear message (e.g. "Product limit reached, upgrade your plan") |
| V-4 | Branding settings: logo, favicon, brand colours, store name, contact details, announcement bar text, footer content, social links |
| V-5 | Manage additional admin users up to the plan limit |
| V-6 | Payment gateway keys and shipping settings are stored per tenant (encrypted at rest) |

### 6.3 Customer storefront
| ID | Requirement |
|---|---|
| S-1 | All content (products, menu, banners, categories, announcement bar, footer) is loaded from the API for the sub-domain's tenant. The static mock data in `src/lib/data.ts` is removed |
| S-2 | Theme: brand colours, logo, and name come from tenant settings (CSS variables replace the hardcoded `brand-orange` / `brand-black` values) |
| S-3 | Cart, checkout, payment and order tracking work per tenant, using that tenant's payment credentials |
| S-4 | Customer accounts are per tenant; the same email on two storefronts is two separate accounts |
| S-5 | Page titles, meta tags and sitemap are per tenant, and each sub-domain has its own `robots.txt` and `sitemap.xml` |

### 6.4 Tenant lifecycle

```
 (created) -> trial -> active -> suspended -> active
                          \          \
                           \          -> cancelled -> data deleted (after retention period)
                            -> cancelled
```

- Trial expiry without activation moves the tenant to `suspended`.
- Cancelled tenants keep their data for a retention period (proposed 30 days) and can then be purged.

### 6.5 File uploads
- Files are stored under `uploads/<tenant_id>/<subdir>/...` and served only via that tenant's host.
- Storage use is tracked per tenant against the plan limit.
- Later: move to object storage (S3-compatible) with per-tenant prefixes.

### 6.6 Transactional email / notifications
Order and account emails use the tenant's name and logo, and send from a platform address with the tenant's name as display name. Custom SMTP per tenant is a later option.

---

## 7. Migration of the Existing Papas Willow Data

1. Back up `papas_admin_db`.
2. Create the `tenants` row for Papas Willow (slug e.g. `papas`).
3. Add `tenant_id` columns, back-fill with that tenant's id, then set NOT NULL and add indexes and composite unique keys.
4. Move existing uploads into `uploads/<tenant_id>/`, and update stored paths.
5. Verify record counts before and after; run the isolation tests.
6. Update `schema.sql` so new installs create the multi-tenant schema.

---

## 8. Non-Functional Requirements

| Area | Requirement |
|---|---|
| Security | No cross-tenant access (see 4.2); passwords hashed (existing bcrypt); secrets and gateway keys encrypted; rate limiting on login per tenant and IP; the per-tenant JWT secret or a `tenant_id` claim verified on every request |
| Performance | Composite indexes starting with `tenant_id`; tenant lookup cached in memory (short TTL) so a request does not cost an extra query |
| Reliability | Daily DB backups; ability to restore a single tenant's data from a backup |
| Scalability | Stateless API so it can run multiple instances; the DB can move to a managed or read-replica setup later |
| Observability | Logs include `tenant_id`; error and usage metrics per tenant |
| Compliance | Data export and deletion per tenant; terms and privacy policy pages per tenant |
| Branding | No Papas-specific text or assets in shared code; defaults are neutral |

---

## 9. Plans (proposed, to be confirmed)

| | Starter | Growth | Pro |
|---|---|---|---|
| Products | 100 | 1,000 | Unlimited |
| Branches (stores) | 1 | 5 | Unlimited |
| Admin users | 2 | 10 | Unlimited |
| Storage | 1 GB | 10 GB | 50 GB |
| Custom domain | No | Yes | Yes |

Pricing and billing integration (Stripe/Razorpay subscriptions) is a later phase; in v1 plans are assigned manually and limits are enforced by the app.

---

## 10. Suggested Delivery Phases

| Phase | Deliverable | Done when |
|---|---|---|
| 1. Foundation | `tenants` table, `tenant_id` migration, tenant resolver middleware, JWT with tenant, query helper, isolation tests | Existing admin works unchanged for Papas, and two test tenants cannot see each other's data |
| 2. Sub-domains | Wildcard DNS/TLS, Nginx config, Next.js host-based resolution on storefront and admin, not-found/suspended pages | `papas.<domain>` and `test.<domain>` show different stores |
| 3. Platform console | Super Admin login, tenant CRUD, seed-on-create, suspend/reactivate, impersonation, audit log | A new vendor can be created and logged into within minutes |
| 4. Storefront on live data | Remove mock data, connect storefront to the API, theme from settings | Storefront for a new tenant is fully driven by its own admin data |
| 5. Limits and branding | Plan limits, branding settings, per-tenant payment keys and email | Starter plan limits are enforced and branding changes apply live |
| 6. Hardening | Export/delete tenant, backups/restore drill, rate limits, load test | Checklist in section 8 is satisfied |
| Later | Self-signup, subscription billing, custom domains, object storage | |

---

## 11. Open Questions (need your decision)

1. **Platform domain**: which domain will the sub-domains sit under? (Needed for DNS/TLS and email.)
2. **Admin location**: should the vendor admin be at `<tenant>.<domain>/admin` (one app, simpler) or a separate `<tenant>-admin.<domain>`? This spec assumes `/admin` on the same host. Note the admin is a separate Next.js app (`papas_admin`) today, so a proxy rule or a merge is needed.
3. **Isolation level**: is shared-database acceptable for all vendors, or will some require a dedicated DB?
4. **Payments**: does each vendor use their own gateway account (assumed), or do we collect money and pay out to them?
5. **Vendor type**: are all vendors cricket/sports retailers (so the product model stays as is), or any retail business (needs a more generic catalogue and attributes)?
6. **Branch stores and store logins**: keep as is inside each tenant (assumed)?
7. **Billing**: manual invoicing for v1 (assumed), or automated subscriptions from the start?
8. **Hosting**: single server for now (current setup) or cloud with managed MySQL?
9. **Data retention**: is 30 days after cancellation acceptable?
10. **Languages/currency/tax**: per-tenant currency and tax rules needed in v1?

---

## 12. Impact on Existing Code (summary)

| Area | Change |
|---|---|
| `papas_admin_backend` | Tenant middleware; every route's SQL gets `tenant_id`; new `tenants`, `plans`, `super_admins` routes; tenant-scoped upload middleware; limit checks |
| `papas_admin` | Send tenant via host; platform console section for Super Admin; branding and settings pages; handle suspended state |
| `papas_design` (storefront) | Host-based tenant resolution; fetch from API instead of `src/lib/data.ts`; theme variables; per-tenant metadata |
| Database | Migration per section 7; updated `schema.sql` |
| Infra | Wildcard DNS and TLS; Nginx host routing; env config for platform domain |

Note: `papas_design/src/` is root-owned in the current environment, so storefront changes will need that permission fixed first.
