"use client";
import { useTenant } from "@/components/TenantProvider";
import { UPLOADS } from "@/lib/customerApi";

// The store's logo from Settings > Branding, or its name when no logo has been uploaded.
export default function StoreLogo({ className, textClassName = "text-brand-on-secondary font-bold text-xl tracking-wide" }: {
  className: string;
  textClassName?: string;
}) {
  const { name, logo } = useTenant();
  if (!logo) return <span className={textClassName}>{name}</span>;
  // Plain <img>: tenant logos come in any aspect ratio, so there are no fixed dimensions for next/image.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`${UPLOADS}${logo}`} alt={name} className={className} />;
}
