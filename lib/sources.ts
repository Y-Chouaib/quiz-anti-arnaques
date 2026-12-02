/**
 * Flux publics surveillés. Pour en ajouter un, il suffit d'ajouter une ligne :
 * le pipeline lit indifféremment de l'Atom ou du RSS 2.0.
 */
export const SOURCES = [
  {
    nom: "Cybermalveillance.gouv.fr – Actualités",
    url: "https://www.cybermalveillance.gouv.fr/feed/atom-flux-actualites",
  },
  {
    nom: "Cybermalveillance.gouv.fr – Fiches réflexes",
    url: "https://www.cybermalveillance.gouv.fr/feed/atom-flux-fiches-reflexes",
  },
  {
    nom: "Cybermalveillance.gouv.fr – Alertes",
    url: "https://www.cybermalveillance.gouv.fr/feed/atom-flux-alertes",
  },
];

/** Nombre de fiches visées par exécution : on s'arrête dès qu'il est atteint. */
export const MAX_FICHES_PAR_RUN = 3;
/** Plafond d'articles analysés par exécution, écartés compris (maîtrise du coût LLM). */
export const MAX_ANALYSES_PAR_RUN = 8;

/**
 * Pré-filtre gratuit sur le titre : écarte sans appel au LLM les sujets qui ne visent
 * jamais les particuliers (failles techniques, vie institutionnelle, entreprises).
 * Le LLM reste juge final pour tout le reste.
 */
export const EXCLUSIONS_TITRE =
  /alertecyber|faille|collectivit|cybermois|cybertour|enquête auprès|lettres d.information|mallettecyber|organisation|dirigeant|professionnel|entreprise|site internet\b(?!.*arnaque)|ddos|recruteur|défiguration|^alerte ?cyber$/i;
