import type { Metadata } from "next";
import "./globals.css";
import AnnouncementBar from "@/components/layout/AnnouncementBar";
import Navigation from "@/components/layout/Navigation";
import Footer from "@/components/layout/Footer";
import { TenantProvider, type Tenant } from "@/components/TenantProvider";
import { getTenant, getMenu } from "@/lib/serverTenant";

// Relative luminance of "#rrggbb", 0 (black) to 1 (white).
function luminance(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return (0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
}

// "#f69a39" -> "246 154 57", the form the Tailwind brand colours expect (see globals.css).
// `scale` below 1 darkens the colour, for hover states.
function rgb(hex: string, scale = 1) {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255].map(c => Math.round(c * scale)).join(" ");
}

// The store's colours from Settings > Branding; unset ones keep the defaults in globals.css.
function brandStyle(tenant?: Tenant) {
  const style: Record<string, string> = {};
  if (tenant?.primary_color) {
    style["--brand-primary"] = rgb(tenant.primary_color);
    style["--brand-primary-dark"] = rgb(tenant.primary_color, 0.88);
  }
  if (tenant?.secondary_color) {
    style["--brand-secondary"] = rgb(tenant.secondary_color);
    // Coloured text in the header & footer: the primary colour on a dark header, the link colour on a light one.
    style["--brand-accent-on-secondary"] = luminance(tenant.secondary_color) < 0.5 ? "var(--brand-primary)" : "var(--brand-link)";
  }
  if (tenant?.accent_color) style["--brand-link"] = rgb(tenant.accent_color);
  if (tenant?.primary_text_color) style["--brand-on-primary"] = rgb(tenant.primary_text_color);
  if (tenant?.secondary_text_color) style["--brand-on-secondary"] = rgb(tenant.secondary_text_color);
  return style as React.CSSProperties;
}

export async function generateMetadata(): Promise<Metadata> {
  const { tenant } = await getTenant();
  return {
    title: tenant?.name || "PAPAS Willow Cricket Store",
    description: "Premium cricket equipment – bats, shoes, protective gear, clothing and more from the most trusted names in the game.",
    keywords: "cricket bats, cricket shoes, batting pads, batting gloves, cricket helmets, cricket equipment",
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [{ tenant, code }, menu] = await Promise.all([getTenant(), getMenu()]);
  const unavailable = code === "TENANT_NOT_FOUND" || code === "TENANT_SUSPENDED";

  return (
    <html lang="en" style={brandStyle(tenant)}>
      <head>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css" />
      </head>
      <body className="font-sans antialiased bg-white text-[#1e1e21]">
        {unavailable ? (
          <main className="min-h-screen flex flex-col items-center justify-center text-center px-4">
            <h1 className="text-2xl font-semibold mb-2">
              {code === "TENANT_NOT_FOUND" ? "Store not found" : "This store is currently unavailable"}
            </h1>
            <p className="text-gray-500 text-sm">
              {code === "TENANT_NOT_FOUND" ? "Please check the address and try again." : "Please check back later."}
            </p>
          </main>
        ) : (
          <TenantProvider tenant={tenant || null}>
            <AnnouncementBar />
            <Navigation menu={menu} />
            {children}
            <Footer />
          </TenantProvider>
        )}
      </body>
    </html>
  );
}
