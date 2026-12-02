import { notFound } from "next/navigation";
import { getStore } from "@/lib/store";
import { FicheVue } from "../../components/FicheVue";

export const dynamic = "force-dynamic";

export default async function PageFiche({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const fiche = await getStore().parSlug(slug);
  if (!fiche || fiche.statut !== "publiee") notFound();
  return <FicheVue fiche={fiche} />;
}
