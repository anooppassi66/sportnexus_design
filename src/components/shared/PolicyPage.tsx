import Link from "next/link";
import { getStorePage, parseSections } from "@/lib/pageContent";
import { getTenant } from "@/lib/serverTenant";

// Layout for the policy pages (Privacy Policy, Terms & Conditions). The wording comes
// from the store's own page in Admin > Store Pages.
export default async function PolicyPage({ pageKey }: { pageKey: string }) {
  const [page, { tenant }] = await Promise.all([getStorePage(pageKey), getTenant()]);
  const sections = parseSections(page.content);
  const updated = page.updated_at
    ? new Date(page.updated_at).toLocaleDateString("en-AU", { month: "long", year: "numeric" })
    : null;

  return (
    <div className="bg-[#f4f4f4] min-h-screen">
      {/* Header */}
      <div className="bg-black">
        <div className="max-w-[1440px] mx-auto px-4 md:px-10 py-3 text-[11px] text-[#888] flex items-center gap-2">
          <Link href="/" className="hover:text-brand-accent">Home</Link>
          <span>/</span>
          <span className="text-white">{page.title}</span>
        </div>
        <div className="max-w-[1440px] mx-auto px-4 md:px-10 pb-8 pt-4">
          <h1 className="text-white text-[28px] md:text-[36px] font-semibold uppercase tracking-[0.5px]">{page.title}</h1>
          {updated && <p className="text-[#888] text-[13px] mt-2">Last updated: {updated}</p>}
        </div>
      </div>

      <div className="max-w-[860px] mx-auto px-4 md:px-10 py-10">
        {page.subtitle && (
          <div className="bg-brand-primary/5 border border-brand-accent/30 rounded-[4px] px-5 py-4 mb-8 text-[13px] text-[#666]">
            {page.subtitle}
          </div>
        )}

        {sections.length === 0 ? (
          <p className="text-center text-[13px] text-[#888] py-10">This page hasn&apos;t been written yet.</p>
        ) : (
          <>
            {sections.length > 1 && (
              <div className="bg-white rounded-[4px] border border-[#e8e8e8] px-6 py-5 mb-8">
                <h2 className="text-[13px] font-semibold text-[#1e1e21] uppercase tracking-wide mb-3">Contents</h2>
                <ol className="space-y-1">
                  {sections.filter(s => s.heading).map((s, i) => (
                    <li key={i}>
                      <a href={`#section-${i}`} className="text-[12px] text-brand-accent hover:underline">{s.heading}</a>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            <div className="space-y-6">
              {sections.map((s, i) => (
                <div key={i} id={`section-${i}`} className="bg-white rounded-[4px] border border-[#e8e8e8] px-6 py-5">
                  {s.heading && <h2 className="text-[15px] font-semibold text-[#1e1e21] mb-3">{s.heading}</h2>}
                  <p className="text-[13px] text-[#555] leading-relaxed whitespace-pre-line">{s.body}</p>
                </div>
              ))}
            </div>
          </>
        )}

        {tenant?.contact_email && (
          <div className="mt-10 text-center text-[12px] text-[#aaa]">
            Questions? Email us at{" "}
            <a href={`mailto:${tenant.contact_email}`} className="text-brand-accent hover:underline">{tenant.contact_email}</a>
          </div>
        )}
      </div>
    </div>
  );
}
