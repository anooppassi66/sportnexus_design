import { headers } from "next/headers";
import type { Tenant } from "@/components/TenantProvider";
import type { NavMenuItem } from "@/components/layout/Navigation";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api";

// Server components call the API on the visitor's behalf, so they forward the host the
// visitor is on (<slug>.<platform domain>); the API uses it to pick the tenant.
export function serverTenantHeaders(): Record<string, string> {
  const h = headers();
  return { "X-Tenant-Host": h.get("x-forwarded-host") || h.get("host") || "" };
}

// Which store this host belongs to. `code` is set when the API refuses the host:
// TENANT_NOT_FOUND (no such sub-domain) or TENANT_SUSPENDED.
// Not cached: Next only caches 200 responses, so a cached answer would hide a suspension.
export async function getTenant(): Promise<{ tenant?: Tenant; code?: string }> {
  try {
    const res = await fetch(`${API}/customer/tenant`, { headers: serverTenantHeaders(), cache: "no-store" });
    const data = await res.json();
    return res.ok ? { tenant: data } : { code: data.code };
  } catch { return {}; }
}

// The store's category bar: its active Admin > Mega Menu items, in order.
// Not cached, so the admin's edits show on the next page load.
export async function getMenu(): Promise<NavMenuItem[]> {
  try {
    const res = await fetch(`${API}/mega-menu`, { headers: serverTenantHeaders(), cache: "no-store" });
    if (!res.ok) return [];
    const items: NavMenuItem[] = await res.json();
    return items.filter(item => item.is_active);
  } catch { return []; }
}
