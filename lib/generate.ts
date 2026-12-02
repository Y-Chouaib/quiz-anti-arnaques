import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { ContenuFicheSchema, GenerationSchema, type ArticleSource, type Generation, type Question } from "./types";

export const MODELE = process.env.ANTHROPIC_MODEL ?? "claude-opus-5-5";

const SYSTEME = `Tu rédiges des fiches de prévention contre les arnaques pour des personnes âgées de 65 ans et plus, peu à l'aise avec le numérique.

Règles de fond (non négociables) :
- Tu n'utilises QUE les informations de l'article fourni. Tu n'inventes ni chiffre, ni date, ni numéro de téléphone, ni nom d'organisme absent de l'article.
- Si l'article ne décrit pas une arnaque ou un risque qui concerne directement un particulier (ex. faille technique pour administrateurs, étude sur les collectivités, communiqué institutionnel), mets "pertinent" à false, explique pourquoi dans "raison" et laisse les autres champs vides (chaînes vides, listes vides, canal "autre").

Règles de forme :
- Vouvoiement, phrases courtes (15 mots maximum), vocabulaire courant. Si un mot technique est indispensable (hameçonnage, lien), explique-le entre parenthèses la première fois.
- Ton rassurant, jamais alarmiste ni culpabilisant.
- "titre" : 8 mots maximum, concret (ex. « Faux remboursement d'impôt par SMS »).
- "accroche" : une phrase qui dit ce qui se passe.
- "scenario" : 2 à 4 phrases qui racontent l'arnaque du point de vue de la personne visée.
- "signes" : 2 à 4 indices pour la reconnaître. "reflexes" : 2 à 4 gestes simples. "si_victime" : 0 à 4 actions, tirées de l'article.

Quiz : exactement 3 questions, 3 choix chacune, une seule bonne réponse.
- La question 1 est une mise en situation : « Vous recevez… Que faites-vous ? ».
- Les mauvaises réponses sont plausibles (ce qu'une personne pressée ferait vraiment), jamais absurdes.
- "explication" : 1 à 2 phrases qui disent pourquoi la bonne réponse est la bonne.
- "bonne_reponse" est l'index (0, 1 ou 2) de la bonne réponse.`;

// Client créé à la demande : les pages publiques n'ont pas besoin de clé d'API.
let client: Anthropic | null = null;
const anthropic = () => (client ??= new Anthropic());

export async function genererFiche(article: ArticleSource, texte: string): Promise<Generation> {
  const response = await anthropic().beta.messages.parse({
    model: MODELE,
    max_tokens: 16000,
    // Si le modèle principal décline, l'API relance automatiquement sur un modèle de repli.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    // Structured outputs : la réponse respecte le schéma Zod (converti par le SDK).
    output_config: { effort: "medium", format: betaZodOutputFormat(GenerationSchema) },
    system: SYSTEME,
    messages: [
      {
        role: "user",
        content: `<article url="${article.url}" date="${article.date ?? "inconnue"}">\n# ${article.titre}\n\n${texte}\n</article>\n\nProduis la fiche et le quiz au format demandé.`,
      },
    ],
  });

  if (response.stop_reason === "refusal") throw new Error(`Génération refusée pour ${article.url}`);
  if (response.stop_reason === "max_tokens") throw new Error(`Réponse tronquée pour ${article.url}`);

  if (!response.parsed_output) throw new Error(`Réponse illisible pour ${article.url}`);
  return response.parsed_output;
}

/**
 * Contrôles qualité après génération. Le schéma garantit la forme, pas le fond :
 * on revérifie les contraintes métier et on mélange les choix (les LLM placent
 * souvent la bonne réponse au même rang).
 */
export function controlerEtMelanger(gen: Generation) {
  const contenu = ContenuFicheSchema.parse({
    titre: gen.titre,
    accroche: gen.accroche,
    canal: gen.canal,
    scenario: gen.scenario,
    signes: gen.signes,
    reflexes: gen.reflexes,
    si_victime: gen.si_victime,
    quiz: gen.quiz,
  });
  for (const q of contenu.quiz) {
    if (new Set(q.choix.map((c) => c.trim().toLowerCase())).size !== 3) throw new Error(`Choix en double : « ${q.question} »`);
  }
  return { ...contenu, quiz: contenu.quiz.map(melanger) };
}

function melanger(q: Question): Question {
  const ordre = [0, 1, 2].sort(() => Math.random() - 0.5);
  return { ...q, choix: ordre.map((i) => q.choix[i]), bonne_reponse: ordre.indexOf(q.bonne_reponse) };
}
