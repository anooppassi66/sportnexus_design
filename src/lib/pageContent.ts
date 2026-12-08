import { serverTenantHeaders } from "@/lib/serverTenant";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api";

export interface StorePage { title: string; subtitle: string; content: string; updated_at: string | null; }
export interface PageSection { heading: string; body: string; }

// A page the store wrote under Admin > Store Pages (empty, with a default title, if not written yet)
export async function getStorePage(key: string): Promise<StorePage> {
  try {
    const res = await fetch(`${API}/customer/pages/${key}`, { headers: serverTenantHeaders(), cache: "no-store" });
    if (res.ok) return res.json();
  } catch { /* fall through */ }
  return { title: "", subtitle: "", content: "", updated_at: null };
}

// Page content is plain text: a line starting with "## " begins a section, and the lines
// below it (until the next heading) are its body. Text before the first heading becomes
// a section without a heading.
export function parseSections(content: string): PageSection[] {
  const sections: PageSection[] = [];
  let current: PageSection | null = null;
  for (const line of content.split("\n")) {
    if (line.startsWith("## ")) {
      current = { heading: line.slice(3).trim(), body: "" };
      sections.push(current);
    } else if (current) {
      current.body += line + "\n";
    } else if (line.trim()) {
      current = { heading: "", body: line + "\n" };
      sections.push(current);
    }
  }
  return sections.map(s => ({ ...s, body: s.body.trim() }));
}
