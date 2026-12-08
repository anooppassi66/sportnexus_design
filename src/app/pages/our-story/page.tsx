import Link from "next/link";
import { getStorePage, parseSections } from "@/lib/pageContent";
import { getTenant } from "@/lib/serverTenant";

// A heading written as "1981 — Humble Beginnings" shows "1981" in the timeline's left column.
function splitLabel(heading: string) {
  const m = heading.match(/^(.{1,12}?)\s+[—–-]\s+(.+)$/);
  return m ? { label: m[1], heading: m[2] } : { label: "", heading };
}

export async function generateMetadata() {
  const [page, { tenant }] = await Promise.all([getStorePage("our-story"), getTenant()]);
  return { title: [page.title, tenant?.name].filter(Boolean).join(" | ") };
}

export default async function OurStoryPage() {
  const [page, { tenant }] = await Promise.all([getStorePage("our-story"), getTenant()]);
  const sections = parseSections(page.content).map(s => ({ ...s, ...splitLabel(s.heading) }));

  return (
    <main className="bg-[#0f0f0f] min-h-screen">
      {/* Breadcrumb */}
      <div className="bg-[#111] border-b border-white/5">
        <div className="max-w-[1440px] mx-auto px-4 md:px-[42px] py-3">
          <nav className="flex items-center gap-2 text-[12px] text-white/30">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <span>/</span>
            <span className="text-white/50">Our Story</span>
          </nav>
        </div>
      </div>

      {/* Hero */}
      <section className="relative py-20 md:py-28 overflow-hidden border-b border-white/5">
        <div className="absolute inset-0 opacity-20"
          style={{ background: "radial-gradient(ellipse 60% 80% at 20% 50%, rgb(var(--brand-primary)) 0%, transparent 65%)" }} />
        <div className="relative max-w-[800px] mx-auto px-4 md:px-[42px]">
          <p className="text-brand-accent text-[11px] tracking-[3px] uppercase font-semibold mb-4">{tenant?.name}</p>
          <h1 className="text-white text-[40px] md:text-[64px] font-bold tracking-tight leading-none mb-6">
            {page.title}
          </h1>
          {page.subtitle && (
            <p className="text-white/50 text-[16px] leading-relaxed max-w-[520px]">{page.subtitle}</p>
          )}
        </div>
      </section>

      {/* Timeline */}
      <section className="max-w-[800px] mx-auto px-4 md:px-[42px] py-16 md:py-24">
        {sections.length === 0 ? (
          <p className="text-center text-white/40 text-[14px]">This page hasn&apos;t been written yet.</p>
        ) : (
          <div className="relative">
            {/* Vertical line */}
            <div className="absolute left-[52px] top-0 bottom-0 w-px bg-white/5 hidden md:block" />

            <div className="space-y-16 md:space-y-20">
              {sections.map((entry, i) => (
                <div key={i} className="md:flex gap-10 items-start group">
                  {/* Label (e.g. year) */}
                  <div className="flex-shrink-0 md:w-[104px] mb-4 md:mb-0 flex md:block items-center gap-3 relative">
                    <div className="hidden md:block absolute left-1/2 -translate-x-1/2 z-10 w-3 h-3 rounded-full bg-brand-primary" style={{ marginTop: "-21px" }} />
                    <span className="text-brand-accent text-[28px] md:text-[32px] font-bold leading-none tabular-nums">
                      {entry.label}
                    </span>
                  </div>
                  {/* Content */}
                  <div className="flex-1 pb-0">
                    {entry.heading && (
                      <h2 className="text-white text-[20px] md:text-[24px] font-bold mb-3 leading-snug">
                        {entry.heading}
                      </h2>
                    )}
                    <p className="text-white/55 text-[15px] leading-[1.85] whitespace-pre-line">
                      {entry.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Bottom CTA */}
      <section className="border-t border-white/5 bg-[#111]">
        <div className="max-w-[800px] mx-auto px-4 md:px-[42px] py-14 md:py-20 text-center">
          <p className="text-brand-accent text-[11px] tracking-[3px] uppercase font-semibold mb-4">{tenant?.name}</p>
          <h2 className="text-white text-[28px] md:text-[38px] font-bold mb-5 leading-tight">
            Come and see us
          </h2>
          <p className="text-white/40 text-[14px] mb-8 max-w-[420px] mx-auto leading-relaxed">
            Visit us in store or shop online.
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link href="/stores" className="px-6 py-3 bg-brand-primary hover:bg-brand-primary-dark text-brand-on-primary text-[13px] font-semibold rounded-lg transition-colors">
              Find a Store
            </Link>
            <Link href="/products" className="px-6 py-3 border border-white/15 hover:border-white/30 text-white text-[13px] font-semibold rounded-lg transition-colors">
              Shop Now
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
