# Quiz anti-arnaques

**Chaque jour, une arnaque réelle expliquée simplement à des seniors, suivie d'un quiz de 3 questions. Les fiches sont rédigées automatiquement par une IA à partir des alertes officielles, puis relues par un humain avant publication.**

Prototype réalisé par **Youssef Chouaib** pour accompagner ma candidature à l'alternance de développeur full stack sur **Ernest** (CLIC&MOI Cyber).

> ⚠️ Prototype personnel et **non officiel**. Il n'a aucun lien avec CLIC&MOI. Les contenus s'appuient sur les publications de [cybermalveillance.gouv.fr](https://www.cybermalveillance.gouv.fr), citées sur chaque fiche.

## 👉 Démo en ligne : **[quiz-anti-arnaques.vercel.app](https://quiz-anti-arnaques.vercel.app)**

*Version **hébergée uniquement pour le test**. Vous pouvez tout essayer, y compris publier ou rejeter des fiches dans [l'espace équipe](https://quiz-anti-arnaques.vercel.app/admin) : vos actions ne sont visibles que par vous et ne modifient rien. Seule la génération par l'IA y est désactivée, pour ne pas exposer de clé API. Pour la voir fonctionner, lancez le projet en local (section 2).*

![Page d'accueil](docs/accueil.png)

---

## Sommaire

1. [L'idée en 30 secondes](#1-lidée-en-30-secondes)
2. [Le tester sur votre ordinateur (5 minutes, optionnel)](#2-le-tester-sur-votre-ordinateur-5-minutes-optionnel)
3. [Parcours de visite conseillé](#3-parcours-de-visite-conseillé)
4. [Ce que le projet montre, par rapport à l'offre](#4-ce-que-le-projet-montre-par-rapport-à-loffre)
5. [Comment ça marche](#5-comment-ça-marche)
6. [Choix de design](#6-choix-de-design)
7. [Limites et suites possibles](#7-limites-et-suites-possibles)

---

## 1. L'idée en 30 secondes

Ernest publie déjà des quiz et un article par jour. Ce prototype propose d'**industrialiser cette production sans perdre en rigueur** :

1. **Chaque matin**, l'outil lit les flux officiels de cybermalveillance.gouv.fr.
2. Il **trie** : les sujets qui ne concernent pas les particuliers (failles techniques, communiqués aux collectivités…) sont écartés.
3. Pour chaque arnaque pertinente, **Claude (IA d'Anthropic) rédige** une fiche simple (comment ça se passe, comment la reconnaître, les bons réflexes, que faire si on est victime) et un quiz de 3 questions. Le texte est adapté aux seniors : phrases courtes, vouvoiement, pas de jargon.
4. La fiche arrive **en brouillon** dans un espace équipe. **Une personne la relit et la publie.**

| Fiche + quiz | Espace équipe (relecture) |
|---|---|
| ![Fiche](docs/fiche.png) | ![Espace équipe](docs/admin.png) |

---

## 2. Le tester sur votre ordinateur (5 minutes, optionnel)

### Ce qu'il faut installer (une seule fois)

- **Node.js 18.18 ou plus récent** : téléchargez la version « LTS » sur [nodejs.org](https://nodejs.org/fr). Pour vérifier qu'il est installé, tapez `node -v` dans un terminal.
- **Git** : déjà présent sur Mac. Sur Windows, installez [git-scm.com](https://git-scm.com/). Vous pouvez aussi vous en passer avec *Code → Download ZIP* sur cette page GitHub.

### Lancer le projet

Ouvrez un terminal (Mac : application *Terminal* ; Windows : *PowerShell*) et copiez ces lignes :

```bash
git clone https://github.com/Y-Chouaib/quiz-anti-arnaques.git
cd quiz-anti-arnaques
npm install
npm run dev
```

Quand le terminal affiche `Ready`, ouvrez votre navigateur sur :

- **http://localhost:3000** : le site public (ce que voient les seniors)
- **http://localhost:3000/admin** : l'espace équipe (relecture et publication)

Pour arrêter le serveur, faites `Ctrl + C` dans le terminal.

> **Aucune clé ni aucun compte n'est nécessaire pour visiter.** Le projet contient déjà 6 fiches, dont 3 rédigées par Claude lors de mes tests. Elles sont stockées dans `data/fiches.json`.

### (Optionnel) Générer de nouvelles fiches avec l'IA

Pour voir l'IA travailler en direct, il faut une clé API Anthropic ([console.anthropic.com](https://console.anthropic.com/settings/keys)) :

```bash
cp .env.example .env.local      # puis collez votre clé après ANTHROPIC_API_KEY=
npm run generate                # ou bouton « Lancer la génération » dans /admin
```

Une exécution crée jusqu'à 3 fiches, en 1 à 3 minutes, pour quelques centimes.

---

## 3. Parcours de visite conseillé

Ce parcours marche aussi bien sur la [démo en ligne](https://quiz-anti-arnaques.vercel.app) qu'en local.

1. **Accueil** : l'exemple de SMS annoté montre le concept d'un coup d'œil. En dessous se trouvent l'arnaque du jour et les autres fiches.
2. **Cliquez sur « Lire la fiche et faire le quiz »**. La fiche suit 3 étapes : *Comprendre → Reconnaître → S'entraîner*.
3. **Répondez au quiz en vous trompant une fois** pour voir l'explication, puis le récapitulatif final.
4. **Essayez A+ / A++** en haut à droite : le texte grandit pour les personnes qui voient moins bien. Vous pouvez aussi naviguer **uniquement au clavier** (Tab, Entrée).
5. **Allez sur `/admin`**. Deux brouillons attendent une relecture. Cliquez sur **Relire**, puis sur **Publier**, et revenez à l'accueil : la fiche est en ligne.
6. Dans `data/fiches.json`, la liste `sources_ignorees` donne, pour chaque article écarté, **la raison** avancée par l'IA ou par le filtre.

---

## 4. Ce que le projet montre, par rapport à l'offre

| Ce que demande l'offre | Où le voir dans le projet |
|---|---|
| Interfaces modernes avec React / Next.js / TypeScript | Next.js 15 (App Router, Server Actions), TypeScript strict : dossier `app/` |
| Connexions API, base de données, logique métier | Flux Atom (`lib/feed.ts`), API Claude (`lib/generate.ts`), Supabase + RLS (`supabase/`, `lib/store.ts`) |
| Builder avec l'IA, créer des POC autour des LLM | Pipeline complet de génération : *structured outputs* (JSON validé par un schéma Zod), modèle de repli en cas de refus |
| Savoir relire et corriger ce que l'IA produit | Validation des règles métier et mélange des réponses (`controlerEtMelanger`). **Validation humaine obligatoire** avant publication |
| Automatisations et outils internes pour l'équipe | Cron quotidien (`vercel.json`) et espace équipe `/admin` |
| Attention à l'UX, notamment pour les seniors | Police Atkinson Hyperlegible, contrastes WCAG AA vérifiés, taille du texte réglable, cibles de 48 à 68px |
| Rigueur (« un lancement ne s'improvise pas ») | Rien n'est publié sans relecture, source citée partout, coûts plafonnés, pas de secret dans le code |
| Supabase (un vrai plus) | Migration SQL avec Row Level Security : le public ne lit que les fiches publiées |
| Test & learn | Le premier test réel a montré que le flux « actualités » contenait surtout des communiqués. J'ai ajouté un filtre gratuit et la source « fiches réflexes », plus adaptée |

Le projet a été construit avec **Claude Code** (assistant de développement IA), comme le suggère l'offre. J'ai relu, testé et ajusté le code à chaque étape.

---

## 5. Comment ça marche

```mermaid
flowchart LR
  A[Flux officiels<br/>cybermalveillance.gouv.fr] --> B{Déjà traité ?}
  B -- oui --> X[Ignoré]
  B -- non --> C{Filtre mots-clés<br/>gratuit}
  C -- technique / institutionnel --> X
  C -- à analyser --> D[Lecture de l'article complet]
  D --> E[Claude : pertinent ?<br/>+ fiche + quiz en JSON]
  E -- non pertinent --> X
  E -- pertinent --> F[Contrôles qualité<br/>Zod + mélange des réponses]
  F --> G[(Brouillon)]
  G --> H[Relecture humaine<br/>/admin]
  H -- publier --> I[Site public]
```

### Structure du code

```
app/
  page.tsx                 accueil
  fiche/[slug]/            page publique d'une fiche
  admin/                   espace équipe : liste, aperçu, publication, génération
  api/cron/generate/       point d'entrée du cron quotidien (protégé par secret)
  components/              Quiz, FicheVue, partage, taille du texte, icônes
lib/
  sources.ts               flux surveillés, filtre, plafonds de coût
  feed.ts                  lecture Atom/RSS + extraction du texte des articles
  generate.ts              prompt, appel à Claude, contrôles qualité
  pipeline.ts              orchestration complète
  store.ts                 stockage : Supabase, ou fichier JSON local par défaut
supabase/migrations/       schéma SQL + règles RLS
design-system/             design system et décisions de design
data/fiches.json           données de démonstration
```

### Configuration (fichier `.env.local`, tout est optionnel)

| Variable | Rôle |
|---|---|
| `ANTHROPIC_API_KEY` | Active la génération de fiches par l'IA |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Stocke les fiches dans Supabase au lieu du fichier local (lancer d'abord `supabase/migrations/001_fiches.sql`) |
| `ADMIN_PASSWORD` | Protège `/admin` par mot de passe |
| `CRON_SECRET` | Sécurise le déclenchement quotidien sur Vercel |

---

## 6. Choix de design

L'interface a été conçue pour des **seniors** et s'inspire de la direction artistique d'Ernest (bleu profond, turquoise, Poppins), **sans reprendre son logo ni ses visuels**.

- Le design system a été généré avec le skill [ui-ux-pro-max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill), dans le style *Accessible & Ethical*. Voir [`design-system/quiz-anti-arnaques/MASTER.md`](design-system/quiz-anti-arnaques/MASTER.md).
- Les écarts assumés et **tous les contrastes vérifiés** sont dans [`DECISIONS.md`](design-system/quiz-anti-arnaques/DECISIONS.md).
- Le texte est en **Atkinson Hyperlegible**, une police conçue pour la basse vision. Une réponse juste ou fausse est toujours signalée par une icône et un texte, jamais par la couleur seule. Le focus est géré pour les lecteurs d'écran, et les animations sont réduites si l'appareil le demande.

<img src="docs/mobile.png" alt="Fiche sur mobile" width="300">

---

## 7. Limites et suites possibles

**Limites actuelles**
- Les sources officielles publient peu d’arnaques nouvelles : lors de mes tests, seuls 3 articles sur 26 visaient des particuliers. Il faudrait en ajouter d'autres (DGCCRF, AMF, banques partenaires…).
- Sans Supabase, le stockage local ne fonctionne qu'en local, pas sur Vercel.
- La relecture se limite à publier ou rejeter : on ne peut pas encore corriger une phrase.

**Suites possibles**
- **Envoyer le quiz du jour** par e-mail, SMS ou WhatsApp aux proches inscrits (mode Famille d'Ernest).
- **Un second contrôle par l'IA** qui vérifie que chaque phrase de la fiche figure bien dans la source.
- **Des déclinaisons par partenaire** (mutuelle, collectivité) : logo, couleurs et thèmes mis en avant.
- Mesurer les taux de réussite par question pour repérer les arnaques les moins bien comprises.

---

*Youssef Chouaib · M1 Mastère Tech Lead, IA & Cybersécurité (Digital Campus Paris) · mes coordonnées sont sur le CV joint à ma candidature.*
