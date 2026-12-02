# Décisions de design : Quiz anti-arnaques

`MASTER.md` a été généré par le skill **ui-ux-pro-max** (`.claude/skills/ui-ux-pro-max`) avec la requête
`"senior accessibility anti-scam education quiz" --design-system`. Ce fichier note les écarts assumés par rapport à MASTER
et leurs raisons.

| Sujet | MASTER recommande | Choix retenu | Pourquoi |
|---|---|---|---|
| Style | Accessible & Ethical | ✅ repris | Public senior, sujet sensible : lisibilité et confiance avant tout |
| Police du texte | Atkinson Hyperlegible | ✅ reprise, via `next/font` | Conçue pour la basse vision. Règle de la stack Next.js : `next/font` plutôt que des liens externes |
| Police des titres | Atkinson Hyperlegible | Poppins | Garde un lien visuel avec la direction artistique d'Ernest |
| Couleur principale | `#0369A1` | `#1d4f91` (bleu Ernest) | Même famille de bleu, plus proche d'Ernest, contraste de 8,1:1 |
| Couleur d'action | `#16A34A` avec texte noir | `#15803d` avec texte blanc (5,0:1) | Le texte blanc sur vert est plus conventionnel pour un bouton d'action |
| Pattern | Trust & Authority | Bandeau de confiance sur l'accueil (source officielle, relecture humaine, durée) | Remplace les « logos clients », sans objet ici |
| Icônes | SVG, pas d'emoji | Phosphor (`@phosphor-icons/react`) | Bibliothèque proposée par la recherche `--domain icons` |

## Contrastes vérifiés (WCAG 2.2 AA)
Texte/fond 15,5 · texte secondaire 7,6 · blanc/bleu 8,1 · blanc/vert 5,0 · succès 6,4 · alerte 5,6 · erreur 5,7 ·
turquoise 4,5 · bordures de composants 3,8 (minimum 3:1) · anneau de focus 4,9.

## Règles UX appliquées (quick-reference / pro-rules)
- `color-not-only` : chaque réponse juste ou fausse affiche une icône **et** un texte (« Bonne réponse », « Votre réponse »).
- `touch-target-size` : cibles de 48px minimum, et 68px pour les réponses du quiz.
- `focus-states` et `focus-management` : anneau de 3px. Le focus passe à l'explication après une réponse, puis à la question suivante.
- `progress-indicators` : « Question 2 sur 3 » et barre de progression `role="progressbar"`.
- `reduced-motion` : animations neutralisées sous `prefers-reduced-motion`.
- `loading-buttons` : bouton de génération désactivé, avec indicateur de chargement et `aria-busy`.
- `line-length-control` : paragraphes limités à 65 caractères. `dynamic-type` : réglage A / A+ / A++.
- Ajouts : lien d'évitement, parcours en 3 étapes (Comprendre → Reconnaître → S'entraîner), récapitulatif des réponses,
  bouton « Prévenir un proche » (partage natif du téléphone, sinon copie du lien).
