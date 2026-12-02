import Link from "next/link";
import { ArrowRight, ListChecks, SealCheck, UserCheck, CalendarBlank } from "@phosphor-icons/react/dist/ssr";
import { getStore } from "@/lib/store";
import { ExempleMessage } from "./components/ExempleMessage";
import { dateLongue, EtiquetteCanal } from "./components/format";

export const dynamic = "force-dynamic";

export default async function Accueil() {
  const fiches = await getStore().lister({ statut: "publiee" });
  const [duJour, ...precedentes] = fiches;

  return (
    <>
      <section className="hero" aria-labelledby="titre-accueil">
        <div className="conteneur hero-grille">
          <div>
            <span className="surtitre">
              <CalendarBlank size={18} weight="bold" aria-hidden="true" />
              Une arnaque expliquée chaque jour
            </span>
            <h1 id="titre-accueil">Reconnaître les arnaques en 3 questions</h1>
            <p>Une arnaque réelle, signalée par les autorités, racontée simplement. Puis un petit quiz pour garder les bons réflexes.</p>
          </div>
          <ExempleMessage />
        </div>
      </section>

      <div className="conteneur">
        {duJour ? (
          <article className="carte carte-du-jour" aria-labelledby="titre-du-jour">
            <div className="meta">
              <EtiquetteCanal canal={duJour.canal} />
              <span>Signalée le {dateLongue(duJour.source_date)}</span>
            </div>
            <h2 id="titre-du-jour">{duJour.titre}</h2>
            <p style={{ margin: 0 }}>{duJour.accroche}</p>
            <Link href={`/fiche/${duJour.slug}`} className="bouton">
              Lire la fiche et faire le quiz
              <ArrowRight size={22} weight="bold" aria-hidden="true" />
            </Link>
          </article>
        ) : (
          <article className="carte carte-du-jour">
            <h2>Aucune fiche publiée pour le moment</h2>
            <p style={{ margin: 0 }}>Les nouvelles fiches attendent leur relecture. Revenez un peu plus tard.</p>
          </article>
        )}

        <ul className="confiance" aria-label="Pourquoi vous pouvez faire confiance à ces fiches">
          <li>
            <span className="pastille-ico"><SealCheck size={24} weight="bold" aria-hidden="true" /></span>
            <span><strong>Source officielle</strong>Chaque fiche part d’une alerte de cybermalveillance.gouv.fr.</span>
          </li>
          <li>
            <span className="pastille-ico"><UserCheck size={24} weight="bold" aria-hidden="true" /></span>
            <span><strong>Relue par une personne</strong>Rien n’est publié sans vérification humaine.</span>
          </li>
          <li>
            <span className="pastille-ico"><ListChecks size={24} weight="bold" aria-hidden="true" /></span>
            <span><strong>5 minutes suffisent</strong>Une lecture courte, puis 3 questions.</span>
          </li>
        </ul>

        {precedentes.length > 0 && (
          <section className="section" aria-labelledby="titre-precedentes">
            <h2 id="titre-precedentes">Les autres arnaques à connaître</h2>
            <div className="grille">
              {precedentes.map((f) => (
                <Link key={f.id} href={`/fiche/${f.slug}`} className="carte carte-lien">
                  <div className="meta">
                    <EtiquetteCanal canal={f.canal} />
                  </div>
                  <h3>{f.titre}</h3>
                  <p>{f.accroche}</p>
                  <span className="meta">{dateLongue(f.source_date)}</span>
                  <span className="suite" aria-hidden="true">
                    Faire le quiz <ArrowRight size={18} weight="bold" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
