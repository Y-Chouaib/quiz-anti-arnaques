import { randomUUID } from "crypto";
import { lireArticle, lireFlux } from "./feed";
import { controlerEtMelanger, genererFiche, MODELE } from "./generate";
import { EXCLUSIONS_TITRE, MAX_ANALYSES_PAR_RUN, MAX_FICHES_PAR_RUN, SOURCES } from "./sources";
import { getStore } from "./store";
import type { ArticleSource } from "./types";

export interface RapportRun {
  lus: number;
  nouveaux: number;
  crees: { titre: string; slug: string }[];
  ignores: { titre: string; raison: string }[];
  erreurs: { url: string; message: string }[];
}

export function slugifier(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

/**
 * Une exécution : lire les flux → écarter les articles déjà traités → lire l'article
 * → générer fiche + quiz → contrôler → enregistrer en BROUILLON.
 * Rien n'est publié sans validation humaine dans /admin.
 */
export async function executerPipeline(log: (m: string) => void = console.log): Promise<RapportRun> {
  const store = getStore();
  const rapport: RapportRun = { lus: 0, nouveaux: 0, crees: [], ignores: [], erreurs: [] };

  const articles: ArticleSource[] = [];
  for (const source of SOURCES) {
    try {
      const items = await lireFlux(source.url);
      log(`📥 ${source.nom} : ${items.length} articles`);
      articles.push(...items);
    } catch (e) {
      rapport.erreurs.push({ url: source.url, message: String(e) });
    }
  }
  rapport.lus = articles.length;

  const connues = await store.sourcesConnues();
  const inconnus = [...new Map(articles.map((a) => [a.url, a])).values()].filter((a) => !connues.has(a.url));

  // Pré-filtre gratuit : on mémorise les exclusions évidentes sans payer d'appel LLM.
  for (const a of inconnus.filter((a) => EXCLUSIONS_TITRE.test(a.titre))) {
    const raison = "Écarté par le filtre de mots-clés (sujet technique ou institutionnel).";
    await store.ignorer({ source_url: a.url, source_titre: a.titre, raison, created_at: new Date().toISOString() });
    rapport.ignores.push({ titre: a.titre, raison });
  }
  if (rapport.ignores.length) log(`🧹 ${rapport.ignores.length} article(s) écarté(s) par mots-clés`);

  const nouveaux = inconnus
    .filter((a) => !EXCLUSIONS_TITRE.test(a.titre))
    .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""))
    .slice(0, MAX_ANALYSES_PAR_RUN);
  rapport.nouveaux = nouveaux.length;
  log(`🆕 ${nouveaux.length} nouvel(s) article(s) à analyser (objectif : ${MAX_FICHES_PAR_RUN} fiches)`);

  for (const article of nouveaux) {
    if (rapport.crees.length >= MAX_FICHES_PAR_RUN) break;
    try {
      log(`✍️  ${article.titre}`);
      const texte = await lireArticle(article.url);
      const gen = await genererFiche(article, texte);

      if (!gen.pertinent) {
        await store.ignorer({ source_url: article.url, source_titre: article.titre, raison: gen.raison, created_at: new Date().toISOString() });
        rapport.ignores.push({ titre: article.titre, raison: gen.raison });
        log(`   ↳ écarté : ${gen.raison}`);
        continue;
      }

      const contenu = controlerEtMelanger(gen);
      const slug = `${slugifier(contenu.titre)}-${randomUUID().slice(0, 4)}`;
      await store.ajouter({
        ...contenu,
        id: randomUUID(),
        slug,
        statut: "brouillon",
        source_url: article.url,
        source_titre: article.titre,
        source_date: article.date,
        modele: MODELE,
        created_at: new Date().toISOString(),
      });
      rapport.crees.push({ titre: contenu.titre, slug });
      log(`   ↳ brouillon créé : ${contenu.titre}`);
    } catch (e) {
      rapport.erreurs.push({ url: article.url, message: e instanceof Error ? e.message : String(e) });
      log(`   ↳ erreur : ${e}`);
    }
  }
  return rapport;
}
