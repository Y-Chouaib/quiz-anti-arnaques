import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Eye, PaperPlaneTilt, Prohibit } from "@phosphor-icons/react/dist/ssr";
import { getStore } from "@/lib/store";
import { FicheVue } from "../../../components/FicheVue";
import { changerStatut } from "../../actions";

export const dynamic = "force-dynamic";

export default async function Apercu({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const fiche = await getStore().parSlug(slug);
  if (!fiche) notFound();

  return (
    <>
      <div className="bandeau-apercu">
        <div className="conteneur">
          <span>
            <strong><Eye size={20} weight="bold" aria-hidden="true" />Aperçu ({fiche.statut})</strong>{" "}
            Vérifiez chaque affirmation avec la source avant de publier.
          </span>
          <span className="actions">
            <Link className="bouton petit secondaire" href="/admin"><ArrowLeft size={20} weight="bold" aria-hidden="true" />Retour</Link>
            {fiche.statut !== "rejetee" && (
              <form action={changerStatut.bind(null, fiche.id, "rejetee")}>
                <button className="bouton petit danger"><Prohibit size={20} weight="bold" aria-hidden="true" />Rejeter</button>
              </form>
            )}
            {fiche.statut !== "publiee" && (
              <form action={changerStatut.bind(null, fiche.id, "publiee")}>
                <button className="bouton petit"><PaperPlaneTilt size={20} weight="bold" aria-hidden="true" />Publier</button>
              </form>
            )}
          </span>
        </div>
      </div>
      <FicheVue fiche={fiche} />
    </>
  );
}
