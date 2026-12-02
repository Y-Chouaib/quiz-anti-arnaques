import { Warning } from "@phosphor-icons/react/dist/ssr";

/**
 * Illustration de l'accueil : un SMS frauduleux annoté. Elle montre le concept en un coup d'œil
 * (« voici à quoi ressemble une arnaque, et voici les indices »). Message inventé, à but pédagogique.
 */
export function ExempleMessage() {
  return (
    <figure className="exemple" aria-labelledby="exemple-legende">
      <div className="telephone" role="img" aria-label="Exemple de SMS frauduleux : « IMPOTS-INFO : un remboursement de 247,90 € vous attend. Validez avant ce soir 20h sur impots-remb0urs.fr ». Trois indices : l'urgence, le lien inconnu et la demande d'argent ou de coordonnées.">
        <div className="telephone-entete" aria-hidden="true">
          <span className="avatar">IM</span>
          <span><strong>IMPOTS-INFO</strong><small>Aujourd’hui, 09:12</small></span>
        </div>
        <p className="bulle" aria-hidden="true">
          Un remboursement de <mark>247,90 €</mark> vous attend. <mark className="urgence">Validez avant ce soir 20h</mark>{" "}
          sur <mark className="lien">impots-remb0urs.fr</mark>
        </p>
        <ul className="indices" aria-hidden="true">
          <li><Warning size={16} weight="fill" />Urgence</li>
          <li><Warning size={16} weight="fill" />Lien inconnu</li>
          <li><Warning size={16} weight="fill" />Argent en jeu</li>
        </ul>
      </div>
      <figcaption id="exemple-legende">Exemple inventé : savoir repérer ces 3 indices suffit souvent.</figcaption>
    </figure>
  );
}
