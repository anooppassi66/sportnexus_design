import PolicyPage from "@/components/shared/PolicyPage";
import { getStorePage } from "@/lib/pageContent";
import { getTenant } from "@/lib/serverTenant";

export async function generateMetadata() {
  const [page, { tenant }] = await Promise.all([getStorePage("terms-and-conditions"), getTenant()]);
  return { title: [page.title, tenant?.name].filter(Boolean).join(" | ") };
}

export default function Page() {
  return <PolicyPage pageKey="terms-and-conditions" />;
}
