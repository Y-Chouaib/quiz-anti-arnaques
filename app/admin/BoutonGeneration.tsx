"use client";

import { useState, useTransition } from "react";
import { CircleNotch, Lightning } from "@phosphor-icons/react";
import type { RapportRun } from "@/lib/pipeline";
import { lancerGeneration } from "./actions";

export function BoutonGeneration() {
  const [enCours, demarrer] = useTransition();
  const [resultat, setResultat] = useState<RapportRun | { erreur: string } | null>(null);

  return (
    <div>
      <button
        className="bouton petit"
        aria-busy={enCours}
        disabled={enCours}
        onClick={() => demarrer(async () => setResultat(await lancerGeneration()))}
      >
        {enCours ? <CircleNotch className="tourne" size={20} weight="bold" aria-hidden="true" /> : <Lightning size={20} weight="fill" aria-hidden="true" />}
        {enCours ? "Génération en cours (1 à 3 min)…" : "Lancer la génération maintenant"}
      </button>
      <div role="status" aria-live="polite">
        {resultat && (
          <div className="rapport">
            {"erreur" in resultat ? (
              <strong>Erreur : {resultat.erreur}</strong>
            ) : (
              <>
                <strong>
                  {resultat.crees.length} brouillon(s) créé(s) · {resultat.ignores.length} article(s) écarté(s) ·{" "}
                  {resultat.erreurs.length} erreur(s)
                </strong>
                <ul>
                  {resultat.crees.map((c) => <li key={c.slug}>Nouveau brouillon : {c.titre}</li>)}
                  {resultat.ignores.slice(0, 8).map((c, i) => <li key={i}>Écarté : {c.titre} ({c.raison})</li>)}
                  {resultat.erreurs.map((c, i) => <li key={i}>Erreur : {c.url} ({c.message})</li>)}
                </ul>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
