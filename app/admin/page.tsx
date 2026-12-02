import Link from "next/link";
import { ArrowUUpLeft, Eye, PaperPlaneTilt, Prohibit } from "@phosphor-icons/react/dist/ssr";
import { MODELE } from "@/lib/generate";
import { getStore, modeStockage } from "@/lib/store";
import type { Statut } from "@/lib/types";
import { dateLongue, EtiquetteCanal } from "../components/format";
import { changerStatut } from "./actions";
import { BoutonGeneration } from "./BoutonGeneration";

export const dynamic = "force-dynamic";

const LIBELLE_STATUT: Record<Statut, string> = { brouillon: "À relire", publiee: "Publiée", rejetee: "Rejetée" };
const FILTRES: { v: Statut | "toutes"; label: string }[] = [
  { v: "brouillon", label: "À relire" },
  { v: "publiee", label: "Publiées" },
  { v: "rejetee", label: "Rejetées" },
  { v: "toutes", label: "Toutes" },
];

export default async function Admin({ searchParams }: { searchParams: Promise<{ statut?: string }> }) {
  const { statut: brut } = await searchParams;
  const filtre = (FILTRES.find((f) => f.v === brut)?.v ?? "brouillon") as Statut | "toutes";
  const fiches = await getStore().lister();
  const compte = (s: Statut) => fiches.filter((f) => f.statut === s).length;
  const visibles = filtre === "toutes" ? fiches : fiches.filter((f) => f.statut === filtre);

  return (
    <div className="conteneur admin">
      <div style={{ padding: "32px 0 8px" }}>
        <h1>Espace équipe : relecture des fiches</h1>
        <p>
          Chaque matin, le pipeline lit les flux de cybermalveillance.gouv.fr, écarte les sujets qui ne concernent pas les
          particuliers, puis génère une fiche et un quiz en <strong>brouillon</strong>. Rien n’est publié sans validation humaine.
        </p>
      </div>

      <div className="stats">
        <div className="carte"><b>{compte("brouillon")}</b>à relire</div>
        <div className="carte"><b>{compte("publiee")}</b>publiées</div>
        <div className="carte"><b>{compte("rejetee")}</b>rejetées</div>
        <div className="carte"><b style={{ fontSize: "1.05rem" }}>{modeStockage()}</b>{MODELE}</div>
      </div>

      <BoutonGeneration />

      <nav className="filtres" aria-label="Filtrer les fiches">
        {FILTRES.map((f) => (
          <Link key={f.v} href={`/admin?statut=${f.v}`} aria-current={filtre === f.v ? "page" : undefined}>
            {f.label}{f.v !== "toutes" && ` (${compte(f.v)})`}
          </Link>
        ))}
      </nav>

      {visibles.length === 0 && <p className="carte vide">Aucune fiche dans cette catégorie.</p>}

      {visibles.map((f) => (
        <article key={f.id} className="carte ligne-fiche" aria-labelledby={`t-${f.id}`}>
          <div>
            <div className="meta">
              <span className={`statut statut-${f.statut}`}>{LIBELLE_STATUT[f.statut]}</span>
              <EtiquetteCanal canal={f.canal} />
              <span>{dateLongue(f.source_date)}</span>
            </div>
            <h2 id={`t-${f.id}`} style={{ fontSize: "1.1rem", margin: "8px 0 4px" }}>{f.titre}</h2>
            <p className="source-admin">
              Source : <a href={f.source_url} target="_blank" rel="noopener noreferrer">{f.source_titre}</a>
              <span> · rédigée par {f.modele}</span>
            </p>
          </div>
          <div className="actions">
            <Link className="bouton petit secondaire" href={`/admin/apercu/${f.slug}`}>
              <Eye size={20} weight="bold" aria-hidden="true" />Relire
            </Link>
            {f.statut !== "publiee" && (
              <form action={changerStatut.bind(null, f.id, "publiee")}>
                <button className="bouton petit"><PaperPlaneTilt size={20} weight="bold" aria-hidden="true" />Publier</button>
              </form>
            )}
            {f.statut !== "rejetee" && (
              <form action={changerStatut.bind(null, f.id, "rejetee")}>
                <button className="bouton petit danger"><Prohibit size={20} weight="bold" aria-hidden="true" />Rejeter</button>
              </form>
            )}
            {f.statut !== "brouillon" && (
              <form action={changerStatut.bind(null, f.id, "brouillon")}>
                <button className="bouton petit secondaire"><ArrowUUpLeft size={20} weight="bold" aria-hidden="true" />Repasser en brouillon</button>
              </form>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
