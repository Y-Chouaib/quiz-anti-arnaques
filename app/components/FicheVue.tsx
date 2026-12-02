import Link from "next/link";
import { ArrowLeft, Check, Lifebuoy, SealCheck, Warning } from "@phosphor-icons/react/dist/ssr";
import type { Fiche } from "@/lib/types";
import { dateLongue, EtiquetteCanal } from "./format";
import { Partager } from "./Partager";
import { Quiz } from "./Quiz";

/** Parcours en 3 étapes : comprendre → reconnaître → s'entraîner. */
export function FicheVue({ fiche }: { fiche: Fiche }) {
  return (
    <div className="conteneur etroit">
      <header className="fiche-entete">
        <Link href="/" className="fil">
          <ArrowLeft size={20} weight="bold" aria-hidden="true" />
          Toutes les arnaques
        </Link>
        <div className="meta" style={{ margin: "12px 0" }}>
          <EtiquetteCanal canal={fiche.canal} />
          <span>Signalée le {dateLongue(fiche.source_date)}</span>
        </div>
        <h1>{fiche.titre}</h1>
        <p className="accroche">{fiche.accroche}</p>
      </header>

      <nav aria-label="Étapes de la fiche">
        <ol className="etapes">
          <li><a href="#comprendre"><span className="num">1</span>Comprendre</a></li>
          <li><a href="#reconnaitre"><span className="num">2</span>Reconnaître</a></li>
          <li><a href="#entrainer"><span className="num">3</span>S’entraîner</a></li>
        </ol>
      </nav>

      <section id="comprendre" className="bloc carte recit" aria-labelledby="t-comprendre">
        <h2 id="t-comprendre" className="bloc-titre"><span className="num" aria-hidden="true">1</span>Comment ça se passe</h2>
        <p>{fiche.scenario}</p>
      </section>

      <section id="reconnaitre" className="bloc" aria-labelledby="t-reconnaitre">
        <h2 id="t-reconnaitre" className="bloc-titre"><span className="num" aria-hidden="true">2</span>Reconnaître et réagir</h2>
        <div className="deux-col">
          <div className="carte signes">
            <h3 className="sous-titre"><Warning size={24} weight="bold" aria-hidden="true" />Les signes qui doivent alerter</h3>
            <ul className="liste">
              {fiche.signes.map((s, i) => (
                <li key={i}><span className="ico" aria-hidden="true"><Warning size={18} weight="bold" /></span><span>{s}</span></li>
              ))}
            </ul>
          </div>
          <div className="carte reflexes">
            <h3 className="sous-titre"><Check size={24} weight="bold" aria-hidden="true" />Les bons réflexes</h3>
            <ul className="liste">
              {fiche.reflexes.map((s, i) => (
                <li key={i}><span className="ico" aria-hidden="true"><Check size={18} weight="bold" /></span><span>{s}</span></li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="entrainer" className="bloc" aria-labelledby="t-entrainer">
        <h2 id="t-entrainer" className="bloc-titre"><span className="num" aria-hidden="true">3</span>À vous de jouer : 3 questions</h2>
        <Quiz questions={fiche.quiz} titre={fiche.titre} />
      </section>

      {fiche.si_victime.length > 0 && (
        <section className="bloc carte victime" aria-labelledby="t-victime">
          <h2 id="t-victime">Si vous êtes déjà tombé dans le piège</h2>
          <p>Pas de honte : ces arnaques sont conçues pour tromper tout le monde. Agissez vite, dans cet ordre :</p>
          <ol className="liste">
            {fiche.si_victime.map((s, i) => (
              <li key={i}><span className="ico" aria-hidden="true">{i + 1}</span><span>{s}</span></li>
            ))}
          </ol>
        </section>
      )}

      <section className="bloc carte aide" aria-labelledby="t-aide">
        <h2 id="t-aide"><Lifebuoy size={28} weight="bold" aria-hidden="true" />Besoin d’aide ?</h2>
        <ul>
          <li><span className="numero">17Cyber</span><span>Assistance en ligne aux victimes : <a href="https://www.17cyber.gouv.fr">17cyber.gouv.fr</a></span></li>
          <li><span className="numero">33700</span><span>Transférez gratuitement un SMS suspect à ce numéro pour le signaler.</span></li>
          <li><span className="numero"><a href="tel:0805805817">0 805 805 817</a></span><span>Info Escroqueries, appel gratuit.</span></li>
        </ul>
      </section>

      <Partager titre={fiche.titre} />

      <p className="source">
        <SealCheck size={22} weight="bold" aria-hidden="true" />
        <span>
          Source : <a href={fiche.source_url} target="_blank" rel="noopener noreferrer">{fiche.source_titre}</a>, cybermalveillance.gouv.fr
          <span className="sr-only"> (s’ouvre dans un nouvel onglet)</span>
        </span>
      </p>
    </div>
  );
}
