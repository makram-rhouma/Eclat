import type { Metadata } from "next";
import { ResetForms } from "@/app/admin/reinitialiser/ResetForms";
import { getAdminI18n } from "@/i18n/admin";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getAdminI18n()).t.reset.title, robots: { index: false } };
}

export default async function ResetPage({ searchParams }: PageProps<"/admin/reinitialiser">) {
  return <ResetForms fromLink={(await searchParams).etape === "nouveau"} />;
}
