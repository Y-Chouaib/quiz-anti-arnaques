"use client";

import { useState } from "react";
import { Check, ShareNetwork } from "@phosphor-icons/react";

/** Le meilleur rempart, ce sont les proches : partage natif du téléphone, sinon copie du lien. */
export function Partager({ titre }: { titre: string }) {
  const [copie, setCopie] = useState(false);

  async function partager() {
    const url = window.location.href;
    const texte = `Fais attention à cette arnaque : ${titre}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: titre, text: texte, url });
        return;
      }
      await navigator.clipboard.writeText(`${texte}\n${url}`);
      setCopie(true);
      setTimeout(() => setCopie(false), 4000);
    } catch {
      /* partage annulé par l'utilisateur : rien à faire */
    }
  }

  return (
    <div className="bloc carte" style={{ display: "grid", gap: 12, justifyItems: "start" }}>
      <h2 style={{ margin: 0 }}>Prévenez un proche</h2>
      <p style={{ margin: 0 }}>Ces arnaques circulent en ce moment. Envoyer cette fiche peut éviter à quelqu’un de se faire piéger.</p>
      <button type="button" className="bouton secondaire" onClick={partager}>
        {copie ? <Check size={22} weight="bold" aria-hidden="true" /> : <ShareNetwork size={22} weight="bold" aria-hidden="true" />}
        {copie ? "Lien copié" : "Envoyer cette fiche"}
      </button>
      <span role="status" className="sr-only">{copie ? "Le lien de la fiche a été copié." : ""}</span>
    </div>
  );
}
