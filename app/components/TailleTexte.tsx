"use client";

import { useEffect, useState } from "react";

const TAILLES = [
  { v: "1", label: "A", aria: "Texte normal" },
  { v: "2", label: "A+", aria: "Texte grand" },
  { v: "3", label: "A++", aria: "Texte très grand" },
];

/** Réglage de la taille du texte, mémorisé sur l'appareil. */
export function TailleTexte() {
  const [taille, setTaille] = useState("1");

  useEffect(() => {
    try {
      const t = localStorage.getItem("taille-texte");
      if (t) setTaille(t);
    } catch {}
  }, []);

  useEffect(() => {
    document.documentElement.dataset.taille = taille;
    try {
      localStorage.setItem("taille-texte", taille);
    } catch {}
  }, [taille]);

  return (
    <div className="taille" role="group" aria-label="Taille du texte">
      <span>Taille du texte</span>
      {TAILLES.map((t) => (
        <button key={t.v} type="button" aria-label={t.aria} aria-pressed={taille === t.v} onClick={() => setTaille(t.v)}>
          {t.label}
        </button>
      ))}
    </div>
  );
}
