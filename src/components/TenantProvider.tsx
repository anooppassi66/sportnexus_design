"use client";
import { createContext, useContext } from "react";

// The store this page is served for, as returned by GET /customer/tenant.
export interface Tenant {
  name: string;
  slug: string;
  contact_email: string | null;
  logo: string | null;
  primary_color: string | null;
  secondary_color: string | null;
  primary_text_color: string | null;
  secondary_text_color: string | null;
  accent_color: string | null;
}

const EMPTY: Tenant = {
  name: "", slug: "", contact_email: null, logo: null,
  primary_color: null, secondary_color: null, primary_text_color: null, secondary_text_color: null, accent_color: null,
};

const TenantContext = createContext<Tenant>(EMPTY);

export function TenantProvider({ tenant, children }: { tenant: Tenant | null; children: React.ReactNode }) {
  return <TenantContext.Provider value={tenant || EMPTY}>{children}</TenantContext.Provider>;
}

export function useTenant(): Tenant {
  return useContext(TenantContext);
}
