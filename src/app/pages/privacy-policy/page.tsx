import PolicyPage from "@/components/shared/PolicyPage";
import { getStorePage } from "@/lib/pageContent";
import { getTenant } from "@/lib/serverTenant";

export async function generateMetadata() {
  const [page, { tenant }] = await Promise.all([getStorePage("privacy-policy"), getTenant()]);
  return { title: [page.title, tenant?.name].filter(Boolean).join(" | ") };
}

export default function Page() {
  return <PolicyPage pageKey="privacy-policy" />;
}
